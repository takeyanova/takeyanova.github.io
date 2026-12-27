import type { APIRoute } from "astro";
import { url } from "../utils/url-utils";

export const GET: APIRoute = ({ site }) => {
	const baseSite = site ?? new URL("https://takeyanova.github.io");
	const sitemapUrl = new URL(url("/sitemap-index.xml"), baseSite).href;
	const robotsTxt = `
User-agent: *
Disallow: /_astro/
Disallow: /admin/

Sitemap: ${sitemapUrl}
`.trim();

	return new Response(robotsTxt, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
