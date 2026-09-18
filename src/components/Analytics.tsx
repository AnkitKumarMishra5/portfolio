"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { projects } from "@/lib/data";

const ENABLED = process.env.NEXT_PUBLIC_ANALYTICS !== "off";
const PERSISTENT = process.env.NEXT_PUBLIC_ANALYTICS_PERSISTENT_ID === "1";
const ENDPOINT = "/api/track";

type Nav = Navigator & {
  globalPrivacyControl?: boolean;
  connection?: { effectiveType?: string };
  webdriver?: boolean;
};

/** Signals that separate a person from a headless browser running our JS. */
function automation() {
  const n = navigator as Nav;
  let plugins = -1;
  try {
    plugins = n.plugins?.length ?? -1;
  } catch {
    plugins = -1;
  }
  return {
    wd: n.webdriver === true,
    headless: /Headless|PhantomJS|Electron\//i.test(n.userAgent),
    langs: Array.isArray(n.languages) ? n.languages.length : 0,
    plugins,
    focus: document.hasFocus(),
  };
}

function optedOut() {
  const n = navigator as Nav;
  return n.globalPrivacyControl === true || n.doNotTrack === "1";
}

function vid(): string | null {
  if (!PERSISTENT) return null;
  try {
    let v = localStorage.getItem("akm_vid");
    if (!v) {
      v = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
      localStorage.setItem("akm_vid", v);
    }
    return v;
  } catch {
    return null;
  }
}

