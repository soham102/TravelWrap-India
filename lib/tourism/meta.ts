import type { BudgetTier, Experience, Region } from "./types";

export const EXPERIENCE_META: Record<Experience, { label: string; short: string; blurb: string; color: string }> = {
  nature: { label: "Nature & Mountains", short: "Nature", blurb: "Valleys, forests, waterfalls and high passes.", color: "#1e8c87" },
  heritage: { label: "Heritage & Culture", short: "Heritage", blurb: "Living history, temple towns, forts and ruins.", color: "#b45309" },
  beach: { label: "Beaches & Coast", short: "Coast", blurb: "Quiet coves, backwaters and island horizons.", color: "#0e7490" },
  spiritual: { label: "Spiritual Journeys", short: "Spiritual", blurb: "Ghats, monasteries, shrines and pilgrim trails.", color: "#7c3aed" },
  adventure: { label: "Adventure", short: "Adventure", blurb: "Paragliding, rafting, treks and high-altitude roads.", color: "#e5174b" },
  rural: { label: "Rural & Experiential", short: "Rural", blurb: "Village stays, crafts, festivals and local life.", color: "#a16207" },
  wildlife: { label: "Wildlife & Forests", short: "Wildlife", blurb: "National parks, wetlands and tiger country.", color: "#3f6212" },
};

/**
 * Indicative daily spend per person, excluding travel to the destination. These are broad planning
 * bands, not quotes — actual costs vary widely with season, travel style and bookings.
 */
export const BUDGET_META: Record<BudgetTier, { label: string; range: string; symbol: string }> = {
  budget: { label: "Budget", range: "₹1,500–3,000 per person / day", symbol: "₹" },
  mid: { label: "Mid-range", range: "₹3,000–7,000 per person / day", symbol: "₹₹" },
  premium: { label: "Premium", range: "₹7,000+ per person / day", symbol: "₹₹₹" },
};

export const BUDGET_DISCLAIMER =
  "Indicative planning band only — excludes travel to the destination. Actual costs vary with season, travel style and bookings.";

export const SEASON_DISCLAIMER =
  "Seasons are general guidance. Check current weather, road and local advisories before you travel.";

export const STATE_REGION: Record<string, Region> = {
  "Andaman & Nicobar": "Islands",
  Lakshadweep: "Islands",
  "Andhra Pradesh": "South",
  Karnataka: "South",
  Kerala: "South",
  "Tamil Nadu": "South",
  Telangana: "South",
  Puducherry: "South",
  "Arunachal Pradesh": "Northeast",
  Assam: "Northeast",
  Manipur: "Northeast",
  Meghalaya: "Northeast",
  Mizoram: "Northeast",
  Nagaland: "Northeast",
  Sikkim: "Northeast",
  Tripura: "Northeast",
  Bihar: "East",
  Jharkhand: "East",
  Odisha: "East",
  "West Bengal": "East",
  Chhattisgarh: "Central",
  "Madhya Pradesh": "Central",
  Goa: "West",
  Gujarat: "West",
  Maharashtra: "West",
  Rajasthan: "West",
  "Dadra and Nagar Haveli and Daman and Diu": "West",
  Chandigarh: "North",
  Delhi: "North",
  Haryana: "North",
  "Himachal Pradesh": "North",
  "Jammu & Kashmir": "North",
  Ladakh: "North",
  Punjab: "North",
  "Uttar Pradesh": "North",
  Uttarakhand: "North",
};

export const REGION_BLURB: Record<Region, string> = {
  North: "Himalayan valleys, river towns and the great plains.",
  Northeast: "Eight states of cloud forests, living root bridges and river islands.",
  East: "Buddhist circuits, temple coasts and the Sundarbans delta.",
  Central: "Tiger reserves, carved temples and forgotten forts.",
  West: "Deserts, salt flats, cave temples and the Konkan coast.",
  South: "Backwaters, temple cities, coffee hills and Deccan ruins.",
  Islands: "Coral reefs and lagoons in the Bay of Bengal and Arabian Sea.",
};

