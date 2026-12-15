import Link from "next/link";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import ContactSection from "@/components/ContactSection";
import BannerCtaArrow from "@/components/BannerCtaArrow";
import IndustryStats from "@/components/IndustryStats";
import ServiceFaqAccordion from "@/components/ServiceFaqAccordion";
import { buildBreadcrumbSchema, buildFaqSchema, SITE_URL } from "@/lib/schema";
import { getStrapiImageUrl } from "@/lib/strapiPage";

const ICONS = {
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  seo: <><circle cx="10.5" cy="10.5" r="7" /><path d="m21 21-5.5-5.5M7.5 12.5v-2M10.5 12.5v-4M13.5 12.5v-3" /></>,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  social: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></>,
  doc: <path d="M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h6" />,
  app: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  mega: <path d="M3 10v4l11 5V5zM18 9a4 4 0 0 1 0 6M6 14l1.5 6" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 21a7 7 0 0 1 14 0M17 5a3.5 3.5 0 0 1 0 7M19 21a6 6 0 0 0-3-5" /></>,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  chart: <path d="M3 3v18h18M7 15l4-4 3 3 5-6" />,
  shield: <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" />,
};

// The CMS has no icon field, so service cards pick an icon from their title
// (falling back to position); "Why Webmaffia" cards use position.
const SERVICE_ICON_RULES = [
  [/strateg/i, "compass"],
  [/design|develop/i, "code"],
  [/\bseo\b|search/i, "seo"],
  [/\bai\b|automation/i, "chip"],
  [/social/i, "social"],
  [/content/i, "doc"],
  [/app store|\baso\b/i, "app"],
  [/influenc/i, "mega"],
];
const SERVICE_ICONS = ["compass", "code", "seo", "chip", "social", "doc", "app", "mega"];
const WHY_ICONS = ["users", "spark", "chart", "shield"];

function serviceIcon(title, index) {
  const hit = SERVICE_ICON_RULES.find(([re]) => re.test(title ?? ""));
  return hit ? hit[1] : SERVICE_ICONS[index % SERVICE_ICONS.length];
}

