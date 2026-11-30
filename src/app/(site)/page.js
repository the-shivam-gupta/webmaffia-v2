import HomePage from "@/components/HomePage";
import JsonLd from "@/components/JsonLd";
import {
  buildBannerCtas,
  formatBlogDate,
  getAwards,
  getBlog,
  getFooter,
  getHome,
  getStrapiImageUrl,
  getTestimonials,
  splitBannerTitle,
} from "@/lib/strapiPage";
import HomeFaq from "@/components/HomeFaq";
import { buildAwardCaption } from "@/lib/awards";
import { formatUpdatedAt } from "@/lib/dates";
import {
  ORGANIZATION_SCHEMA,
  LOCAL_BUSINESS_SCHEMA,
  SITE_URL,
  buildFaqSchema,
} from "@/lib/schema";

// Static FAQ: every answer restates facts already shown on this page.
const HOME_FAQS = [
  {
    question: "Which industries does Webmaffia work in?",
    answer:
      "Real estate, pharma and healthcare, infrastructure and telecom, energy, metals and manufacturing, BFSI and fintech, and consumer and lifestyle brands. Much of this work is in approval-heavy sectors where marketing passes through legal, medical or regulatory review before it goes live.",
  },
  {
    question: "Can Webmaffia handle regulated, approval-heavy marketing?",
    answer:
      "Yes. Pharma and healthcare, BFSI and infrastructure clients make up a large part of the Webmaffia client list. The Lupin Global and Lupin US websites are two published examples.",
  },
  {
    question: "Is Webmaffia ISO certified?",
    answer: "Webmaffia is ISO/IEC 27001:2022 certified for information security management.",
  },
  {
    question: "How long has Webmaffia been working, and with how many brands?",
    answer: "Webmaffia has been in business for 14+ years, has served 175+ brands and has won 30+ industry awards.",
  },
  {
    question: "Does one team handle strategy, design, technology and marketing, or is work outsourced?",
    answer:
      "All six Webmaffia services (digital strategy, design and development, AI-powered solutions, SEO/AEO/GEO, social media and influencer marketing, and content marketing) are delivered by Webmaffia's in-house team across its Mumbai, Bengaluru, USA and Dubai offices.",
  },
].map((faq, index) => ({ id: `home-faq-${index}`, ...faq }));

export const metadata = {
  alternates: {
    canonical: "https://www.webmaffia.com/",
  },
};

// TODO: placeholder award details, keyed by the CMS card label. Replace them
// with the real year, rank, award and category (or fill the CMS `details`
// field on each card, which takes priority). "DigitalCrest" and "Abby" are
// taken from the /awards page; the rest are made up.
const AWARD_PLACEHOLDERS = {
  "kyoorius": { year: "2018", rank: "Silver", award: "Kyoorius Creative Awards", category: "Best Website Design" },
  "digital media 2019": { year: "2019", rank: "Gold", award: "Indian Digital Media Awards", category: "Innovation in Mobile Marketing" },
  "awards - digitalcrest": { year: "2015", rank: "Gold", award: "Digital Crest Awards", category: "Best Website Corporate / Brand" },
  "shark awards": { year: "2017", rank: "Bronze", award: "Shark Awards", category: "Best Digital Campaign" },
  "acef": { year: "2016", rank: "Winner", award: "ACEF Awards", category: "Digital Marketing Excellence" },
  "img": { year: "2018", rank: "Winner", award: "IMG Awards", category: "Excellence in Digital" },
  "abby awards - silver": { year: "2014", rank: "Silver", award: "Abby Awards", category: "Best Use of Animation" },
  "the customer fest show india 2020": { year: "2020", rank: "Winner", award: "The Customer Fest Show India", category: "Best Customer Engagement" },
};

function awardPlaceholderDetails(label) {
  const entry = AWARD_PLACEHOLDERS[String(label ?? "").trim().toLowerCase()];
  if (!entry) return "";
  return [`${entry.year} · ${entry.rank}`, entry.award, entry.category].join("\n");
}

const HOME_BANNER_IMAGE = "/assets/images/banner/homepage-banner.svg";

