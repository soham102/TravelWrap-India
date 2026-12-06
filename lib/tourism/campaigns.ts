/**
 * Demonstration campaigns. These show how a tourism organisation could run a themed discovery
 * campaign on the platform. They are NOT official government campaigns and imply no endorsement.
 */
export interface Campaign {
  slug: string;
  title: string;
  kicker: string;
  tagline: string;
  description: string;
  story: string[];
  /** Destination slugs, in display order. */
  destinations: string[];
  /** Destination slug whose photo is the banner. */
  hero: string;
  accent: string;
  hashtag: string;
  inspiration: { title: string; body: string }[];
}

export const CAMPAIGNS: Campaign[] = [
  {
    slug: "discover-northeast-india",
    title: "Discover Northeast India",
    kicker: "Eight states. One unforgettable region.",
    tagline: "Living root bridges, river islands and monasteries above the clouds.",
    description:
      "The Northeast is one of India's most diverse and least-visited regions. This campaign invites travellers who have explored the classics to take their next trip east.",
    story: [
      "From the cloud forests of Meghalaya to Majuli's river-island monasteries and the Apatani villages of Ziro, the Northeast rewards slow, curious travel.",
      "Travellers who join can build a Northeast trip from the destinations below, mark the states they've explored, and share their progress with friends.",
    ],
    destinations: ["sohra-cherrapunji", "mawlynnong", "ziro", "majuli", "kaziranga", "tawang", "gangtok", "yumthang-valley", "dzukou-valley", "loktak-lake", "unakoti"],
    hero: "sohra-cherrapunji",
    accent: "#1e8c87",
    hashtag: "#DiscoverNortheast",
    inspiration: [
      { title: "Go slow", body: "Distances are short on the map but mountain roads take time. Plan fewer places, more days." },
      { title: "Stay local", body: "Village homestays in Mawlynnong, Majuli and Ziro put your spending directly into communities." },
      { title: "Check permits", body: "Some states require an Inner Line Permit for Indian visitors — apply online before you travel." },
    ],
  },
  {
    slug: "explore-incredible-maharashtra",
    title: "Explore Incredible Maharashtra",
    kicker: "Caves, crater lakes and the Konkan coast.",
    tagline: "From Ajanta's murals to Kaas in bloom.",
    description:
      "A state campaign concept highlighting Maharashtra beyond its cities — rock-cut heritage, the Sahyadri plateaus and a quiet Konkan coastline.",
    story: [
      "Maharashtra holds two UNESCO-listed cave complexes, a meteor-impact crater lake and one of India's richest wildflower plateaus.",
      "This campaign pairs a well-known stop with a lesser-known one so every itinerary spreads visitors across the state.",
    ],
    destinations: ["ajanta-ellora", "lonar", "kaas-plateau", "mahabaleshwar", "tarkarli"],
    hero: "ajanta-ellora",
    accent: "#b45309",
    hashtag: "#ExploreMaharashtra",
    inspiration: [
      { title: "Pair the famous with the hidden", body: "Ajanta and Ellora combine easily with Lonar Crater Lake in a three-day loop." },
      { title: "Time the bloom", body: "Kaas Plateau's wildflowers are seasonal and visits are regulated — book a slot in advance." },
      { title: "Head for the coast", body: "Tarkarli and Malvan offer some of the clearest water on the Konkan coast." },
    ],
  },
  {
    slug: "heritage-trails-of-india",
    title: "Heritage Trails of India",
    kicker: "Two thousand years of stories in stone.",
    tagline: "Temple towns, ruined capitals and painted caves.",
    description:
      "A cross-state heritage trail connecting UNESCO-listed sites with smaller, lesser-visited heritage towns.",
    story: [
      "India's heritage isn't only in its most famous monuments. Orchha, Mandu, Badami and Ramappa offer extraordinary architecture without the crowds.",
      "Travellers collect heritage destinations, unlock trail progress and share a heritage map of where they've been.",
    ],
    destinations: ["hampi", "badami", "khajuraho", "orchha", "mandu", "ajanta-ellora", "ramappa", "konark", "chettinad", "jaisalmer", "unakoti"],
    hero: "hampi",
    accent: "#7c2d12",
    hashtag: "#HeritageTrailsIndia",
    inspiration: [
      { title: "Hire a local guide", body: "Licensed guides at heritage sites bring the carvings and history to life." },
      { title: "Go early", body: "Sunrise light and empty courtyards — most heritage sites are best before 9 am." },
      { title: "Respect the site", body: "Follow photography rules and dress codes at living temples." },
    ],
  },
  {
    slug: "beyond-the-popular-destinations",
    title: "Beyond the Popular Destinations",
    kicker: "Loved Manali? Try Tirthan.",
    tagline: "Quieter alternatives to India's busiest spots.",
    description:
      "A campaign concept that redirects interest from crowded hotspots to nearby, lesser-known alternatives — spreading tourism benefits more widely.",
    story: [
      "Every famous destination has a quieter neighbour. Tirthan Valley instead of Manali. Chopta instead of the busiest hill stations. Gandikota instead of the usual weekend escape.",
      "Recommendations use a traveller's own history to suggest the alternative that best matches what they loved.",
    ],
    destinations: ["tirthan-valley", "chopta-tungnath", "munsiyari", "gandikota", "dandeli", "kumarakom", "tarkarli", "chilika"],
    hero: "tirthan-valley",
    accent: "#3f6212",
    hashtag: "#BeyondThePopular",
    inspiration: [
      { title: "Swap one stop", body: "Keep the trip you planned, swap one crowded stop for its quieter neighbour." },
      { title: "Travel off-peak", body: "Shoulder seasons mean fewer crowds and a calmer experience for residents too." },
      { title: "Leave it better", body: "Smaller destinations have limited waste infrastructure — carry back what you bring." },
    ],
  },
  {
    slug: "explore-indias-hidden-gems",
    title: "Explore India's Hidden Gems",
    kicker: "The places your friends haven't posted yet.",
    tagline: "Crater lakes, floating islands and forest carvings.",
    description:
      "A discovery campaign built around lesser-known destinations, designed for travellers who want to be first.",
    story: [
      "From the floating phumdis of Loktak Lake to the colossal forest carvings of Unakoti and the canyon at Gandikota, India's hidden gems are extraordinary — and uncrowded.",
      "Travellers can save gems to a wishlist, mark the ones they've been to, and share their hidden-gem count.",
    ],
    destinations: ["loktak-lake", "unakoti", "lonar", "gandikota", "chitrakote", "mandu", "dzukou-valley", "zanskar", "sundarbans", "ziro"],
    hero: "gandikota",
    accent: "#6d28d9",
    hashtag: "#IndiasHiddenGems",
    inspiration: [
      { title: "Be first, be kind", body: "Hidden gems stay special when visitors travel lightly and respect local customs." },
      { title: "Plan for basics", body: "Fewer facilities means planning ahead for stays, cash and connectivity." },
      { title: "Share responsibly", body: "Tell the story, but avoid geotagging fragile natural spots." },
    ],
  },
];

export const getCampaign = (slug: string) => CAMPAIGNS.find((c) => c.slug === slug);

export const CAMPAIGN_DISCLAIMER =
  "Demonstration campaign created to show the platform's capabilities. Not an official Government of India or state tourism campaign, and no endorsement is implied.";
