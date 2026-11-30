"use client";

import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import Banner from "@/components/Banner";
import TeamLinkedIn from "@/components/TeamLinkedIn";
import StatisticsBar from "@/components/StatisticsBar";
import { TEAM_LEADERS } from "@/lib/team";
import ContactSection from "@/components/ContactSection";

// Renders CMS text, turning line breaks into <br />.
function Lines({ text }) {
  return String(text ?? "")
    .split("\n")
    .map((line, index) => (
      <Fragment key={index}>
        {index > 0 && <br />}
        {line}
      </Fragment>
    ));
}

export function SectionHead({ tagline, title }) {
  return (
    <>
      {tagline ? <h2 className="sub_title">{tagline}</h2> : null}
      {title ? (
        <div className="sub_heading">
          <Lines text={title} />
        </div>
      ) : null}
    </>
  );
}

function ServicesSection({ section }) {
  if (!section.cards.length) return null;

  return (
    <section id="services" data-section="services" className="services_grid">
      <div className="services_intro">
        <SectionHead tagline={section.tagline} title={section.title} />
        {section.description ? (
          <p className="section_description">{section.description}</p>
        ) : null}
      </div>

      <div className="services_list">
        {section.cards.map((card, index) => (
          <article className="services_item" key={card.id}>
            {card.image ? (
              <Image
                src={card.image.url}
                alt={card.image.alt || card.tagline}
                width={card.image.width}
                height={card.image.height}
                className="dark_img services_item_img"
              />
            ) : null}
            <h3 className="services_item_label">
              {String(index + 1).padStart(2, "0")} / {card.tagline}
            </h3>
            <div className="services_item_heading">
              <Lines text={card.title} />
            </div>
            <p>{card.description}</p>
            {card.button ? (
              <Link href={card.button.href} className="link services_item_link">
                {card.button.title}
                <svg
                  className="services_item_arrow"
                  viewBox="0 0 24 12"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M0 6H22.5M17 0.8L22.7 6L17 11.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="miter"
                    strokeLinecap="butt"
                  />
                </svg>
              </Link>
            ) : null}
          </article>
        ))}
      </div>

      {section.button ? (
        <div className="services_more">
          <CtaText button={section.button} struckWords={2} />
        </div>
      ) : null}
    </section>
  );
}

