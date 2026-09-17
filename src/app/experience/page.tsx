import { caseStudies, experience, person, teaching } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { PERSON_ID, WEBSITE_ID, personNode, websiteNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { Bullets, Section, SubPage, breadcrumbs } from "@/components/SubPage";

const PATH = "/experience";
const DESCRIPTION = `${person.name}'s experience: Staff Software Engineer at TechPassport, Engineering Lead at Vested Finance, and earlier roles at GiveIndia and Pratilipi. FinTech, RegTech, KYC, payments and billing.`;

export const metadata = pageMetadata({
  path: PATH,
  title: "Experience: Engineering Lead, Staff Software Engineer",
  description: DESCRIPTION,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: `Experience | ${person.name}`,
      description: DESCRIPTION,
      about: { "@id": PERSON_ID },
      mainEntity: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${PATH}#breadcrumbs` },
      inLanguage: "en",
    },
    breadcrumbs(PATH, "Experience"),
    { ...personNode, subjectOf: undefined },
    websiteNode,
  ],
};

const companies = [...new Set(caseStudies.map((c) => c.where))];

export default function ExperiencePage() {
  return (
    <SubPage
      path={PATH}
      title="Experience"
      jsonLd={jsonLd}
      lede={
        <p>
          7+ years building production systems, most of them in regulated FinTech and RegTech: {person.role} at{" "}
          {person.company}, before that Engineering Lead at Vested Finance after two promotions in 12 months. Remote-first
          with teams in the US, UK and EU.
        </p>
      }
    >
      {experience.map((job) => (
        <Section key={job.company} title={job.company} id={job.company.toLowerCase().replace(/\s+/g, "-")}>
          <p className="-mt-4 text-[14px] text-ink-3">
            {job.location} · <span className="mono text-[12.5px]">{job.span}</span>
          </p>
          <div className="mt-6 space-y-7">
            {job.roles.map((role) => (
              <div key={role.title}>
                <h3 className="text-[16.5px] font-medium text-ink">
                  {role.title}
                  <span className="ml-2 text-[13px] font-normal text-ink-4">
                    {role.period} · {role.duration}
                  </span>
                </h3>
                <div className="mt-3">
                  <Bullets items={role.points} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13.5px] text-ink-3">Stack: {job.stack.join(", ")}</p>
        </Section>
      ))}

      <Section title="Selected work" id="selected-work">
        {companies.map((where) => (
          <div key={where} className="mb-8 last:mb-0">
            <h3 className="label text-[10px]">{where}</h3>
            <div className="mt-4 space-y-6">
              {caseStudies
                .filter((c) => c.where === where)
                .map((c) => (
                  <article key={c.id}>
                    <h4 className="text-[16px] font-medium text-ink">
                      {c.title}
                      <span className="ml-2 text-[12.5px] font-normal text-ink-4">{c.tag}</span>
                    </h4>
                    <p className="mt-2 text-pretty text-[14.5px] leading-[1.7] text-ink-2">
                      {c.context ? `${c.context} ` : ""}
                      {c.did}
                    </p>
                    <p className="mt-1.5 text-pretty text-[14.5px] leading-[1.7] text-ink">{c.outcome}</p>
                  </article>
                ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Teaching and mentoring" id="teaching">
        <p className="text-pretty text-[14.5px] leading-[1.7] text-ink-2">
          {teaching.credential} {teaching.copy}
        </p>
        <div className="mt-4">
          <Bullets items={[...teaching.stats.map((s) => `${s.value} ${s.label}`), `Platforms: ${teaching.platforms.join(", ")}`]} />
        </div>
      </Section>
    </SubPage>
  );
}