// Returns null when the CMS banner is missing or has no title; HomePage then
// renders no banner.
function buildHomeBannerData(rawBanner) {
  if (!rawBanner?.subHeading?.trim()) return null;

  // Static banner art (same on desktop and mobile); the CMS image is ignored.
  const images = {
    banner: {
      url: HOME_BANNER_IMAGE,
      alt: "",
      width: 788,
      height: 693,
    },
  };

  return {
    imagePosition: rawBanner.imagePosition || "right",
    overlay: rawBanner.overlay ?? undefined,
    overlayColor: rawBanner.overlayColor || undefined,
    subheading: rawBanner.heading
      ? { enabled: true, text: rawBanner.heading }
      : undefined,
    title: splitBannerTitle(rawBanner.subHeading),
    description: rawBanner.description || undefined,
    priority: true,
    ...buildBannerCtas(rawBanner),
    images,
  };
}

function mapMedia(media, fallbackAlt = "") {
  if (!media?.url) return null;
  return {
    url: getStrapiImageUrl(media),
    alt: media.alternativeText || fallbackAlt,
    width: media.width || 100,
    height: media.height || 100,
  };
}

function mapButton(button) {
  const title = button?.title?.trim();
  const href = button?.href?.trim();
  return title && href ? { title, href } : null;
}

function mapHead(section) {
  return {
    tagline: section.tagline?.trim() || "",
    title: section.title?.trim() || "",
    description: section.description?.trim() || "",
  };
}

function mapStatistics(section) {
  return (section.statisticsBar ?? [])
    .map((stat) => ({
      id: stat.id,
      value: stat.value?.trim() || "",
      label: stat.label?.trim() || "",
      icon: mapMedia(stat.icon, stat.label),
    }))
    .filter((stat) => stat.value || stat.icon || stat.label);
}

// Turns the CMS dynamic zone into plain, serialisable section objects, in the
// order the editor arranged them. Unknown components are skipped.
function buildSections(rawSections) {
  return (rawSections ?? [])
    .map((section) => {
      const key = `${section.__component}-${section.id}`;

      switch (section.__component) {
        case "services.statistics-bar":
          return { key, type: "statistics", stats: mapStatistics(section) };
        case "services.services":
          return {
            key,
            type: "services",
            ...mapHead(section),
            button: mapButton(section.button),
            cards: (section.cards ?? []).map((card) => ({
              id: card.id,
              tagline: card.tagline?.trim() || "",
              title: card.title?.trim() || "",
              description: card.description?.trim() || "",
              image: mapMedia(card.image, card.tagline),
              button: mapButton(card.button),
            })),
          };
        case "services.projects":
          return {
            key,
            type: "projects",
            ...mapHead(section),
            button: mapButton(section.button),
            cards: (section.cards ?? []).map((card) => ({
              id: card.id,
              title: card.title?.trim() || "",
              description: card.description?.trim() || "",
              tags: (card.tags ?? []).map((tag) => tag.title).filter(Boolean),
              image: mapMedia(card.image, card.title),
              button: mapButton(card.button),
            })),
          };
        case "services.work":
        case "services.trophies":
          return {
            key,
            type: section.__component === "services.work" ? "clients" : "trophies",
            ...mapHead(section),
            button: mapButton(section.button),
            cards: (section.cards ?? [])
              .map((card) => ({
                id: card.id,
                label: card.label?.trim() || "",
                // CMS `details` (one item per line) wins; else the placeholder.
                details:
                  card.details?.trim() ||
                  awardPlaceholderDetails(card.label) ||
                  "",
                image: mapMedia(card.image, card.label),
                // Optional CMS `scale`: a positive number enlarges the logo
                // (1.5 = 150%); empty or invalid leaves it unscaled.
                scale: Number(card.scale) > 0 ? Number(card.scale) : null,
              }))
              .filter((card) => card.image),
          };
        case "services.industries":
          return {
            key,
            type: "industries",
            ...mapHead(section),
            cards: (section.cards ?? []).map((card) => ({
              id: card.id,
              title: card.title?.trim() || "",
              subtitle: card.subtitle?.trim() || "",
              button: mapButton(card.button),
            })),
          };
        case "services.testimonial":
          return { key, type: "testimonials", ...mapHead(section) };
        case "services.blogs":
          return {
            key,
            type: "blogs",
            ...mapHead(section),
            button: mapButton(section.button),
          };
        default:
          return null;
      }
    })
    .filter(Boolean);
}

