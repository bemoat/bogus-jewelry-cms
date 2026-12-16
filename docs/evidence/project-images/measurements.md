# Local image delivery measurements

Baseline 95bb5a339221e8a89aaad81c0ecfa9c0d2ab1c4b. Candidate contains the PR changes after that revision. Both builds used the installed OpenNext and Wrangler versions with remote bindings disabled. The local Workers used separate copies of the same seeded D1/R2 fixture.

## Fixture and method

Two real photographs were uploaded through Payload as original JPEGs and as WebP quality 85. The sapphire photograph is 2364 × 1848, JPEG 344715 bytes and WebP 149208 bytes. The diamond and sapphire photograph is 1024 × 685, JPEG 334236 bytes and WebP 81606 bytes. The fixture created four projects, each with one of the four covers and all four gallery images. The homepage used the sapphire JPEG for desktop and the diamond/sapphire WebP for mobile. These are public reference photographs, not BOGUS customer media.

[Sapphire ring](https://commons.wikimedia.org/wiki/File:Sapphire_ring.jpg) by Stanislav Doronenko, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Sapphire ring photograph](https://commons.wikimedia.org/wiki/File:Sapphire_ring_photo_by_Mark_Somma.jpg) by Mark Somma, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). WebP copies were converted for the test.

Chromium ran three fresh contexts per viewport, locale and route. Each context navigated cold and then warm. Viewports were 1440 × 900 and 390 × 844, scale 1, with 40 ms latency and 4 Mbps download through CDP. Mobile is viewport emulation, not a physical device. Browser Performance APIs recorded LCP, media resource transfer sizes and timing, rendered dimensions and layout-shift attribution. No staging or production resources were contacted.

## Browser results

Each pair is baseline / candidate. Values are medians of three runs. Bytes include only /api/media/file/ responses. Image CLS is a heuristic based on layout-shift sources containing images.

| Width | Locale | Route | Cache | LCP ms | Image bytes | Image CLS |
|---|---|---|---|---:|---:|---:|
| 1440 | en | projects | cold | 2304 / 2312 | 910965 / 910965 | 0 / 0 |
| 1440 | en | projects | warm | 1276 / 412 | 910965 / 0 | 0 / 0 |
| 1440 | en | projects/1 | cold | 2288 / 2284 | 910965 / 910965 | 0 / 0 |
| 1440 | en | projects/1 | warm | 1252 / 104 | 910965 / 0 | 0 / 0 |
| 1440 | en | projects/1/gallery | cold | 1048 / 1024 | 345015 / 345015 | 0 / 0 |
| 1440 | en | projects/1/gallery | warm | 140 / 144 | 910965 / 0 | 0 / 0 |
| 1440 | th | projects | cold | 2292 / 2328 | 910965 / 910965 | 0 / 0 |
| 1440 | th | projects | warm | 1268 / 396 | 910965 / 0 | 0 / 0 |
| 1440 | th | projects/1 | cold | 2288 / 2280 | 910965 / 910965 | 0 / 0 |
| 1440 | th | projects/1 | warm | 1244 / 108 | 910965 / 0 | 0 / 0 |
| 1440 | th | projects/1/gallery | cold | 1028 / 1036 | 345015 / 345015 | 0 / 0 |
| 1440 | th | projects/1/gallery | warm | 148 / 136 | 910965 / 0 | 0 / 0 |
| 390 | en | projects | cold | 3152 / 3144 | 910965 / 910965 | 0 / 0 |
| 390 | en | projects | warm | 1988 / 88 | 910965 / 0 | 0 / 0 |
| 390 | en | projects/1 | cold | 3000 / 2992 | 910965 / 910965 | 0 / 0 |
| 390 | en | projects/1 | warm | 2004 / 128 | 910965 / 0 | 0 / 0 |
| 390 | en | projects/1/gallery | cold | 1028 / 1024 | 910965 / 910965 | 0 / 0 |
| 390 | en | projects/1/gallery | warm | 136 / 124 | 910965 / 0 | 0 / 0 |
| 390 | th | projects | cold | 3144 / 3140 | 910965 / 910965 | 0 / 0 |
| 390 | th | projects | warm | 1984 / 412 | 910965 / 0 | 0 / 0 |
| 390 | th | projects/1 | cold | 2996 / 2988 | 910965 / 910965 | 0 / 0 |
| 390 | th | projects/1 | warm | 2000 / 108 | 910965 / 0 | 0 / 0 |
| 390 | th | projects/1/gallery | cold | 1024 / 1044 | 910965 / 910965 | 0 / 0 |
| 390 | th | projects/1/gallery | warm | 148 / 148 | 910965 / 0 | 0 / 0 |
| 1440 | en | home | cold | 1120 / 1192 | 910965 / 910965 | 0 / 0 |
| 1440 | en | home | warm | 100 / 116 | 910965 / 0 | 0 / 0 |
| 1440 | en | contact | cold | 980 / 984 | 0 / 0 | 0 / 0 |
| 1440 | en | contact | warm | 132 / 132 | 0 / 0 | 0 / 0 |
| 1440 | th | home | cold | 1124 / 1188 | 910965 / 910965 | 0 / 0 |
| 1440 | th | home | warm | 120 / 128 | 910965 / 0 | 0 / 0 |
| 1440 | th | contact | cold | 992 / 988 | 0 / 0 | 0 / 0 |
| 1440 | th | contact | warm | 136 / 128 | 0 / 0 | 0 / 0 |
| 390 | en | home | cold | 1120 / 1188 | 910965 / 910965 | 0 / 0 |
| 390 | en | home | warm | 104 / 80 | 910965 / 0 | 0 / 0 |
| 390 | en | contact | cold | 992 / 980 | 0 / 0 | 0 / 0 |
| 390 | en | contact | warm | 140 / 124 | 0 / 0 | 0 / 0 |
| 390 | th | home | cold | 1120 / 1176 | 910965 / 910965 | 0 / 0 |
| 390 | th | home | warm | 96 / 108 | 910965 / 0 | 0 / 0 |
| 390 | th | contact | cold | 1012 / 992 | 0 / 0 | 0 / 0 |
| 390 | th | contact | warm | 136 / 140 | 0 / 0 | 0 / 0 |

### Image LCP phases and request timing

Times in ms. A dash means the LCP element was not a CMS image. Request timing uses the first media start and last media response end. Phase medians are independent.

| Width | Locale | Route | Cache | TTFB | Load delay | Load duration | Render delay | First request | Last response |
|---|---|---|---|---:|---:|---:|---:|---:|---:|
| 1440 | en | projects | cold | 59.9 / 56.1 | 303 / 289.2 | 1869.7 / 1906.1 | 72.1 / 65.5 | 361.4 / 93.3 | 3158.4 / 3145.9 |
| 1440 | en | projects | warm | 11.9 / 11.6 | 57.1 / 47.6 | 1142.8 / 0 | 63.7 / 348.7 | 69.4 / 48.6 | 1980.2 / 57.9 |
| 1440 | en | projects/1 | cold | 56 / 55.4 | 293 / 291.7 | 1878.5 / 1877.1 | 68.7 / 63.6 | 97.1 / 92.6 | 3065.3 / 3057.5 |
| 1440 | en | projects/1 | warm | 12.2 / 11.5 | 60.6 / 37.5 | 1126.6 / 0 | 47.6 / 53.2 | 54.7 / 50.7 | 1957.6 / 56.9 |
| 1440 | en | projects/1/gallery | cold | — / — | — / — | — / — | — / — | 93.7 / 96.5 | 2003.7 / 1996.8 |
| 1440 | en | projects/1/gallery | warm | — / — | — / — | — / — | — / — | 51.8 / 47.4 | 1946.5 / 47.4 |
| 1440 | th | projects | cold | 55.5 / 55.5 | 295.9 / 302.8 | 1867.7 / 1893.7 | 67.5 / 78.8 | 350.7 / 96.9 | 3148.8 / 3148.2 |
| 1440 | th | projects | warm | 10.5 / 12.7 | 56.3 / 46.5 | 1139.4 / 0 | 51.8 / 335.8 | 64.7 / 47.7 | 1972.7 / 60.1 |
| 1440 | th | projects/1 | cold | 54.5 / 52.1 | 303 / 302.9 | 1861.1 / 1861.1 | 63 / 60.7 | 93.9 / 93.4 | 3052.7 / 3053.3 |
| 1440 | th | projects/1 | warm | 13.5 / 12.6 | 58 / 35.9 | 1124.7 / 0 | 49.3 / 59.7 | 47.8 / 48.5 | 1945.1 / 55.1 |
| 1440 | th | projects/1/gallery | cold | — / — | — / — | — / — | — / — | 92.7 / 93.6 | 1993.3 / 1990.9 |
| 1440 | th | projects/1/gallery | warm | — / — | — / — | — / — | — / — | 50.3 / 48.2 | 1941.3 / 48.2 |
| 390 | en | projects | cold | 55.1 / 55.5 | 294.5 / 294 | 2762.5 / 2757.6 | 39.2 / 37 | 350.3 / 93.6 | 3145.6 / 3140 |
| 390 | en | projects | warm | 11.1 / 11.5 | 52.6 / 48.4 | 1879.9 / 0 | 45.1 / 29.1 | 63.6 / 49.7 | 1966.9 / 59.1 |
| 390 | en | projects/1 | cold | 54.4 / 55.2 | 41.1 / 34.8 | 2845 / 2845.3 | 53.2 / 61.8 | 95.5 / 90.3 | 3058.6 / 3055.9 |
| 390 | en | projects/1 | warm | 11.4 / 12.5 | 36.8 / 35.3 | 1902.3 / 0 | 54.7 / 79.9 | 48.2 / 47.8 | 1949.4 / 54.9 |
| 390 | en | projects/1/gallery | cold | — / — | — / — | — / — | — / — | 90.8 / 92.6 | 3131.2 / 3133.4 |
| 390 | en | projects/1/gallery | warm | — / — | — / — | — / — | — / — | 48.9 / 48.1 | 1943.5 / 55.2 |
| 390 | th | projects | cold | 52.9 / 58.2 | 296.4 / 296.8 | 2752.3 / 2753.7 | 37.1 / 36.1 | 349.1 / 96.3 | 3139 / 3139.8 |
| 390 | th | projects | warm | 11.3 / 10.8 | 50.1 / 52.8 | 1876.5 / 0 | 43.6 / 351.3 | 61.1 / 50.5 | 1964 / 63.3 |
| 390 | th | projects/1 | cold | 58.4 / 52.7 | 36.8 / 38.6 | 2842.6 / 2842.3 | 59.4 / 52.3 | 93.9 / 90.6 | 3056.2 / 3052.4 |
| 390 | th | projects/1 | warm | 14.4 / 13 | 32.6 / 35.3 | 1900.4 / 0 | 56.3 / 58.3 | 47 / 48.4 | 1946 / 54 |
| 390 | th | projects/1/gallery | cold | — / — | — / — | — / — | — / — | 93.7 / 97.1 | 3130.9 / 3134.2 |
| 390 | th | projects/1/gallery | warm | — / — | — / — | — / — | — / — | 49.4 / 48.9 | 1940.8 / 57 |
| 1440 | en | home | cold | — / — | — / — | — / — | — / — | 100.9 / 98.9 | 3169 / 3171.3 |
| 1440 | en | home | warm | — / — | — / — | — / — | — / — | 57.9 / 66.8 | 1954.9 / 67.1 |
| 1440 | en | contact | cold | — / — | — / — | — / — | — / — | — / — | — / — |
| 1440 | en | contact | warm | — / — | — / — | — / — | — / — | — / — | — / — |
| 1440 | th | home | cold | — / — | — / — | — / — | — / — | 106.8 / 100.9 | 3182.4 / 3176.4 |
| 1440 | th | home | warm | — / — | — / — | — / — | — / — | 60.9 / 63.7 | 1957.2 / 64 |
| 1440 | th | contact | cold | — / — | — / — | — / — | — / — | — / — | — / — |
| 1440 | th | contact | warm | — / — | — / — | — / — | — / — | — / — | — / — |
| 390 | en | home | cold | — / — | — / — | — / — | — / — | 106.5 / 106.9 | 3166.5 / 3169.4 |
| 390 | en | home | warm | — / — | — / — | — / — | — / — | 66.4 / 64.3 | 1952.3 / 64.5 |
| 390 | en | contact | cold | — / — | — / — | — / — | — / — | — / — | — / — |
| 390 | en | contact | warm | — / — | — / — | — / — | — / — | — / — | — / — |
| 390 | th | home | cold | — / — | — / — | — / — | — / — | 101.1 / 104.2 | 3155.6 / 3167.3 |
| 390 | th | home | warm | — / — | — / — | — / — | — / — | 61.7 / 63.2 | 1943.4 / 63.5 |
| 390 | th | contact | cold | — / — | — / — | — / — | — / — | — / — | — / — |
| 390 | th | contact | warm | — / — | — / — | — / — | — / — | — / — | — / — |

### Rendered dimensions

| Width | Route | Source → displayed CSS pixels |
|---|---|---|
| 1440 | home | 2364×1848 → 1440×900; 1024×685 → 389×260; 2364×1848 → 389×304 |
| 1440 | projects | 1024×685 → 389×260; 2364×1848 → 389×304 |
| 1440 | projects/1 | 2364×1848 → 621×466; 2364×1848 → 309×466; 1024×685 → 309×231 |
| 1440 | projects/1/gallery | 2364×1848 → 1440×900; 2364×1848 → 1246×974; 2364×1848 → 614×480; 1024×685 → 614×411; 1024×685 → 1246×834 |
| 1440 | contact | No CMS image |
| 390 | home | 1024×685 → 390×844; 1024×685 → 358×239; 2364×1848 → 358×280 |
| 390 | projects | 1024×685 → 358×239; 2364×1848 → 358×280 |
| 390 | projects/1 | 2364×1848 → 356×267; 2364×1848 → 115×115; 1024×685 → 115×115 |
| 390 | projects/1/gallery | 2364×1848 → 390×844; 2364×1848 → 356×278; 1024×685 → 356×238 |
| 390 | contact | No CMS image |

## Lighthouse

Lighthouse 12.8.2, performance category, fresh Chrome sessions, default mobile and desktop presets, three runs on the English listing per revision. Scores are listed individually and medians are reported.

| Revision | Profile | Scores | Median score | Median LCP ms | Median CLS |
|---|---|---|---:|---:|---:|
| Baseline | mobile | 76, 76, 76 | 76 | 7755 | 0 |
| Baseline | desktop | 93, 93, 93 | 93 | 1748.6 | 0 |
| Candidate | mobile | 84, 82, 76 | 82 | 5043.1 | 0 |
| Candidate | desktop | 95, 95, 95 | 95 | 1565 | 0 |

## Interpretation

The cold listing and detail loads transfer all four originals, and image load duration dominates image LCP under the throttled profile. The candidate does not reduce cold bytes. A 60-second public cache policy allows repeat navigations to reuse images. The warm result is sensitive to cache state and the short TTL. The first listing cover and hero poster receive high fetch priority. Metadata dimensions reserve space before decode, with warm bronze-toned surfaces behind images.

OpenNext’s local /_next/image request for /api/media/file/sapphire.jpg returned 404. The installed adapter resolves relative optimizer URLs through ASSETS, while Payload media is a dynamic route. Without an Images binding the adapter also cannot resize images. In local Next development, requesting the sapphire JPEG through /_next/image with Accept: image/webp returned 640 × 500 WebP at 14038 bytes and 1200 × 938 WebP at 30488 bytes. Those results came from the Next optimizer, which the Worker request could not reach. The storefront intentionally retains direct media URLs. No new image binding, proxy or schema was introduced. Existing WebP uploads are delivered directly, but the CMS has no relation between a source and its alternate sizes. Responsive variants cannot be inferred safely.

The local Node production proxy separately produced HTTP 500. Calling its R2 object writeHttpMetadata with a Node Headers instance raised DevalueError, while the object bytes were readable. The same files returned HTTP 200 through the native local workerd R2 binding. This proxy limitation does not establish a production Worker failure.

## Visual verification

Desktop and mobile gallery and lightbox navigation were checked in both locales. The placeholder screenshot holds the real media requests in the browser until capture; it demonstrates the loading surface only. No substitute media route was used. Screenshot photographs carry the credits above.

The local procedure used the installed OpenNext build, a disposable Payload seed, and wrangler dev --local with separate copies of its persisted D1/R2 fixture. The benchmark used Chromium PerformanceObserver and CDP network emulation. Lighthouse used the installed 12.8.2 CLI with the performance category and default mobile or desktop preset.
