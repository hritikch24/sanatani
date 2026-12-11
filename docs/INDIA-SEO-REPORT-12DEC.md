# India SEO work report, 12 December 2026

Branch: `seo-india-12dec-2` (from `main` at e63ba75). Not pushed, not deployed. Plan and query research: `docs/INDIA-SEO-PLAN-12DEC.md`.

## What changed

### New pages (7), all Hindi, `lang="hi"`, in `app/sitemap.ts`

| URL | Reader need | Original utility |
| --- | --- | --- |
| `/ekadashi-kab-hai` | When does each Ekadashi tithi start and end | Computed intervals for the next 12 months (25 at generation time), sunrise-labelled day for New Delhi, 12-city differences, kshaya or vriddhi flagged per row. No names, vrat days or parana. |
| `/purnima-kab-hai` | Purnima interval and full-moon moment | Same computation; interval end shown as the full-moon instant (180 degrees). |
| `/amavasya-kab-hai` | Amavasya interval and new-moon moment | Same computation; interval end shown as the new-moon instant. |
| `/tithi-kshaya-vriddhi` | Which tithis touch no sunrise or two sunrises | 12-month list for New Delhi (17 kshaya and 11 vriddhi at generation time) and shortest and longest tithi in the window (20 h 15 min and 26 h 43 min). |
| `/panchang-kaise-padhen` | How to read a panchang | Five limbs, 27 nakshatra and 27 yoga names, 11 karanas with the 60-slot sequence. Name lists checked against Wikipedia (Hindu calendar, Nityayoga). |
| `/aarti-sangrah` | Aarti text | Four aartis (Om Jai Jagdish Hare, Jai Ganesh Deva, Hanuman, Kunj Bihari), compared with a published devotional source on 12 Dec 2026. Authorship is stated only for Jagdish Hare; for the others the page says the name in the text is not used to confirm an author. |
| `/ekadashi-vrat-katha` | Utpanna Ekadashi story | Summary in our own words, labelled as a summary, checked against Drik Panchang's published text (Krishna to Arjuna, Mura, Chandravati, Hemavati cave, Ekadashi devi). |

Each has its own Hindi title (62 to 76 characters) and description (116 to 152 characters), canonical, `og:url`, Open Graph, Twitter text, `Article` + `BreadcrumbList` + `FAQPage` JSON-LD (FAQ built from the same array as the visible `<details>`, verified to match in rendered HTML), and `hi_IN` locale. Date pages regenerate every 6 hours (`revalidate = 21600`).

### Shared code

- `app/lib/tithi-schedule.ts` (new): interval search, sunrise-label logic, kshaya/vriddhi scan, tithi-length stats, Hindi/IST formatting. Same astronomy-engine basis as `/panchang`.
- `app/components/TithiScheduleTable.tsx` (new): table with caption, keyboard-focusable scroll region, row notes and summary counts.
- `app/components/LunarGuide.tsx`: generalised (custom note, related links, source-check date, optional `Article` JSON-LD). Existing four guides keep their behaviour; their related-links block now also lists the new pages.
- `app/components/SiteChrome.tsx`: `NAV` gained four entries (ekadashi/purnima/amavasya kab hai, aarti sangrah), so footer, "आगे पढ़ें" cards and the site-nav ItemList link to them; `articleLd` accepts a `published` date.
- `app/globals.css`: wide-table and caption styles.

### Internal links added

`/ekadashi`, `/purnima`, `/amavasya`, `/tithi`, `/panchang`, `/hindu-calendar`, `/parv`, `/chalisa` (to the Hanuman aarti anchor), the homepage explore grid (two cards), and the footer via `NAV`. New pages link to each other and to `/panchang` and `/hindu-calendar`.

### Technical

