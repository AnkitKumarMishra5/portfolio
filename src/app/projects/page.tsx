import Image from "next/image";
import { person, projects } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { PERSON_ID, WEBSITE_ID, personNode, projectId, projectNodes, websiteNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { SubPage, breadcrumbs } from "@/components/SubPage";
import { IconArrowUpRight } from "@/components/ui/Icons";

const PATH = "/projects";
const DESCRIPTION = `Projects by ${person.name}: an LLM assistant with tool calling and evals, real-time multiplayer games on Socket.IO, a credit card statement reconciler, and a Solana trading terminal. All live and open source.`;

export const metadata = pageMetadata({
  path: PATH,
  title: "Projects: LLM, FinTech and Real-Time Apps",
  description: DESCRIPTION,
});

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: `Projects | ${person.name}`,
      description: DESCRIPTION,
      about: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${PATH}#breadcrumbs` },
      inLanguage: "en",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: projects.length,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${PATH}#${slug(p.name)}`,
          item: { "@id": projectId(p.name) },
        })),
      },
    },
    breadcrumbs(PATH, "Projects"),
    ...projectNodes,
    { ...personNode, subjectOf: undefined },
    websiteNode,
  ],
};

export default function ProjectsPage() {
  return (
    <SubPage
      path={PATH}
      title="Projects"
      jsonLd={jsonLd}
      lede={
        <p>
          Products I built and run on my own time, all live and open source: LLM tool calling over a deterministic
          compute layer, real-time multiplayer on an authoritative Socket.IO server, reconciliation of Indian credit
          card statements, and a Solana terminal that settles on mainnet. More on{" "}
          <a href={person.github} target="_blank" rel="noopener" className="text-accent-ink link-sweep">
            GitHub
          </a>
          .
        </p>
      }
    >
      <div className="mt-12">
        {projects.map((p, i) => (
          <article key={p.name} id={slug(p.name)} className="scroll-mt-8 border-t border-line py-10">
            <p className="mono text-[11.5px] text-ink-4">
              {p.year} · {p.stack.slice(0, 3).join(" · ")}
            </p>
            <h2 className="mt-2 text-[24px] font-medium tracking-[-0.02em] text-ink">{p.name}</h2>
            <p className="mt-1 text-[15px] text-accent-ink">{p.kicker}</p>

            <figure className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
              <Image
                src={p.shot}
                alt={p.shotAlt}
                width={1800}
                height={1125}
                sizes="(min-width: 768px) 720px, 100vw"
                className="h-auto w-full"
                priority={i === 0}
              />
            </figure>

            <p className="mt-6 text-pretty text-[15.5px] leading-[1.7] text-ink">{p.summary}</p>
            <div className="mt-4 space-y-3">
              {p.detail.map((d, j) => (
                <p key={j} className="text-pretty text-[14.5px] leading-[1.7] text-ink-2">
                  {d}
                </p>
              ))}
            </div>

            <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {p.highlights.map((h) => (
                <div key={h.label}>
                  <dt className="label text-[9.5px]">{h.label}</dt>
                  <dd className="mt-1 text-[14px] text-ink-2">{h.value}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 text-[13.5px] text-ink-3">Stack: {p.stack.join(", ")}</p>

            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              <a href={p.live} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-accent-ink">
                Live: {p.liveLabel}
                <IconArrowUpRight className="size-3" />
              </a>
              <a href={p.repo} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-accent-ink">
                Source on GitHub
                <IconArrowUpRight className="size-3" />
              </a>
            </p>
          </article>
        ))}
      </div>
    </SubPage>
  );
}