function ProjectsSection({ section }) {
  const featuresRef = useRef(null);

  // Reveal the featured-work cards (staggered via --i) once the section
  // scrolls into view. Cards stay visible if IntersectionObserver is missing.
  useEffect(() => {
    const el = featuresRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    el.classList.add("reveal_ready");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is_inview");
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  if (!section.cards.length) return null;

  return (
    <section id="features" data-section="features" className="features" ref={featuresRef}>
      <div className="features_head">
        <div className="features_title">
          <SectionHead tagline={section.tagline} title={section.title} />
        </div>
        {section.description ? (
          <p className="section_description">{section.description}</p>
        ) : null}
      </div>

      <div className="features_grid">
        {section.cards.map((card, index) => (
          <Link
            href={card.button?.href || "/case-study"}
            className="feature_card"
            key={card.id}
            style={{ "--i": index }}
          >
            {card.image ? (
              <Image
                src={card.image.url}
                alt=""
                fill
                sizes="(max-width: 540px) 100vw, 40vw"
                className="feature_card_img"
              />
            ) : null}
            <span className="feature_card_shade" aria-hidden="true" />
            <div className="feature_card_content">
              {card.tags.length ? (
                <ul className="feature_card_tags">
                  {card.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              ) : null}
              <h3 className="feature_card_title">{card.title}</h3>
              <p>{card.description}</p>
              {card.button ? (
                <span className="feature_card_link">
                  {card.button.title} <i aria-hidden="true">&rarr;</i>
                </span>
              ) : null}
            </div>
          </Link>
        ))}
      </div>

      {section.button ? (
        <div className="features_more">
          <Link href={section.button.href} className="features_all">
            {section.button.title}
          </Link>
        </div>
      ) : null}
    </section>
  );
}

// "View All Clients" -> View All <span>Clients</span>. `struckWords` is how
// many trailing words get the strike-through (blogs: "View <span>All Blog</span>").
function CtaText({ button, struckWords = 1 }) {
  const words = button.title.split(" ");
  const split = Math.max(words.length - struckWords, 0);

  return (
    <Link href={button.href} className="cta_text">
      {split > 0 ? `${words.slice(0, split).join(" ")} ` : null}
      <span>{words.slice(split).join(" ")}</span>
    </Link>
  );
}

// Logo grid shared by the "clients" and "trophies" sections.
// Hover caption for an award: first line is the eyebrow (level / year), the
// rest is the award name and category. Hidden until the card is hovered.
function AwardDetails({ text }) {
  const lines = String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) return null;

  const [eyebrow, ...rest] = lines;

  return (
    <div className="awards_detail" aria-hidden="true">
      <span className="awards_detail_eyebrow">{eyebrow}</span>
      {rest.map((line, index) => (
        <span className="awards_detail_line" key={index}>
          {line}
        </span>
      ))}
    </div>
  );
}

// `showDetails={false}` renders award logos without the hover caption.
// `children` replaces the section's CMS button (e.g. a page-specific link).
export function LogoGridSection({ section, showDetails = true, children }) {
  if (!section.cards.length) return null;

  const isClients = section.type === "clients";

  return (
    <section
      id={isClients ? "our_work" : "awards"}
      data-section={isClients ? "our_work" : "awards"}
      className={isClients ? "our_work" : "our_work awards"}
    >
      <SectionHead tagline={section.tagline} title={section.title} />
      {section.description ? (
        <p className="section_description">{section.description}</p>
      ) : null}
      <div className="work_box">
        {section.cards.map((card) =>
          isClients ? (
            <Link href="/clients" key={card.id}>
              <Image
                src={card.image.url}
                alt={card.image.alt}
                width={127}
                height={88}
                style={card.scale ? { transform: `scale(${card.scale})` } : undefined}
              />
            </Link>
          ) : (
            <div
              className={`awards_work${showDetails ? "" : " awards_work--plain"}`}
              key={card.id}
              tabIndex={showDetails ? 0 : undefined}
            >
              <Image
                src={card.image.url}
                alt={card.image.alt}
                width={card.image.width}
                height={card.image.height}
                style={card.scale ? { transform: `scale(${card.scale})` } : undefined}
              />
              {showDetails ? (
                <AwardDetails text={card.details || card.label} />
              ) : null}
            </div>
          )
        )}
      </div>
      {children ? (
        children
      ) : section.button ? (
        <div className="cta_box">
          <CtaText button={section.button} struckWords={isClients ? 1 : 2} />
        </div>
      ) : null}
    </section>
  );
}

function TeamSection() {
  return (
    <section id="team" data-section="team" className="team_section">
      <SectionHead tagline="Team" title="The brains behind the breakthroughs." />
      <div className="team_grid">
        {TEAM_LEADERS.map(({ role, name, linkedin, photo }) => (
          <div className="team_member" key={name}>
            <div className="team_photo">
              {photo ? (
                <Image
                  src={photo}
                  alt={name}
                  fill
                  sizes="(max-width: 540px) 90vw, 25vw"
                  className="team_photo_img"
                />
              ) : null}
            </div>
            <div className="team_meta">
              <div className="team_role">{role}</div>
            </div>
            <div className="team_name">{name}</div>
            <TeamLinkedIn href={linkedin} name={name} />
          </div>
        ))}
      </div>
      <div className="cta_box team_cta">
        <CtaText button={{ title: "Meet the Team", href: "/team" }} struckWords={1} />
      </div>
    </section>
  );
}

function IndustriesSection({ section }) {
  if (!section.cards.length) return null;

  return (
    <section id="industries" data-section="industries" className="home_industries">
      <div className="home_industries_head">
        <SectionHead tagline={section.tagline} title={section.title} />
        {section.description ? (
          <p className="section_description">{section.description}</p>
        ) : null}
      </div>
      <div className="home_industries_grid">
        {section.cards.map((card, index) => {
          const content = (
            <>
              <h3
                className="home_industries_name"
                data-number={`${String(index + 1).padStart(2, "0")} /`}
              >
                {card.title}
              </h3>
              {card.subtitle ? (
                <p className="home_industries_clients">{card.subtitle}</p>
              ) : null}
              {card.button ? (
                <span className="home_industries_cta">
                  <span className="home_industries_cta_label">
                    {card.button.title}
                  </span>
                  <i className="home_industries_arrow" aria-hidden="true" />
                </span>
              ) : null}
            </>
          );

          if (!card.button) {
            return (
              <div className="home_industries_cell" key={card.id}>
                {content}
              </div>
            );
          }

          const isExternal = /^https?:\/\//i.test(card.button.href);

          return isExternal ? (
            <a
              className="home_industries_cell"
              key={card.id}
              href={card.button.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {content}
            </a>
          ) : (
            <Link
              className="home_industries_cell"
              key={card.id}
              href={card.button.href}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function TestimonialsSection({ section, testimonials }) {
  if (!testimonials.length) return null;

  return (
    <section id="testimonial" data-section="testimonial" className="testimonial">
      <div className="testimonial_top">
        <div>
          <SectionHead tagline={section.tagline} title={section.title} />
          {section.description ? (
          <p className="section_description">{section.description}</p>
        ) : null}
        </div>
        <Image
          src="/assets/images/testimonial_img.webp"
          alt="Testimonials"
          width={678}
          height={877}
          className="dark_img"
        />
      </div>

      <Swiper
        modules={[Navigation]}
        loop={testimonials.length > 1}
        // The slider takes the height of the visible testimonial, so a short
        // quote doesn't leave a gap above the Previous / Next controls.
        autoHeight
        navigation={{
          nextEl: ".testimonial .swiper-button-next",
          prevEl: ".testimonial .swiper-button-prev",
        }}
        pagination={{ clickable: true }}
        className="testimonial-swiper testimonial_wrapper"
      >
        {testimonials.map((t) => (
          <SwiperSlide key={t.id}>
            <div className="testimonial_content">
              <span>{t.speaker} SAID</span> {t.quote}
            </div>
            <div className="company">
              {t.logo ? (
                <Image
                  src={t.logo.src}
                  alt={t.author}
                  width={t.logo.w}
                  height={t.logo.h}
                />
              ) : null}
              <div>
                <div className="name">{t.author}</div>
                {t.role ? <div className="work">{t.role}</div> : null}
                {t.company ? <div className="work">{t.company}</div> : null}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="slide_cta">
        <div className="swiper-button-prev cta_text">
          <span>Previous</span> View
        </div>
        <div className="swiper-button-next cta_text">
          View <span>Next</span>
        </div>
      </div>
      <div className="swiper-pagination" />
    </section>
  );
}

function BlogsSection({ section, blogs }) {
  if (!blogs.length) return null;

  return (
    <section id="blogs" data-section="blogs" className="home_blogs">
      <SectionHead tagline={section.tagline} title={section.title} />
      {section.description ? (
        <p className="section_description">{section.description}</p>
      ) : null}
      <div className="other_blogs">
        {blogs.map((post) => (
          <div className="blog_item" key={post.id}>
            <Link href={post.href}>
              <div className="blog_item_image">
                {post.image ? (
                  <Image
                    src={post.image.url}
                    alt={post.image.alt || post.title}
                    fill
                    sizes="(max-width: 900px) 100vw, 40vw"
                    className="blog_item_img"
                  />
                ) : null}
              </div>
            </Link>
            <div>
              <Link href={post.href}>
                <h3 className="h5 blog_item_title h3_plain">{post.title}</h3>
                {post.excerpt ? (
                  <p className="home_blogs_excerpt">{post.excerpt}</p>
                ) : null}
                <div className="blog_para">
                  <div className="blogs_date">
                    <span>{post.date}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <span className="blog_read_more">Read more</span>
                </div>
              </Link>
            </div>
          </div>
        ))}
      </div>
      {section.button ? (
        <div className="cta_box">
          <CtaText button={section.button} struckWords={2} />
        </div>
      ) : null}
    </section>
  );
}

export default function HomePage({
  bannerData = null,
  sections = [],
  testimonials = [],
  blogs = [],
  locations = [],
  beforeContact = null,
  footerNote = null,
}) {
  // The hero's "See the work" link gets the pointed arrow (as on webmaffia-us).
  const withSecondaryArrow = (data) =>
    data?.secondaryCta && /see\s+the\s+work/i.test(data.secondaryCta.text ?? "")
      ? { ...data, secondaryCta: { ...data.secondaryCta, arrow: true } }
      : data;

  return (
    <main className="wrapper home_wrapper opacity_0">
      <div className="ml-setter">
        {bannerData ? (
          <Banner data={withSecondaryArrow(bannerData)} />
        ) : null}

        {sections.map((section) => {
          switch (section.type) {
            case "statistics":
              return (
                <StatisticsBar
                  key={section.key}
                  locations={locations}
                  stats={section.stats}
                />
              );
            case "services":
              return <ServicesSection key={section.key} section={section} />;
            case "projects":
              return <ProjectsSection key={section.key} section={section} />;
            case "clients":
              return <LogoGridSection key={section.key} section={section} />;
            case "trophies":
              return (
                <Fragment key={section.key}>
                  <LogoGridSection section={section} />
                  <TeamSection />
                </Fragment>
              );
            case "industries":
              return <IndustriesSection key={section.key} section={section} />;
            case "testimonials":
              return (
                <TestimonialsSection
                  key={section.key}
                  section={section}
                  testimonials={testimonials}
                />
              );
            case "blogs":
              return (
                <BlogsSection key={section.key} section={section} blogs={blogs} />
              );
            default:
              return null;
          }
        })}

        {beforeContact}
        <ContactSection />
        {footerNote}
      </div>
    </main>
  );
}
