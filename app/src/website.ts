export type WebsitePage = "privacy" | "terms" | "support";
export const websiteUrl = (page: WebsitePage, language: "fr" | "en" | "es") =>
  `https://www.protip365.com/${page}?lang=${language}`;
