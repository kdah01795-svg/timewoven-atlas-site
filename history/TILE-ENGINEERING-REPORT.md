# Temporal PMTiles engineering report

## Decision and measured causes

The prior implementation still downloaded whole period geometry and constructed geojson-vt indexes in browser workers whenever territory records changed. The worst sampled period (1700) contains 1,223 dated records, 458,065 vertices and 18.6 MB expanded JSON, although only 114 entities with approximately 20,578 vertices are active at 1700. Source calls themselves were inexpensive (4.4 ms total for five diffs), but their downstream tile-index/bucket work and rendering are not. Panning already caused zero historical source writes: it was not a React movement-listener problem.

Historical rendering is now migrated to **pre-generated MVT in PMTiles**, one archive per original century/quarter-century partition. 61 immutable archives total 33.36 MB; geometry-free UI metadata totals 1.37 MB compressed. The 1700 metadata is 90,868 bytes instead of the previous 5.59 MB geometry download. Original data and licenses are untouched.

## Pipeline and temporal integrity

`scripts/history/build_tiles.py` derives nonoverlapping winner intervals from source priority, original validity dates and catalog lifecycle dates. Alternatives, relationships, source records, uncertainty and provenance remain in metadata/original files. No annual interpolation or geometry union is used. Tile properties contain stable entity/record IDs, inclusive `from`/`to`, source, confidence, name and palette identity.

Tippecanoe 2.79 generates zooms 0–6 with 12-bit low-zoom / 14-bit maximum-zoom coordinates, shared-border detection and protected shared nodes. Feature and byte limits, density dropping and tiny-polygon reduction are disabled; point drop rate is 1. The existing source outlines are not replaced or destructively edited. High zoom overzooms z6 detail; this is not a claim of new archaeological precision. Quantization and display simplification still incur subpixel/scale-dependent error; exhaustive hole/topology error measurement was not completed.

Every archive's world tile was decoded and checked: every eligible derived record occurs in both polygon and label layers across all 61 archives, with no missing IDs. Original source record counts remain covered by existing importer tests; records losing priority are retained as alternatives rather than falsely drawn on top of winners.

## Runtime and caching

Both maps use persistent vector sources with MapLibre filters `from <= year <= to`. Within a period, changing years downloads no new geographic data; filters are only rewritten when the selected winner IDs change. This guard was necessary: an intermediate prototype updating filters each year regressed timeline work and was corrected.

Each map retains its current and last period source and up to 64 cached tiles per source. Navigation loads only relevant tiles and uses ordinary MapLibre worker decoding/bucket building, not whole-period spatial indexing. Two maps share 16 MiB of immutable byte-range response cache and a 64-entry PMTiles directory cache; at most eight archive instances are retained. Geometry-free metadata caches eight periods and 32 change intervals per period, with ownership-aware cancellation. Cities/events/routes stay in their existing small sources. Search and panels read metadata rather than geometry.

Static asset delivery was tested with a real `Range: bytes=0-126` request: HTTP 206, Content-Range, Accept-Ranges and immutable caching were returned. No dedicated tile server, database, paid API or new recurring service was introduced; archives use the existing Lovable asset storage. Production bandwidth/storage terms still apply and 2,000-user load testing was not performed.

## Before/after diagnostic measurements

Same scripted desktop sequence at 1280×1800 using this sandbox's **SwiftShader software renderer**:

| Metric | Previous GeoJSON | Final PMTiles |
| --- | ---: | ---: |
| Historical polygon/label source writes during 20 year changes | 5 polygon diffs + 5 label replacements | 0 |
| Other source writes | 1 event replacement | 1 event replacement |
| Main-frame JS heap used after sequence | 89.1 MB | 61.0 MB |
| Pan/zoom observed long-task time | 18,052 ms | 12,121 ms |
| Timeline observed long-task time | 14,043 ms | 17,092 ms |
| Worst observed pan frame | 900 ms | 850 ms |
| Worst observed timeline frame | 833 ms | 1,083 ms |

**This is an architectural transfer/memory improvement, not demonstrated universal fluidity.** Timeline frame performance did not improve in this renderer, and total backing storage rose (42.7 MB to 61.1 MB) with cached tiles/ranges. The architecture removes whole-period geometry transfer and runtime spatial indexing, but filtered MVT bucket rebuilding, label placement, native software rendering and panel compositing remain. A browser-only test disabling glass blur reduced pan blocking time from 18,052 to 12,497 ms; the saved design was not changed because a quality-preserving replacement was not verified. Physical-device GPU/FPS and memory testing remains required.

## Verification

- 61 archives decoded offline: no missing territory or label record IDs at world zoom.
- Browser loaded-tile source features match geometry-free winner metadata: 117 = 36, 395 = 51, 751 = 81, 757 = 80, 1500 = 137, 1700 = 114, 1720 = 131. Rendered-feature queries are not a coverage oracle: fully occluded/subpixel outlines can be present in loaded tiles without appearing in a screen-pixel hit query.
- Browser checks: main map, comparison slider/map, large year jumps, pan/zoom profiling, layer toggles, Ottoman search, 4× playback, Arabic RTL at 430×786, no horizontal overflow and no page errors. No `/history/periods/` raw geometry requests occurred.
- All 35 existing Vitest tests passed with a 20-second timeout for the full-dataset audit (the shared sandbox occasionally exceeds its default 5 seconds). New metadata equivalence tests compare concrete date boundaries and primary/supplementary source priority.
- Preview reports build OK after migration. Current basemap style, original historical files, cities/events, interface palette and attribution are preserved.

## Not yet verified

Physical mobile smoothness, hardware-GPU frame timing, sustained memory/OOM behavior, exhaustive tile geometric-error/topology audit, marker click regression in this migration (search/playback/layers were exercised), production concurrency and pricing under real traffic. No promise of definitive lag elimination is made; remaining render-side limitations are explicitly measurable work, not hidden by a loading overlay.