function send(payload: Record<string, unknown>, urgent = false) {
  const body = JSON.stringify(payload);
  try {
    if (urgent && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
      return;
    }
    fetch(ENDPOINT, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  } catch {
  }
}

const projectHosts = new Map(projects.map((p) => [new URL(p.live).host, p.name]));
const repoPaths = new Map(projects.map((p) => [new URL(p.repo).pathname.toLowerCase(), p.name]));

export function classifyLink(href: string): { target: string; label: string | null } | null {
  if (href.startsWith("mailto:")) return { target: "email", label: null };
  let url: URL;
  try {
    url = new URL(href, location.href);
  } catch {
    return null;
  }
  if (url.origin === location.origin) {
    if (url.pathname.endsWith(".pdf")) return { target: "resume_pdf", label: null };
    if (url.pathname === "/resume") return { target: "resume_page", label: null };
    return null;
  }
  const host = url.host.replace(/^www\./, "");
  if (host.endsWith("linkedin.com")) return { target: "linkedin", label: null };
  if (host === "x.com" || host === "twitter.com") return { target: "x", label: null };
  if (host === "github.com") {
    const repo = repoPaths.get(url.pathname.replace(/\/$/, "").toLowerCase());
    return repo ? { target: "project_repo", label: repo } : { target: "github", label: url.pathname.slice(1, 60) || null };
  }
  const project = projectHosts.get(url.host);
  if (project) return { target: "project_live", label: project };
  return { target: "external", label: host };
}

export function Analytics() {
  const pathname = usePathname();
  const vitals = useRef<Record<string, number>>({});
  const active = useRef(false);

  useReportWebVitals((metric) => {
    vitals.current[metric.name] = Math.round(metric.value * 1000) / 1000;
  });

  useEffect(() => {
    if (!ENABLED || !pathname || pathname.startsWith("/admin")) return;
    if (optedOut()) return;
    if (active.current) return;
    active.current = true;

    const pv = Math.random().toString(36).slice(2, 12);
    const path = pathname;
    const params = new URLSearchParams(location.search);
    const base = { pv, path, vid: vid() };

    // A person moves a pointer, types, taps or wheels. Headless visitors that run
    // our JS usually do none of these, so this is what marks a visit as real.
    // Evidence that a person is here, not a script. Each kind is recorded
    // separately so the dashboard can show why a visit counted.
    const ev = { move: 0, key: 0, tap: 0, wheel: 0, click: 0, select: 0, bursts: 0, back: 0 };
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let lastScrollAt = 0;
    let lastScrollY = 0;
    let lastDir = 0;

    let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
    let visibleMs = 0;
    let scrollPct = 0;
    const sections = new Set<string>();

    const timing = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!nav) return {};
      const ms = (v: number) => (v > 0 ? Math.round(v) : undefined);
      return {
        navType: nav.type,
        ttfbMs: ms(nav.responseStart),
        domReadyMs: ms(nav.domContentLoadedEventEnd),
        loadMs: ms(nav.loadEventEnd),
      };
    };

    const visit = () => {
      const n = navigator as Nav;
      send({
        ...base,
        type: "visit",
        ref: document.referrer || null,
        utmSource: params.get("utm_source"),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen: `${screen.width}x${screen.height}`,
        viewport: `${innerWidth}x${innerHeight}`,
        dpr: Math.round(devicePixelRatio * 100) / 100,
        theme: document.documentElement.dataset.theme || null,
        reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        touch: matchMedia("(pointer: coarse)").matches,
        connection: n.connection?.effectiveType || null,
        ...automation(),
        standalone: matchMedia("(display-mode: standalone)").matches,
        ...timing(),
      });
    };

    let visitTimer: ReturnType<typeof setTimeout> | undefined;
    const armVisit = () => {
      visitTimer = setTimeout(visit, 0);
    };
    if (document.readyState === "complete") armVisit();
    else addEventListener("load", armVisit, { once: true });

    const onPointerMove = (e: PointerEvent | MouseEvent) => {
      if (lastX || lastY) moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
      if (moved > 24) ev.move += 1;
    };
    const onTap = () => (ev.tap += 1);
    const onKey = () => (ev.key += 1);
    const onWheel = () => (ev.wheel += 1);
    const onSelect = () => {
      if ((getSelection()?.toString().length ?? 0) > 3) ev.select += 1;
    };
    addEventListener("pointermove", onPointerMove, { passive: true });
    addEventListener("pointerdown", onTap, { passive: true });
    addEventListener("touchstart", onTap, { passive: true });
    addEventListener("keydown", onKey, { passive: true });
    addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("selectionchange", onSelect, { passive: true });

    const onScroll = () => {
      const now = Date.now();
      const y = scrollY || document.documentElement.scrollTop;
      const dir = y > lastScrollY ? 1 : y < lastScrollY ? -1 : 0;
      // A person scrolls in separate pushes and changes direction; a script
      // usually jumps once. Count a burst after a pause, or on a reversal.
      if (lastScrollAt && now - lastScrollAt > 320) ev.bursts += 1;
      else if (dir !== 0 && lastDir !== 0 && dir !== lastDir) ev.bursts += 1;
      if (dir !== 0) lastDir = dir;
      lastScrollAt = now;
      lastScrollY = y;

      const doc = document.documentElement;
      const max = doc.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(100, Math.round(((scrollY || doc.scrollTop) / max) * 100)) : 100;
      if (pct > scrollPct) scrollPct = pct;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.id && sections.add(e.target.id)),
      { threshold: 0.2 }
    );
    document.querySelectorAll("section[id]").forEach((el) => observer.observe(el));

    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const hit = classifyLink(a.getAttribute("href") || "");
      if (hit) send({ ...base, type: "click", ...hit }, true);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);

    const onCustom = (ev: Event) => {
      const d = (ev as CustomEvent<{ target: string; label?: string }>).detail;
      if (d?.target) send({ ...base, type: "click", target: d.target, label: d.label ?? null }, true);
    };
    addEventListener("akm:track", onCustom);

    const leave = () => {
      if (visibleSince) {
        visibleMs += Date.now() - visibleSince;
        visibleSince = 0;
      }
      const seconds = Math.round(visibleMs / 1000);
      if (seconds < 1) return;
      send(
        {
          ...base,
          type: "leave",
          seconds,
          scrollPct,
          sections: [...sections],
          ev,
          vitals: vitals.current,
        },
        true
      );
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
      else if (!visibleSince) {
        // Coming back to the tab is something a script has no reason to do.
        ev.back += 1;
        visibleSince = Date.now();
      }
    };
    addEventListener("visibilitychange", onVisibility);
    addEventListener("pagehide", leave);

    return () => {
      clearTimeout(visitTimer);
      removeEventListener("load", armVisit);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("pointerdown", onTap);
      removeEventListener("touchstart", onTap);
      removeEventListener("keydown", onKey);
      removeEventListener("wheel", onWheel);
      document.removeEventListener("selectionchange", onSelect);
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      removeEventListener("akm:track", onCustom);
      removeEventListener("visibilitychange", onVisibility);
      removeEventListener("pagehide", leave);
      leave();
      active.current = false;
    };
  }, [pathname]);

  return null;
}

export function trackAction(target: string, label?: string) {
  try {
    dispatchEvent(new CustomEvent("akm:track", { detail: { target, label } }));
  } catch {
  }
}