function mapBlogCard(post) {
  return {
    id: post.documentId ?? String(post.id),
    href: `/blog/${post.slug}`,
    title: post.heading?.replace(/\s*\n\s*/g, " ") ?? "",
    excerpt: post.excerpt?.trim() || "",
    date: formatBlogDate(post.date),
    readTime: post.readTime ?? "",
    image: mapMedia(post.image, post.heading),
  };
}

// "Mumbai (India)" -> "Mumbai", "Bengaluru Brigade" -> "Bengaluru"
function buildOfficeLocations(offices) {
  return (offices ?? [])
    .map((office) => office.city?.trim().split(/\s+/)[0])
    .filter(Boolean);
}

// The homepage awards grid shows the first awards from the Strapi Awards entry
// (the same cards the /awards page lists), so the two pages never drift apart.
// The section heading / button still come from the homepage CMS section.
const MAX_HOME_AWARDS = 8;

function buildHomeAwardCards(rawAwards) {
  // The Strapi list repeats an award once per year / rank (e.g. several "Abby
  // Awards"), so keep only the first card of each award name here.
  const seen = new Set();
  return (rawAwards?.card ?? [])
    .filter((card) => {
      if (!card?.image?.url) return false;
      const key = (card.name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (key && seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_HOME_AWARDS)
    .map((card, index) => {
      const name = card.name?.trim() || "";
      return {
        id: card.id ?? index,
        label: name,
        // "year · rank" / award name / description, shown on hover.
        details: buildAwardCaption({ name, details: card.details }),
        image: {
          url: getStrapiImageUrl(card.image),
          alt: name || card.image.alternativeText || "",
          width: card.image.width || 150,
          height: card.image.height || 130,
        },
        scale: null,
      };
    });
}

export default async function Home() {
  const [testimonials, home, footer, blogs, awards] = await Promise.all([
    getTestimonials(),
    getHome(),
    getFooter(),
    getBlog(),
    getAwards(),
  ]);
  const bannerData = buildHomeBannerData(home?.banner);
  const awardCards = buildHomeAwardCards(awards);
  // Swap in the /awards cards; keep the homepage's own cards if that list is empty.
  const sections = buildSections(home?.sections).map((section) =>
    section.type === "trophies" && awardCards.length
      ? { ...section, cards: awardCards }
      : section
  );
  const locations = buildOfficeLocations(footer?.offices);
  // getBlog() is already sorted newest-first.
  const latestBlogs = blogs.slice(0, 3).map(mapBlogCard);
  const updated = formatUpdatedAt(home?.updatedAt) ?? formatUpdatedAt("2026-11-26");
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Webmaffia",
    url: `${SITE_URL}/`,
    ...(updated ? { dateModified: updated.iso } : {}),
    publisher: { "@type": "Organization", name: "Webmaffia", url: `${SITE_URL}/` },
  };

  return (
    <>
      <JsonLd data={ORGANIZATION_SCHEMA} />
      <JsonLd data={LOCAL_BUSINESS_SCHEMA} />
      <JsonLd data={pageSchema} />
      <JsonLd data={buildFaqSchema(HOME_FAQS)} />
      <HomePage
        bannerData={bannerData}
        sections={sections}
        testimonials={testimonials}
        blogs={latestBlogs}
        locations={locations}
        beforeContact={<HomeFaq tagline="FAQ" title="Before you get in touch" items={HOME_FAQS} />}
        footerNote={
          <p className="home_published">
            Published by Webmaffia, a creative digital agency with offices in Mumbai,
            Bengaluru, the USA and Dubai. Co-founded by Veera Roy and Prasad Devadiga;
            technology led by Ankit Tomer (CTO), creative led by Prasanna Devadiga (CCO).
            ISO/IEC 27001:2022 certified.
            {updated ? (
              <>
                {" "}Last updated: <time dateTime={updated.iso}>{updated.label}</time>
              </>
            ) : null}
          </p>
        }
      />
    </>
  );
}