function Icon({ name }) {
  return (
    <svg
      className="re_icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function Check() {
  return (
    <svg
      className="re_tick"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

const pad = (n) => String(n + 1).padStart(2, "0");
const clean = (value) => String(value ?? "").trim();

function cmsImage(asset, fallbackWidth, fallbackHeight) {
  if (!asset?.url) return null;
  return {
    src: getStrapiImageUrl(asset),
    alt: asset.alternativeText || "",
    width: asset.width || fallbackWidth,
    height: asset.height || fallbackHeight,
  };
}

export default function IndustryDetailPage({ industry }) {
  const { banner, sections = [] } = industry;
  const pagePath = `/${industry.slug}`;
  const find = (name) => sections.find((s) => s.__component === `services.${name}`);
  const findAll = (name) => sections.filter((s) => s.__component === `services.${name}`);

  const stats = find("statistics-bar")?.statisticsBar ?? [];
  const approach = find("approach");
  const problems = find("problems-we-solve");
  // Two "our-services" blocks exist: first is the services grid, second is "Why Webmaffia".
  const [servicesSection, whySection] = findAll("our-services");
  const types = find("types-and-features");
  const process = find("process");
  const receive = find("what-you-receive");
  const band = find("band");
  const results = find("results");
  const faq = find("fa-qs");

  const heroImage = cmsImage(banner?.desktopImage, 1672, 941);
  const approachImage = cmsImage(approach?.image, 1408, 768);
  const secondaryCta = banner?.secondaryButton;

  const faqItems = (faq?.faqsList ?? []).map((item, index) => ({
    id: `re-faq-${index}`,
    question: item.question,
    answer: `<p>${clean(item.description)}</p>`,
  }));

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: industry.title, path: pagePath },
  ];

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: industry.title,
    serviceType: banner?.tagLine || industry.title,
    provider: { "@type": "Organization", name: "Webmaffia", url: `${SITE_URL}/` },
    url: `${SITE_URL}${pagePath}`,
    description: clean(industry.seo?.metaDescription || banner?.description),
  };

  return (
    <main className="wrapper">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd data={serviceSchema} />
      {faqItems.length > 0 && <JsonLd data={buildFaqSchema(faqItems)} />}

      <div className="ml-setter service_detail">
        <div className="re_page">
          {banner && (
            <section className="re_hero" aria-labelledby="re-h1">
              <div className="re_hero_copy">
                {/* Same eyebrow breadcrumb as the service pages (.service_detail .sub_title). */}
                <nav className="sub_title" aria-label="Breadcrumb">
                  <Link href="/">Home</Link>
                  <span className="sub_title_sep" aria-hidden="true">
                    {" / "}
                  </span>
                  <span className="sub_title_current">{industry.title}</span>
                </nav>
                <h1 id="re-h1">{banner.heading}</h1>
                {banner.description && <p>{banner.description}</p>}
                {/* Same primary pill + underlined secondary link as the banner CTAs. */}
                <div className="banner_cta_group">
                  {banner.button && (
                    <Link href={banner.href || "#"} className="banner_cta">
                      {banner.button}
                    </Link>
                  )}
                  {secondaryCta?.title && (
                    <Link
                      href={secondaryCta.href || "#"}
                      className="banner_cta_secondary banner_cta_secondary--arrow"
                    >
                      {secondaryCta.title}
                      <BannerCtaArrow />
                    </Link>
                  )}
                </div>
              </div>
              {heroImage && (
                <figure className="re_hero_img">
                  <Image
                    {...heroImage}
                    alt={heroImage.alt || banner.heading || ""}
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </figure>
              )}
            </section>
          )}

          {stats.length > 0 && <IndustryStats items={stats} />}

          {approach && (
            <section className="re_approach" aria-labelledby="approach-h">
              {approachImage && (
                <Image
                  {...approachImage}
                  alt={approachImage.alt || approach.title || ""}
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
              )}
              <div>
                <h2 id="approach-h">{approach.title}</h2>
                <p>{clean(approach.description)}</p>
              </div>
            </section>
          )}

          {problems && (
            <section className="re_block" aria-labelledby="problems-h">
              <h2 id="problems-h">{problems.title}</h2>
              <ul className="re_rows">
                {(problems.cards ?? []).map((item, i) => (
                  <li key={item.id}>
                    <span className="re_n">{pad(i)}</span>
                    <h3>{item.title}</h3>
                    <p>{clean(item.subtitle)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicesSection && (
            <section className="re_block" aria-labelledby="services-h">
              <h2 id="services-h">{servicesSection.title}</h2>
              {/* 3 cards fit one row; more (e.g. 8 services) wrap 4 per row with row gaps. */}
              <div
                className={`re_cols ${
                  (servicesSection.card ?? []).length > 3 ? "re_cols4" : "re_cols3"
                }`}
              >
                {(servicesSection.card ?? []).map((item, i) => (
                  <article key={item.id}>
                    <Icon name={serviceIcon(item.title, i)} />
                    <h3>{item.title}</h3>
                    <p>{clean(item.subtitle)}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {types && (
            <section className="re_block" aria-labelledby="types-h">
              <h2 id="types-h">{types.title}</h2>
              <div className="re_table_wrap">
                <table className="re_table">
                  <thead>
                    <tr>
                      {(types.columns ?? []).map((col) => (
                        <th scope="col" key={col.id}>
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(types.features ?? []).map((row) => (
                      <tr key={row.id}>
                        <th scope="row">{row.name}</th>
                        {(types.columns ?? []).slice(1).map((col, i) => (
                          <td key={col.id} data-label={col.name}>
                            {row.availability?.[i] ? (
                              <>
                                <Check />
                                <span className="re_sr">Included</span>
                              </>
                            ) : (
                              <>
                                <span aria-hidden="true">—</span>
                                <span className="re_sr">Not included</span>
                              </>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {process && (
            <section className="re_block" aria-labelledby="process-h">
              <h2 id="process-h">{process.title}</h2>
              <ol className="re_steps">
                {(process.card ?? []).map((item, i) => (
                  <li key={item.id}>
                    <span className="re_step_n">{pad(i)}</span>
                    <h3>{item.title}</h3>
                    <p>{clean(item.subtitle)}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {receive && (
            <section className="re_block" aria-labelledby="receive-h">
              <h2 id="receive-h">{receive.title}</h2>
              <ul className="re_checks">
                {(receive.lists ?? []).map((item) => (
                  <li key={item.id}>
                    <Check />
                    {item.label}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {band && (
            <section className="re_security" aria-labelledby="security-h">
              <Icon name="shield" />
              <div>
                <h2 id="security-h">{band.title}</h2>
                <p>{clean(band.subtitle)}</p>
              </div>
              <ul className="re_checks re_checks_1">
                {(band.featuresList ?? []).map((item) => (
                  <li key={item.id}>
                    <Check />
                    {item.label}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {whySection && (
            <section className="re_block" aria-labelledby="why-h">
              <h2 id="why-h">{whySection.title}</h2>
              <div className="re_cols re_cols4">
                {(whySection.card ?? []).map((item, i) => (
                  <article key={item.id}>
                    <Icon name={WHY_ICONS[i % WHY_ICONS.length]} />
                    <h3>{item.title}</h3>
                    <p>{clean(item.subtitle)}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {results && (
            <section className="re_block" aria-labelledby="results-h">
              <h2 id="results-h">{results.title}</h2>
              <div className="re_cols re_cols4 re_results">
                {(results.results ?? []).map((item) => (
                  <div key={item.id}>
                    <b>{item.heading}</b>
                    <span>{item.paragraph}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {faq && faqItems.length > 0 && (
            <section id="faq" className="re_block">
              <ServiceFaqAccordion heading={faq.title} items={faqItems} />
            </section>
          )}
        </div>
      </div>

      <div className="re_contact">
        <ContactSection
          showDetails={false}
          description="Tell us about your goals and we’ll show you how Webmaffia can help you reach them."
        />
      </div>
    </main>
  );
}
