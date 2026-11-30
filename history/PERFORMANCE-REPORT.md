# Time Maps — map performance optimization

## Actual bottlenecks

- The 1700 period has 1,223 records and approximately 18.6 MB of expanded JSON. Its inline fetch/inflate/JSON.parse/Zod path measured 302 ms before changes. This work ran on the UI thread; period files contain all dated variants within a century, not just the selected year's 114 active entities.
- `moveend` called the entire synchronization pipeline. Changing viewport membership replaced both polygon and label sources, repeating geometry transfer and tile indexing even though the year had not changed.
- Boundary labels rebuilt the polygon collection a second time merely to compute centers. Every preparation also queried computed CSS styles per entity. City source keys built throwaway geometry, event source keys changed for every year even when the visible events did not, and every synchronization repeated visibility/filter writes.
- The three-period cache was useful, but resolution was cached per year and cleared globally whenever either comparison period finished loading. Neighboring periods retained duplicate records. The 80 ms per-year loading timer could be perpetually reset by fast playback.
- Timeline input immediately rerendered the atlas for every change, including multiple input events before one screen paint.

## Implemented architecture

The existing static dated data, source priority, timeline range, MapLibre renderer and OpenFreeMap base style are preserved. No backend, paid service, vector tile server, additional package or historical dataset migration was introduced.

1. A dedicated browser worker fetches, inflates, parses and validates period files using the same schema. Delivery is split into 16-record messages to avoid one large structured-clone pause. Cancellation stops obsolete requests; incomplete chunks never become an installed period. Browsers without workers use the validated inline fallback.
2. Each map retains every eligible active entity, not a viewport subset. Persistent MapLibre sources use unique immutable source-record IDs and `updateData` additions/removals. Unchanged geometry is not resent. Language changes update labels only. Zooming and panning no longer invoke historical synchronization at all.
3. Label centers are cached weakly by geometry, colors resolved once per map, city keys computed without geometry allocation, events updated only when their actual membership/selection/language changes, and visibility/filter writes skipped when unchanged. The map component is memoized against unrelated parent changes.
4. The existing worker-side geojson-vt zoom-dependent tiling and default 0.375-pixel tolerance remain unchanged. No source coordinates, polygons, islands, holes, dates or provenance were simplified or removed in this optimization. A separate vector-tile service is not justified by the measured application-side redundancy.
5. High-DPI framebuffers are capped at 2×: a tested 430×786 CSS-pixel phone at device scale 3 uses 860×1572 pixels rather than 1290×2358 (56% fewer framebuffer pixels). This changes raster density, not geographic detail, feature counts or CSS layout.

## Caching and timeline

- Three parsed periods remain the upper bound; browser HTTP caching remains in use. Identical in-flight period requests are deduplicated. Immutable IDs share existing record/geometry references across neighboring cached periods.
- Weakly owned resolution indexes binary-search actual interval change dates. Up to 32 resolved intervals per cached period are retained. Entity-state mappings reuse those resolutions while checking catalog start/end dates on every query. Evicting a period permits its associated query caches to be collected.
- Continuous year inputs are latest-value-wins at the next animation frame, not time-debounced. Functional playback increments are preserved. The displayed date and map props use that same committed year.
- Loading is keyed by period, not individual year. Shared consumer ownership prevents one comparison map cancelling another's load. Requests abandoned by every map are aborted; explicit search loads are durable. Re-entering an aborted period restarts it safely.
- On a cold period the existing loading notice remains; old-period polygons are cleared rather than shown as if they belonged to the new date. After validation, only the correct selected-year records are installed into the map.

## Measurements

Chromium at 1280×1800, headless on this sandbox; a scripted pan/zoom sequence followed by 20 year changes (1700–1719). These are diagnostic samples, not real-device FPS guarantees.

| Measurement | Before | After |
| --- | ---: | ---: |
| Historical source writes during pan/zoom | 4 full replacements | 0 |
| Source writes during 20 year changes | 29 full replacements | 5 polygon diffs + 6 small label/event replacements |
| Timeline long tasks | 94 | 42 initially; 39 on repeat |
| Timeline total long-task time | 12,049 ms | 5,890 ms initially; 10,998 ms on repeat |
| Pan/zoom total long-task time | 28,244 ms | 28,864 ms initially; 31,843 ms on repeat |

**Panning frame-time improvement was not demonstrated.** The test browser reports ANGLE Vulkan **SwiftShader software rendering**. A CPU sample was dominated by native `(program)` time (about 4 seconds) versus individual JavaScript render/placement functions in the single-digit milliseconds. Removing historical pan work is verified, but software-rasterized frame times remained poor and variable. Hardware-accelerated desktop and real-phone testing is still required before calling movement universally smooth.

A final side-by-side decoding diagnostic on the same page, with the largest period and no deliberate movement:

| Diagnostic | Inline decode | Chunked worker decode |
| --- | ---: | ---: |
| Largest 10 ms timer gap | 271.2 ms | 32.7 ms |
| Completion time including 100 ms observation tail | 593.3 ms | 990.7 ms |
| Records returned | 1,223 | 1,223 |

Worker chunking trades longer total preparation time for substantially shorter UI pauses. It is not claimed to make network transfer or total first-period readiness faster. Long-task observer delivery was inconsistent around inline parsing, so the timer gap is the reliable comparison for that diagnostic.

## Coverage and regression verification

- **35 Vitest tests passed**, including 10 new complete-coverage/incremental-geometry tests, 3 request/cache-ownership tests and 2 scheduled-timeline tests; all existing historical import, lifecycle, geography and routing tests also passed.
- **6 Python importer tests passed** after installing its already-declared Shapely dependency; the importer and geographic files were not changed.
- Existing tests enumerate all period files and confirm **13,412 Cliopatria + 1 OpenHistoricalMap + 14 Historical Basemaps = 13,427 records**, and 1,594 catalog entities.
- Real browser source contents were polled until they matched independently calculated source eligibility, not merely a loaded-page screenshot: 117/118 CE = 36 entities, 395 = 51 (Rome absent), 751 = 81 (Umayyads present), 757 = 80 (Umayyads absent), 1500 = 137, 1700/1701 = 114.
- Every eligible entity was included by renderer tests at 331 BCE and 117, 751, 1239, 1500, 1700 and 2024 CE. Geometry objects are the original source references, and incremental removal/addition reconstructs the complete next-year collection.
- Browser checks covered rapid input bursts with final-year commitment, same-period cache reuse, year transitions, drag/zoom without new historical requests, comparison, 4× playback, Ottoman/Rome search, English desktop, 430×786 Arabic RTL without horizontal overflow, and a touch-enabled 3× phone viewport. No page runtime errors occurred. Each tested period was fetched once during the measured revisit sequence.
- Preview compiler reports `build OK` after changes. The base-style loader is unchanged, still strips raster imagery, and the inspected screenshots retain the existing intended map appearance.

## Remaining limitations

- Large period downloads, worker memory during parsing, structured cloning of individual complex records and MapLibre tile-index construction still have costs. The cache is period-count bounded, not byte bounded; a physical low-memory phone was not available for heap/OOM testing.
- The worker loads a whole existing century/quarter-century file, not a server-side spatial fragment. All active territories remain available during navigation. Full polygon rendering can still be expensive on weak GPUs; a tiled static delivery migration remains a future option only if hardware profiling justifies it.
- Source reconstructions, temporal gaps, priority choices, uncertainties and licensing limitations remain exactly as documented in `INTEGRATION-REPORT.md`; optimization does not improve source accuracy or invent missing borders.
- No production concurrency, CDN configuration, database load or 2,000-user test was performed. No scalability claim is made.