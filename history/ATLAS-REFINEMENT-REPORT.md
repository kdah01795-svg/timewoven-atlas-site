# Time Maps — controlled atlas refinement

Verified 21 November 2026 using localhost Chromium, software-rendered graphics, and automated source-integrity tests.

## Changes

- Vertical zoom dragging now uses relative captured movement at 40% of the former range gain, without jumping to the pointer on track press. Camera updates use frame-time damping and a 2.5-zoom-level/second velocity cap. Keyboard increments remain 0.125. Native pinch and wheel rates were not changed.
- Playback offers 0.5×, 1×, 2× and 4×. Two chronological years per step replace ten-year steps. Nominal rates are 15.625, 31.25, 62.5 and 125 years/second respectively: existing rates are halved. Elapsed-time accounting avoids timer-frequency distortion, caps stalled-frame catch-up, pauses in hidden tabs, skips year zero and stops at era endpoints. Manual primary timeline input stops playback. Drag sensitivity is 25% of the previous full-range mapping; arrow keys select individual years.
- The native globe remains the same MapLibre projection and automatic high-zoom transition. A container-sized zoom floor replaces −2, preventing a tiny sphere. Minimum framing was inspected on phone, tablet, tall desktop and landscape containers. Camera center and rotation remain user-controlled.
- Historical archives, geometries, date intervals, entity coverage, provenance and licenses are unchanged. Existing PMTiles/MVT spatial tiling, zoom-dependent detail, inclusive year filters, two sources per map, bounded compressed caching and geometry-free metadata remain the architecture; no redundant migration was introduced.
- Historical sources attach at `style.load`, rather than waiting for all basemap tiles and glyphs at `load`. The style is prepared before rendering, excluding previously invisible road/building/POI/relief workloads and unnecessary font families. Existing geographic sources and coordinate data are retained.
- Temporal synchronization uses a binary-searched source change interval instead of rebuilding all selected-record IDs into strings. Unchanged entity-panel rows are memoized; English/Arabic number formatters are reused.
- Muted six-color territory tokens, stronger zoom-dependent historical strokes, reduced high-zoom fill opacity, historical label contrast/size/padding, and later water-label visibility improve hierarchy. Modern borders remain separate and subdued. Arabic names still use sourced translations with original-name fallback.

## Measurements (not hardware smoothness claims)

| Workload | Before | After | Interpretation |
| --- | --- | --- | --- |
| First historical archive request after basemap style request begins, 1280×1800 | 3,446 ms | 510–687 ms | Approximately 80–85% earlier initiation; not total page-load time |
| Formatting 10,000 English year labels, median of five loops | 230.8 ms | 9.3 ms | Approximately 96% less formatting time; isolated microbenchmark |
| Identifying the 2014 source interval 10,000 times, median of five loops | 67.4 ms (195-record ID string) | 0.3 ms (date index) | Isolated query benchmark, not end-to-end frame time |
| Ten-pixel primary year drag at 430px | Full-range mapping ~145 years | 36 years | Actual mouse drag; one-year keyboard movement also checked |
| Map movement writes to historical filters and auxiliary geometry | — | Zero additional writes | Live pan checked against instrumented source/filter calls |
| Return to retained 2014 archive after visiting 1700 | — | 19.5–31 ms to source/filter readiness | Does not include final rasterized paint |

Zoom pointer code gain is reduced 60%; camera motion is additionally velocity-limited. Live twenty-pixel phone dragging reached a 1.54-level target gradually, with zero change on pointer-down. A reconstruction of the old native track mapping showed a much larger movement (5.56 levels); native thumb grab position and usable track length affect comparisons, so this is not a standardized percentage benchmark.

The live 800ms playback check advanced 12, 24, 46 and 84 years at 0.5×/1×/2×/4×. This shows ordered, distinct rates; software rendering and input scheduling kept faster playback below its nominal rate. Deterministic paint-clock tests verify the precise nominal ratios and two-year increments.

## Verification

- 79 Vitest tests passed; 6 Python importer tests passed; latest preview build reports `build OK`.
- Actual pointer slider dragging, track press, keyboard zoom, timeline dragging, individual-year keyboard selection and all four playback speeds were exercised.
- Chromium touchscreen pinch increased zoom from 2 to 2.764 through the unchanged native gesture handler.
- Globe dragging changed geographical center; compass reset 60° bearing to zero. Zoom 12 remained functional with the native engine projection.
- Nine widths (320, 375, 390, 430, 768, 1024, 1280, 1440, 1920) × English/Arabic passed document overflow and control-container checks. Additional final minimum-globe screenshots were inspected at 320, 430, 768, 1280 and landscape 844px. Small-width date/control spacing was refined after visual inspection.
- Language switching added zero temporal filter writes. Historical layer toggling, comparison with two canvases, 1799→1800 period synchronization, and playback stopping at 499 were checked through the UI. No page exceptions were observed.
- An exhaustive metadata sweep found peak eligibility of 195 entities in 2014. The complete geometry-free query returned all 195 together. In the inspected front-facing globe viewport, 56 distinct entities / 68 clipped tile fragments rendered; hidden/backside geography is not expected to appear simultaneously. All eligible entities remain available as users explore.
- Existing source-priority/eligibility tests compare derived metadata against original records at eleven representative years; original geometry and imported coverage tests remain passing.

## Limits and remaining work

- Cold dense-period source readiness still took roughly 4.1–8.5 seconds across sandbox runs. Network, tile decompression and software-rendered tile processing remain material costs. This is not an instant-loading claim; the verified improvement is earlier parallel initiation and fast retained-period reuse.
- No physical iOS/Android devices, Safari/Firefox, real GPU frame rates, production CDN throughput, sustained mobile memory or 2,000-concurrent-user load test were available. Smoothness comparable to Google Maps is a usability target, not a proven equivalence.
- Minimum-globe layout in short landscape screens necessarily shares space with the preserved timeline; no controls or data were removed. Exhaustive tile topology validation and complete reviewed Arabic historical-name coverage remain outside this change.
- Metadata decoding measured only tens of milliseconds and existing geometry decoding already has worker infrastructure. Another worker or new tile architecture was not justified by the measurements and was not added.