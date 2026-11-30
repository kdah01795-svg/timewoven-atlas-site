# Time Maps — globe, navigation, era and localization engineering

## Delivered
- Native **MapLibre GL JS 6.16 globe projection** in both existing map instances. The sphere renders the same historical PMTiles, vectors, coastlines, cities, events and routes; no image, second rendering engine, coordinate transformation or replacement historical geometry was introduced. MapLibre handles its gradual high-zoom Mercator transition internally.
- Responsive initial world framing, local bearing-following compass with north reset, and a vertical native zoom slider. Up increases zoom; mouse, native touch and keyboard controls are retained. Camera changes are scheduled once per animation frame, independently of atlas React state. Reduced-motion users get an immediate north reset.
- Selectable Ancient, Classical Antiquity, Medieval, Early Modern and Modern navigation ranges, plus All eras. Selection clamps the year into the chosen range, changes the year-slider limits, and stops playback at that range's end. Search can restore the full range to reach a historical date outside the selected era.
- Retained existing cutoff years: −3400, −800, 500, 1500, 1800, 2024. Each boundary belongs to the later era: ancient ends −801, classical ends 499, medieval ends 1499, early modern ends 1799. These are conventional navigation groupings, not globally authoritative historical period boundaries. Source validity dates still determine territory eligibility; selecting an era does **not** union centuries of borders. There is no year zero.
- Slightly transparent, unblurred timeline, horizontal era navigation on narrow screens, readable end ticks, localized controls and Arabic-Indic numbers. Historical event ticks remain indicators; events are selectable through the map/search.
- Shared EN/AR interface dictionary and root language state: headers, timeline, search controls, event panels, layers, tooltips, map failures/retry, attribution controls, error and not-found pages. Original source/provider names and license identifiers stay unchanged.
- Dynamic basemap geographic label switching and historical label switching. Modern geography labels remain in separate base layers; country names appear at closer zoom and modern city names at local zoom, rather than presenting them as historical political data. Historical labels are not uppercased. Border widths scale with zoom; the existing palette is preserved through semantic tokens.

## Actual label data and Arabic rendering
The Liberty style initially used mixed `name:latin`/`name:nonlatin` strings and `name_en` fallback; the prior atlas hid all base symbols. Inspection of actual OpenFreeMap `place` tile features confirmed `name:ar`, `name:en`, `name_en`, `name:latin`, `name` and many other language fields (e.g. Shanghai, Beijing, Istanbul and Tokyo had Arabic fields).

Arabic now uses nonempty `name:ar`, then `name_ar`, then original `name`, followed by available Latin/English fallback. English prefers nonempty English fields, Latin and then original name. MapLibre 6.16 contains native Arabic shaping and bidirectional layout; its RTL plugin API is deprecated, so no external shaping plugin was added. Arabic map words and interface glyphs were visually inspected in Chromium screenshots.

**Translation limitation:** the integrated historical catalog is primarily original source names, not a complete Arabic gazetteer. Existing verified Arabic names are used in panels, search and tile labels; untranslated historical entities intentionally retain their original names. Modern basemap translation coverage varies by feature. No machine-generated historical names or invented translations were added. Thus interface localization is comprehensive, but Arabic historical-name coverage is not universal. Static source reports/downloads remain original-language documents.

## Architecture and performance
The prior PMTiles architecture, full historical coverage, inclusive date filters, offline multiscale geometry, bounded shared compressed-range cache and two-period-source limit are unchanged. Neither globe interaction nor locale switching reconstructs historical geometry. Both maps share the style fetch and PMTiles delivery/cache infrastructure. Compass/zoom events do not lift navigation into React state.

A concrete redundant-update issue was corrected: the earlier combined time/language condition reissued historical date filters when only language changed. Locale changes now update text fields only, including cached historical label layers, and leave geometry/date filters alone. This can still require MapLibre symbol-layout work and translated glyph downloads; it is not cost-free.

### Measured observations (headless Chromium, SwiftShader software graphics)
| Check | Before | After |
|---|---:|---:|
| Historical date-filter writes during camera movement | 0 | 0 |
| Historical GeoJSON/source reconstruction during camera movement | Already tiled | 0 auxiliary GeoJSON writes; historical vectors stay tiled |
| Locale-switch historical filter writes | Previously reissued by code path | 0 observed |
| Locale-switch historical archive/metadata requests | Not separately measured | 0 in the verified settled switch |
| 2-second camera animation, sampled frames | 16 | 5 in isolated final globe run |
| Sampled frame interval median / p95 | 150 / 200 ms | 517 / 667 ms |
| JS heap snapshot | About 78 MB | About 105 MB in final instrumented run |