export const INCREDIBLE_INDIA = { label: "Incredible India (Ministry of Tourism)", url: "https://www.incredibleindia.gov.in/" };

/**
 * Official state / UT tourism websites (verified reachable at authoring time). States not listed fall
 * back to Incredible India. Links leave Travel Wrapped — always confirm details on the official site.
 */
export const STATE_TOURISM: Record<string, { label: string; url: string }> = {
  Meghalaya: { label: "Meghalaya Tourism", url: "https://www.meghalayatourism.in/" },
  Sikkim: { label: "Sikkim Tourism", url: "https://sikkimtourism.gov.in/" },
  "Himachal Pradesh": { label: "Himachal Tourism", url: "https://himachaltourism.gov.in/" },
  Uttarakhand: { label: "Uttarakhand Tourism", url: "https://uttarakhandtourism.gov.in/" },
  "Arunachal Pradesh": { label: "Arunachal Tourism", url: "https://arunachaltourism.com/" },
  Karnataka: { label: "Karnataka Tourism", url: "https://karnatakatourism.org/" },
  "Madhya Pradesh": { label: "Madhya Pradesh Tourism", url: "https://www.mptourism.com/" },
  Maharashtra: { label: "Maharashtra Tourism", url: "https://maharashtratourism.gov.in/" },
  Rajasthan: { label: "Rajasthan Tourism", url: "https://www.tourism.rajasthan.gov.in/" },
  Kerala: { label: "Kerala Tourism", url: "https://www.keralatourism.org/" },
  Goa: { label: "Goa Tourism", url: "https://goatourism.gov.in/" },
  Lakshadweep: { label: "Lakshadweep Tourism", url: "https://lakshadweeptourism.com/" },
  "Uttar Pradesh": { label: "Uttar Pradesh Tourism", url: "https://uptourism.gov.in/" },
  Bihar: { label: "Bihar Tourism", url: "https://tourism.bihar.gov.in/" },
  Punjab: { label: "Punjab Tourism", url: "https://punjabtourism.punjab.gov.in/" },
  "Tamil Nadu": { label: "Tamil Nadu Tourism", url: "https://www.tamilnadutourism.tn.gov.in/" },
  Gujarat: { label: "Gujarat Tourism", url: "https://www.gujarattourism.com/" },
  Assam: { label: "Assam Tourism", url: "https://tourism.assam.gov.in/" },
  Odisha: { label: "Odisha Tourism", url: "https://odishatourism.gov.in/" },
  Ladakh: { label: "Ladakh Tourism", url: "https://tourism.ladakh.gov.in/" },
  Nagaland: { label: "Nagaland Tourism", url: "https://tourism.nagaland.gov.in/" },
  "West Bengal": { label: "West Bengal Tourism", url: "https://wbtourism.gov.in/" },
  Telangana: { label: "Telangana Tourism", url: "https://tourism.telangana.gov.in/" },
  "Andhra Pradesh": { label: "Andhra Pradesh Tourism", url: "https://tourism.ap.gov.in/" },
  Chhattisgarh: { label: "Chhattisgarh Tourism", url: "https://chhattisgarhtourism.co.in/" },
  Tripura: { label: "Tripura Tourism", url: "https://tripuratourism.gov.in/" },
  Manipur: { label: "Manipur Tourism", url: "https://manipurtourism.gov.in/" },
  Mizoram: { label: "Mizoram Tourism", url: "https://tourism.mizoram.gov.in/" },
};

export function officialLinks(state: string): { label: string; url: string }[] {
  const s = STATE_TOURISM[state];
  return s ? [s, INCREDIBLE_INDIA] : [INCREDIBLE_INDIA];
}

export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function durationLabel([a, b]: [number, number]): string {
  return a === b ? `${a} days` : `${a}–${b} days`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
