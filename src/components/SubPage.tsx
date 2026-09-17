import Link from "next/link";
import { person } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { serializeJsonLd } from "@/lib/jsonld";
import { IconDownload } from "@/components/ui/Icons";

/** The standalone pages, in the order they appear in every cross-link row. */
export const SUB_PAGES = [
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/skills", label: "Skills" },
  { href: "/resume", label: "Resume" },
] as const;

export type SubPagePath = (typeof SUB_PAGES)[number]["href"];

export function breadcrumbs(path: SubPagePath, name: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}${path}#breadcrumbs`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: person.name, item: SITE_URL },
      { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
    ],
  };
}

function PageLinks({ current }: { current: SubPagePath }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13.5px]">
      {SUB_PAGES.map((p) => (
        <li key={p.href}>
          {p.href === current ? (
            <span aria-current="page" className="text-ink">
              {p.label}
            </span>
          ) : (
            <Link href={p.href} className="text-ink-3 transition-colors hover:text-ink link-sweep">
              {p.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SubPage({
  path,
  title,
  lede,
  jsonLd,
  children,
}: {
  path: SubPagePath;
  title: string;
  lede: React.ReactNode;
  jsonLd: unknown;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <nav aria-label="Site" className="no-print mb-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-[13.5px] text-ink-2 transition-colors hover:text-ink"
        >
          <span aria-hidden className="transition-transform group-hover:-translate-x-0.5">
            ←
          </span>
          <span className="link-sweep">{person.name}</span>
        </Link>
        <PageLinks current={path} />
      </nav>

      <header>
        <p className="label text-[10px]">{person.name}</p>
        <h1 className="h-display mt-3 text-[clamp(2.2rem,6vw,3.2rem)] text-ink">{title}</h1>
        <div className="mt-4 max-w-2xl text-pretty text-[16px] leading-[1.7] text-ink-2">{lede}</div>
      </header>

      {children}

      <footer className="no-print mt-16 flex flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <PageLinks current={path} />
        <a
          href={person.resume}
          target="_blank"
          rel="noopener"
          className="group inline-flex items-center gap-2 self-start rounded-full border border-line-2 bg-surface/50 px-4 py-2 text-[13px] text-ink transition-colors hover:border-line-3"
        >
          <IconDownload className="size-3.5 text-ink-3 transition-transform group-hover:translate-y-0.5" />
          Resume PDF
        </a>
      </footer>
    </main>
  );
}

export function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-line py-9 first-of-type:mt-12">
      <h2 className="text-[21px] font-medium tracking-[-0.015em] text-ink">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-[14.5px] leading-[1.65] text-ink-2">
          <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-accent-ink/60" />
          <span className="text-pretty">{item}</span>
        </li>
      ))}
    </ul>
  );
}
