import { getStrapiImageUrl } from "@/lib/strapiPage";

/**
 * Splits a Strapi award `details` text (one item per line: year, rank, then
 * the description) into its parts.
 *
 *   "2015\nGold\n\nBest use of Animation\nfor AM / NS India"
 *   -> { year: "2015", type: "Gold", description: "Best use of Animation\nfor AM / NS India" }
 */
export function parseAwardDetails(details) {
  const lines = (details || "").split("\n").map((s) => s.trim());
  const nonEmpty = lines.filter(Boolean);
  return {
    year: nonEmpty[0] || "",
    type: nonEmpty[1] || "",
    description: nonEmpty.slice(2).join("\n"),
  };
}

/**
 * Hover caption for an award logo, in the format the homepage's award cards
 * use: first line "year · rank", then the award name, then the description.
 */
export function buildAwardCaption({ name, details }) {
  const { year, type, description } = parseAwardDetails(details);
  const eyebrow = [year, type].filter(Boolean).join(" · ");
  return [eyebrow, name, ...description.split("\n")]
    .map((line) => line?.trim())
    .filter(Boolean)
    .join("\n");
}

// The homepage awards grid shows the first awards from the Strapi Awards entry
// (the same cards the /awards page lists), so the two pages never drift apart.
// The section heading / button still come from the homepage CMS section.
const MAX_HOME_AWARDS = 8;

export function buildHomeAwardCards(rawAwards) {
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
