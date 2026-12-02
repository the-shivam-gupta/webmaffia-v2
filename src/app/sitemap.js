import {
  getAllServiceEntries,
  getAllServiceLocationPaths,
} from "@/lib/serviceLocations";
import {
  getAuthors,
  getBlog,
  getCampaigns,
  getCaseStudies,
  getIndustries,
} from "@/lib/strapiPage";
import { STATIC_INDUSTRY_SLUGS } from "@/lib/industries";

const SITE_URL = "https://www.webmaffia.com";

/** Core pages that rarely change. */
const STATIC_PAGES = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/services", priority: 0.8, changeFrequency: "weekly" },
  { path: "/case-study", priority: 0.8, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "daily" },
  { path: "/career", priority: 0.8, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  { path: "/awards", priority: 0.8, changeFrequency: "monthly" },
  { path: "/clients", priority: 0.8, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" },
];

function toUrl(path) {
  const normalized = path === "/" ? "" : path.replace(/\/$/, "");
  return `${SITE_URL}${normalized}`;
}

function entry(path, { priority = 0.64, changeFrequency = "weekly", lastModified } = {}) {
  return {
    url: toUrl(path),
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency,
    priority,
  };
}

async function safeFetch(label, fn) {
  try {
    return await fn();
  } catch (error) {
    console.error(`[sitemap] Failed to load ${label}:`, error);
    return [];
  }
}

export default async function sitemap() {
  const [blogs, authors, caseStudies, campaigns, services, locationPaths, industries] = await Promise.all([
    safeFetch("blogs", getBlog),
    safeFetch("authors", getAuthors),
    safeFetch("case studies", getCaseStudies),
    safeFetch("campaigns", getCampaigns),
    safeFetch("services", getAllServiceEntries),
    safeFetch("service locations", getAllServiceLocationPaths),
    safeFetch("industries", getIndustries),
  ]);

  const servicePages = services.map((service) => `/services/${service.slug}`);

  const staticEntries = [
    ...STATIC_PAGES.filter(({ path }) => path !== "/blog").map(
      ({ path, priority, changeFrequency }) =>
        entry(path, { priority, changeFrequency })
    ),
    entry("/blog", { priority: 0.8, changeFrequency: "daily" }),
    // Static industry pages plus any Strapi ones, each URL once.
    ...[
      ...new Set([...STATIC_INDUSTRY_SLUGS, ...industries.map((item) => item.slug)]),
    ].map((slug) =>
      entry(`/${slug}`, { priority: 0.8, changeFrequency: "monthly" })
    ),
    ...servicePages.map((path) =>
      entry(path, { priority: 0.8, changeFrequency: "monthly" })
    ),
    ...locationPaths.map(({ serviceLocation }) =>
      entry(`/services/${serviceLocation}`, {
        priority: 0.7,
        changeFrequency: "monthly",
      })
    ),
  ];

  const blogEntries = blogs
    .filter((post) => post?.slug)
    .map((post) =>
      entry(`/blog/${post.slug}`, {
        priority: 0.64,
        changeFrequency: "weekly",
        lastModified: post.updatedAt || post.publishedAt || post.createdAt,
      })
    );

  const authorEntries = authors
    .filter((author) => author?.slug)
    .map((author) =>
      entry(`/author/${author.slug}`, {
        priority: 0.5,
        changeFrequency: "weekly",
        lastModified: author.updatedAt || author.publishedAt || author.createdAt,
      })
    );

  const caseStudySlugs = new Set();
  const caseStudyEntries = [];

  for (const study of caseStudies) {
    if (!study?.slug || study.thumbnail?.externalLink) continue;
    caseStudySlugs.add(study.slug);
    caseStudyEntries.push(
      entry(`/case-study/${study.slug}`, {
        priority: 0.64,
        changeFrequency: "monthly",
        lastModified: study.updatedAt || study.publishedAt || study.createdAt,
      })
    );
  }

  for (const campaign of campaigns) {
    if (!campaign?.slug || caseStudySlugs.has(campaign.slug)) continue;
    caseStudyEntries.push(
      entry(`/case-study/${campaign.slug}`, {
        priority: 0.64,
        changeFrequency: "monthly",
        lastModified:
          campaign.updatedAt || campaign.publishedAt || campaign.createdAt,
      })
    );
  }

  return [...staticEntries, ...blogEntries, ...authorEntries, ...caseStudyEntries];
}
