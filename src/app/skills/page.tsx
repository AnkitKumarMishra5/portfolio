import Link from "next/link";
import { domains, experience, person, projects, skillGroups } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { PERSON_ID, WEBSITE_ID, personNode, websiteNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { Section, SubPage, breadcrumbs } from "@/components/SubPage";

const PATH = "/skills";
const DESCRIPTION = `${person.name}'s skills: TypeScript, Node.js, React, Next.js, PostgreSQL and AWS, LLM tool calling, RAG and MCP, with depth in payments, billing, KYC and compliance.`;

export const metadata = pageMetadata({
  path: PATH,
  title: "Skills: TypeScript, Node.js, React, AWS and LLM Systems",
  description: DESCRIPTION,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: `Skills | ${person.name}`,
      description: DESCRIPTION,
      about: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${PATH}#breadcrumbs` },
      inLanguage: "en",
    },
    breadcrumbs(PATH, "Skills"),
    // The full skill list lives on the Person node as knowsAbout.
    { ...personNode, subjectOf: undefined, knowsAbout: skillGroups.flatMap((g) => g.items) },
    websiteNode,
  ],
};

function Rows({ rows }: { rows: readonly { name: string; items: readonly string[] }[] }) {
  return (
    <dl className="space-y-4">
      {rows.map((g) => (
        <div key={g.name} className="sm:flex sm:gap-6">
          <dt className="text-[13.5px] text-ink-4 sm:w-48 sm:shrink-0">{g.name}</dt>
          <dd className="mt-1 text-[14.5px] leading-relaxed text-ink-2 sm:mt-0">{g.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function SkillsPage() {
  return (
    <SubPage
      path={PATH}
      title="Skills"
      jsonLd={jsonLd}
      lede={
        <p>
          The tools I reach for, grouped honestly, and where each one was used in production. Full-stack TypeScript
          first, with depth in payments, billing, KYC and compliance, and LLM applications.
        </p>
      }
    >
      <Section title="Technical skills" id="technical">
        <Rows rows={skillGroups} />
      </Section>

      <Section title="Domains and depth" id="domains">
        <Rows rows={domains} />
      </Section>

      <Section title="Where they were used" id="used">
        <h3 className="label text-[10px]">
          At work · <Link href="/experience" className="normal-case tracking-normal text-accent-ink link-sweep">experience</Link>
        </h3>
        <div className="mt-4">
          <Rows rows={experience.map((c) => ({ name: c.company, items: c.stack }))} />
        </div>
        <h3 className="label mt-9 text-[10px]">
          In my projects · <Link href="/projects" className="normal-case tracking-normal text-accent-ink link-sweep">projects</Link>
        </h3>
        <div className="mt-4">
          <Rows rows={projects.map((p) => ({ name: p.name, items: p.stack }))} />
        </div>
      </Section>
    </SubPage>
  );
}
