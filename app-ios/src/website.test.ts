import {websiteUrl, WebsitePage} from "./website";
test.each(["fr", "en"] as const)("website links explicitly follow %s app language", language => {
  for (const page of ["privacy", "terms", "support"] as WebsitePage[]) {
    const url = new URL(websiteUrl(page, language));
    expect(url.origin).toBe("https://www.protip365.com");
    expect(url.pathname).toBe(`/${page}`);
    expect(url.searchParams.get("lang")).toBe(language);
  }
});