These **do not demonstrate a speed improvement or smooth globe rendering**. Globe subdivision/projection and the newly enabled geographic symbols add rendering work, and the software-rendered sandbox showed worse frame cadence. Intermediate runs varied materially; measurements are single-run diagnostic observations, not a controlled hardware benchmark. The before/after cameras also start at different zooms due to the new world framing. Heap figures exclude GPU memory, worker memory and native tile resources, and are not evidence of a leak.

A synthetic 100-input scrub reached its final selected year (−328) in roughly 685 ms including two animation frames in the same software renderer. Seven historical resource requests occurred in the following second, so this run does not prove zero timeline network traffic; preceding camera tile work was also still settling. It was not a visible-map-idle latency measurement. No real-device smoothness claim is made. Hardware-accelerated mobile/desktop profiling remains a release acceptance gap.

## Verification and fixes
- **59 Vitest tests passed** across routing, device profiles, geographic source integrity, coverage, temporal tiles, cache ownership, frame scheduling and new era/name-fallback tests.
- **6 Python importer tests passed** after installing the existing pinned Shapely test dependency in the sandbox; no app dependency added.
- Preview build/typecheck reported **build OK** after the final application edits.
- Live Chromium checks: actual native globe projection; mouse drag; compass needle at a 63° bearing and reset to 0°; slider pointer top/bottom and keyboard zoom; medieval range 500–1499; individual years; playback stopping at classical 499; search leaving an era and opening the Baghdad event at 762; translated event details; closing panels; territory layer toggles; both comparison canvases; language switching with zero historical filter writes/downloads in the settled test.
- Observed dated historical polygons at 117, 1239, 1700 and 2024; camera views crossing ±175° longitude and high-latitude Arctic areas, plus a southern polar view with no eligible historical territory. No new hemisphere-spanning or horizon-clipping artifact was apparent in the inspected screenshots. This is **not** an exhaustive topology audit of all entities or proof of polar coverage.
- High-zoom camera tested at 12.5. Native engine automatic transition is enabled; no application projection/source replacement is used. Every transition frame on every GPU was not inspected.
- English and Arabic layouts inspected at 320×640, 390×844, 844×390, 768×1024 and 1024×768, including resizing and landscape comparison. No document horizontal overflow. Found and fixed landscape compass/timeline overlap, RTL compass/power-panel overlap, wrapped date ticks and an event-close button intercepted by event text.
- No page runtime errors in the completed interaction runs. One full-suite run under concurrent browser load timed out in the existing all-source import test; the isolated full suite passed without changing that test or its timeout.

## Remaining limits and public testing
- **No physical iPhone, Android, iPad or hardware-GPU testing. Only Chromium was exercised; Safari, Firefox and Edge remain unverified.** Browser resize is simulation, not actual orientation/device testing. Touch targets/native slider semantics are implemented, but physical multitouch is unverified.
- Native globe's source tile coordinate system stops near ±85.05° latitude. Existing historical MVT has that same Mercator constraint. The engine displays globe poles, but there is no newly invented territorial data beyond the source coverage. Original geometry is preserved for integrity/reproduction.
- Complete historical Arabic names require a separately reviewed multilingual source catalog; unverified names remain original.
- Visual border topology and antimeridian behavior across every historical record still require a broader audit.
- Smoothness on actual mobile GPUs and sustained comparison-map memory must be measured before calling performance acceptance complete. The application is suitable for **broader public testing**, not certified universally compatible or universally smooth.
- No new paid API, database, server or recurring service was introduced. Existing static PMTiles byte-range hosting, OpenFreeMap vector/glyph delivery and normal bandwidth requirements remain.

## References
- https://github.com/maplibre/maplibre-gl-js/blob/main/developer-guides/globe.md
- https://maplibre.org/maplibre-gl-js/docs/
- https://tiles.openfreemap.org/styles/liberty
- Installed MapLibre 6.16 type declarations and native Arabic shaping/bidi implementations were checked against the application’s actual dependency.