- `next.config.js`: permanent (308) redirects `/index` and `/index.html` to `/`. `/index` is not a route (the earlier canonical bug came from the layout's relative canonical), so this only protects old links.
- `public/llms.txt`: new pages and the corrected engine description added.
- `docs/seo-growth.md`: addendum recording that four new pages publish computed tithi intervals and what remains prohibited.
- Not changed: robots (still disallows `/api/` and `/metrics`, checked in the served `robots.txt`; `/metrics` also carries `noindex, nofollow`; `/api/metrics` returns 401 unauthenticated).

## Verification run

- `npx tsc --noEmit`: clean.
- `npm run build`: compiled, 31 static pages generated, no errors or warnings. New routes are 208 B with 106 kB first-load JS, the same as the existing guide pages; the three date pages and the kshaya page show `Revalidate 6h`.
- Served with `next start` and checked: all 25 sitemap URLs return 200 and each has exactly one canonical equal to its own URL (homepage canonical is `https://sanatanparivar.in`); 35 distinct internal links, none non-200; one `h1` per page; FAQ JSON-LD matches visible answers on all new pages; `/index` and `/index.html` return 308 to `/`.
- Sitemap: 25 URLs (18 plus 7).

### Accuracy check against Drik Panchang (New Delhi, 2027)

Compared the engine's interval start and end times with Drik Panchang's public Ekadashi list (read for January to June 2027) and spot-checked its Purnima and Amavasya lists (January, April, June, July 2027 and others). Two search-result snippets from another site (prokerala, Amavasya of 5 to 6 May and 3 to 4 July 2027) matched ours to within 0 to 1 minute.

- Every compared Drik start and end time differed by 1 to 2 minutes, always later in our engine (example: Drik 14:24 to 16:08 on 2 to 3 Jan 2027 for Krishna Ekadashi; ours 14:25 to 16:09). The Purnima and Amavasya checks were done by eye on a text extraction without a script, so treat them as spot checks.
- No offset was applied. The pages say this is a sample comparison, not an error bound.
- The existing 4 Oct 2026 fixture from `seo-growth.md` still reproduces (Krishna Navami, ends 5 Oct 03:54 IST).
- Where our "sunrise day" and Drik's vrat day differ, the pages say so rather than hiding it: Shukla Ekadashi of January 2027 is 18 Jan 10:28 IST to 19 Jan 07:50 IST in our engine and a sunrise falls only on 19 Jan, while Drik lists 18 Jan (Smarta) and 19 Jan (Vaishnava). This is documented as the reason a sunrise label is not a vrat day.

### Core Web Vitals and mobile review (code and build level; no browser or Lighthouse run)

- New pages are text-only: no images, so no image LCP or CLS risk. LCP will be the H1 or lead paragraph.
- Fonts: `next/font` self-hosts Tiro Devanagari Hindi and Inter with `display: swap` and automatic fallback metrics. Three font files are preloaded on every page (about 130 kB). Only a Latin Inter subset and one Devanagari face are preloaded; Inter 300 is loaded but unused. I did not change fonts because the risk is low and a change would affect every page; a later experiment could drop the Inter 300 weight.
- Tables sit inside a horizontally scrolling region with `tabindex="0"`, `role="region"` and a label, so they scroll by keyboard and do not overflow the 760 px column on phones. Not verified on a physical device.
- Service worker is network-first for HTML, so regenerated date lists are not served stale.
- hreflang not added: single language; each page keeps `hi-IN` and `x-default` alternates pointing to itself.

## What needs the owner

1. **Qualified reviewer sign-off before promotion.** `seo-growth.md` rule 5 requires a tradition-specific reviewer when dates or ritual times are proposed. The new pages avoid festival dates, vrat days, parana, muhurta and month names, but they do publish minute-level tithi times and a "sunrise day". Someone with panchang expertise should read the four date pages, and the Hindi wording throughout, before the sitemap goes to Google. This is the main open risk.
2. **Search Console.** Create the Domain property for `sanatanparivar.in` (DNS TXT at the registrar), or set `GOOGLE_SITE_VERIFICATION` in production for a URL-prefix property; submit `/sitemap.xml`; inspect the 7 new URLs plus `/` (confirm Google picks `https://sanatanparivar.in/` as canonical). Nothing was verified from here.
3. **Bing Webmaster Tools.** Import from Search Console or verify by DNS; confirm the sitemap is processed. No Bing meta setting exists in the app.
4. **DNS and hosting.** Confirm `sanatanparivar.in` serves the production deployment and that `www` redirects to the apex (not checked; no deployment or DNS access used). Confirm Vercel redirect behaviour for `/index` after deploy.
5. **Deploy and re-check.** After deployment, fetch the 7 URLs and `/sitemap.xml`, and check `/robots.txt` still disallows `/api/` and `/metrics`.
6. **Baseline.** No analytics or Search Console export was available, so no baseline exists. Export the last completed 28 days before or at release (see `seo-growth.md`), then compare at 28 and 56 days.
7. **Content owner decisions.** Whether to keep `/ekadashi-vrat-katha` as a summary (it will not outrank full-text pages) and whether more aartis should be added only after the same kind of text comparison. Do not add aartis from memory.
8. **Merge test.** If Google treats `/purnima-kab-hai` and `/amavasya-kab-hai` as near-duplicates after 28 days, merge them rather than adding variants.

## Known limits

- No keyword volumes, rankings or traffic numbers are claimed anywhere. The plan's "winnable" ratings are qualitative.
- Approximate astronomy only: no nakshatra, yoga, karana, month name, adhika masa, ritual date or parana is computed or shown.
- Sunrise is computed for one point per city at sea level; temples and hill locations can differ by minutes, and a tithi that ends near sunrise can fall on either side.
- Both generated dates and tables are rebuilt every 6 hours by ISR; a deploy that does not support ISR would freeze them at build time.
- Untracked files `index.html` and `brag-output-2026-10-28-0045/` in the repo root pre-date this work and were not committed.

## Commits

See `git log seo-india-12dec-2`; all commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
