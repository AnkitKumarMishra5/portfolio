import type { Metadata } from "next";
import { person } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${person.name}, ${person.headline}`,
};

/**
 * Metadata for a sub-page. A page that sets its own `openGraph` replaces the
 * root one wholesale (Next merges metadata shallowly), which silently drops the
 * preview image, so every sub-page goes through here and carries it explicitly.
 */
export function pageMetadata({
  path,
  title,
  description,
  alternates,
}: {
  path: `/${string}`;
  title: string;
  description: string;
  alternates?: Metadata["alternates"];
}): Metadata {
  const fullTitle = `${title} | ${person.name}`;
  return {
    title,
    description,
    alternates: { canonical: path, ...alternates },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: `${SITE_URL}${path}`,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}
