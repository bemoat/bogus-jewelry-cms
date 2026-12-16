# SEO launch and migration

## Baseline and decisions

At base b3b78a3, storefront metadata explicitly marked every route non-indexable, the sitemap was empty, robots had no sitemap, and contact inherited starter defaults. Project cards already emitted links and the layout set the document language. Payload localized project titles and descriptions, with fallback enabled. The SEO Settings global contains a single homepage title and description. Its existing English overrides remain supported without applying English text to Thai.

The home, portfolio and contact pages are intended search entry points. Project details qualify when their requested language has both a title and description. Gallery pages duplicate the project and remain noindex. Each qualified page has its own canonical URL. Equivalent translated pages link reciprocally, and incomplete project translations are excluded from the sitemap and language alternates. Public media is served through the existing media route. No product offers, prices, ratings or locations are asserted. Metadata is awaited in the HTML head for all user agents, which can increase response latency. The global loading boundary was narrowed to preserve real 404 responses for missing projects. Homepage loading and contact loading feedback remain available.

## Legacy assessment

The public [legacy homepage](https://www.bogus-jewelry.com/en) linked to [project 1](https://www.bogus-jewelry.com/en/projects/1), [project 2](https://www.bogus-jewelry.com/en/projects/2), [project 3](https://www.bogus-jewelry.com/en/projects/3) and [contact](https://www.bogus-jewelry.com/en/contact). The legacy project route also looks up IDs. The new routes retain these URL shapes. Verify that each ID identifies the same project in the production dataset before switching traffic. No production data was accessed.

The legacy repository's robots and sitemap source names www.bogus-jewelry.com and lists root, /about, /collections and /contact. Live robots and sitemap could not be retrieved through the research tool. The legacy sitemap source may be incomplete. No backlink export or Search Console access was available. Verify actual legacy URLs and backlinks with the Founder before adding any redirects. Root redirects permanently to /en. Do not redirect unrelated pages to the homepage. Add specific permanent redirects only after confirming equivalent destinations.

## Launch checklist

- Confirm the canonical HTTPS hostname, root redirect and certificate. Configure SITE_URL as the exact origin and SITE_NAME as BOGUS Jewelry. Set SITE_DESCRIPTION to approved brand copy if desired.
- Confirm production content and translations, project ID parity, descriptive media alt text, and working contact links. Review homepage SEO Settings overrides.
- Keep staging SEO_INDEXING_ENABLED=false and Cloudflare Access in place. Confirm its X-Robots-Tag and robots response. Keep model-training crawler policy unchanged.
- With separate Founder authorization, set SEO_INDEXING_ENABLED=true only for production. Confirm live HTML canonicals, language alternates, HTTP statuses, sitemap XML, robots and image responses.
- Check Cloudflare bot/WAF settings for verified Googlebot, Googlebot-Image, Bingbot and OAI-SearchBot access. Dashboard rules and actual crawler traffic require separate authorized verification. Avoid broad exemptions or changes to training permissions.
- Run Lighthouse on representative live pages, validate structured data, and submit the sitemap in Search Console and Bing Webmaster Tools after launch approval. Monitor coverage, redirects, 404s and crawl errors.

## Content backlog

Add approved descriptions of the bespoke consultation process and craftsmanship, complete Thai and English project descriptions, and improve specific image alt text. Review search performance before considering additional content pages.

## References

- [Google multilingual guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Google image guidance](https://developers.google.com/search/docs/appearance/google-images)
- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)
- [Bing webmaster guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- [Cloudflare verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/)
- [Next.js sitemap API](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)

## Verification evidence

The baseline was built from an archive of b3b78a3 using Next.js 16.3.3. The candidate was built with OpenNext 1.20.1 and tested in local Wrangler with disposable D1 and R2 bindings. Both used an isolated HTTPS loopback proxy, a fixture project with English and Thai descriptions, and Lighthouse 13.8.0 in Chrome with the SEO category enabled. The canonical origin was a fixture hostname mapped to loopback. No staging or production indexing was enabled. Baseline used Next.js production serving and the candidate used the built Worker, so this is a technical SEO comparison across two local runtimes.

| Pages | Baseline SEO | Candidate SEO |
| --- | ---: | ---: |
| English and Thai home | 92 | 100 |
| English and Thai portfolio | 66 | 100 |
| English and Thai project detail | 92 | 100 |
| English and Thai contact | 66 | 100 |

The baseline home and detail audits lacked a head description. Portfolio and contact were marked non-crawlable. The candidate returned 200 for the representative public pages and gallery, 404 for missing and noncanonical project IDs, and 200 with image/png for the fixture cover. The sitemap parsed as XML with eight URLs. HTML checks confirmed document language, descriptions, canonical URLs, reciprocal alternates and gallery noindex. Home and project pages emitted JSON-LD. Local integration tests cover disabled indexing and staging safeguards. The Worker build and project lint, typecheck and integration suite passed.

To repeat the audit, build the Worker with the CI commands, seed an isolated local D1/R2 fixture with one complete bilingual project, and run Wrangler with `--local` and a separate persistence directory. Set `SEO_INDEXING_ENABLED=true` and `SITE_URL` only in that local session. Run Lighthouse with `--only-categories=seo` against the loopback HTTPS proxy for the paths in the table. Never point the fixture at a deployed binding.

## Independent candidate review

The Terra Medium read-only reviewer inspected the complete candidate and Founder scope. The review identified CMS social metadata divergence, noncanonical numeric project IDs, and the reduced loading feedback on project navigation. The first two were corrected and reviewed again with regression tests. The loading trade-off is documented above. The reviewer reported no remaining blockers. Cloudflare bot policy, real legacy ID parity, backlink coverage and production indexing remain launch checks requiring Founder access. No live production verification was performed.

The SEO Playwright tests also passed against an isolated local dev fixture. Search crawler groups may fetch public media while the wildcard group retains the previous API restrictions for other agents, including training crawlers. External Cloudflare bot settings were not inspected.
