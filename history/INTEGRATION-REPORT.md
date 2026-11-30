# Time Maps — Historical Data Integration

## Actually imported

| Source | Records | Files / identifiers | License |
|---|---:|---|---|
| Cliopatria / Seshat | 13,412 political + 385 relationships | cliopatria.geojson.zip, revision 5f433377139a6eeaeacbdc894b70f8805b72c8b5 | CC BY 4.0 |
| OpenHistoricalMap | 1 Mongol boundary, 1239–1259 | Relation 2854350 v68, 48,019 supporting elements | CC0 with CC BY 3.0 member way 199902269 |
| André Ourednik Historical Basemaps | 14 political features at 100 CE | geojson/world_100.geojson, revision 4b5039e50d8d2464b065bd76ad6086cd4597108d | GPL v3 |

**Total: 1,594 normalized political entities, 13,427 geographic records, 385 relationship records, 3400 BCE–2024 CE.** These are measured archive counts, not Seshat's website claim of over 1,800 entities. Geographic coverage includes Europe, Africa, Asia, the Americas and Oceania wherever the source maps political entities; it remains uneven.

All 16 former demonstration territorial overlays have been removed from the rendering path. Roman, Byzantine/Eastern Roman, Achaemenid, Abbasid, Umayyad, Ottoman, Mongol, Macedonian, Han, Akkadian, Hittite, Mughal, Aztec and Inca territories now use sourced records. Egypt uses separate dated kingdoms; Córdoba uses emirate, caliphate and taifa records. No fictional polygons fill gaps. Legacy events, city samples, routes and disputed areas remain demonstration data; source-based reconstruction is still uncertain, not surveyed precision.

## Source dates and conflicts

Source intervals are preserved even when they disagree with conventional textbook periods: Roman Empire -31..394; Eastern Roman 395..632; Byzantine 633..1474; Achaemenid -550..-327; Umayyad 656..756; Abbasid 750..1259; Macedonian -675..-292; Mongol 1206..1293; Ottoman 1305..1923. These are source-defined stages, not revised claims about familiar foundation/fall dates. Macedonian Empire is not always Alexander's personal empire; Akkadian Empire is not all Mesopotamia. Late Umayyad polygons coexist with Abbasids as supplied.

Priority: Cliopatria > OpenHistoricalMap > Historical Basemaps, using reviewed name crosswalks, not shared Wikidata IDs or polygon overlap. Alternatives remain separate; no union or annual interpolation occurs. Eight cross-source interval pairs were compared: Roman, Han, Parthian, Kushan and Himyarite at 100 CE; three Mongol intervals. Cliopatria wins all eight. Diagnostic planar intersection-over-union ranges 0.241–0.808; this is not geodesic area or historical adjudication. [Full conflict audit](conflicts.json).

OHM is genuinely imported but is an alternative where Cliopatria already covers Mongol territory, not additional missing Mongol years. Its source marks the boundary postulated and incomplete. Ourednik's unmatched reviewed political names supply exact-year snapshots only; further identity review may reveal duplicates with differently named primary entities. Other Ourednik snapshots and the vast majority of OHM features were not imported.

## Pipeline, integrity and relationships

`scripts/history/import.py` normalizes dates, entity types, names, alternative names, WGS84 geometry, confidence, source record identifiers, source references, membership and relationship components. Signed BCE, era notation and ISO date precision are supported; circa/unsupported ranges require review rather than becoming exact dates. Source hashes and policy are in [manifest.json](manifest.json).

Thirteen invalid upstream topologies were detected and preserved unchanged, without silent repair or simplification. Zero primary records failed coordinate/date validation. Valid geometry receives 0.02-degree topology-preserving overview simplification; polygon component and hole counts are checked. This is not a street-level accuracy guarantee. Modern coastlines remain modern.

385 Seshat relationship rows are preserved separately, not rendered as duplicate states or inferred as predecessor/successor facts. Existing nine demonstration transitions remain; a fully sourced causal succession graph was not added. Dated polygons show emergence, disappearance, expansion, contraction and successor stages without deriving causal history from geometric overlap. New entity names generally remain English in Arabic mode unless a translation already existed.

## Performance and limitations

Geometry is not bundled as the complete 173 MB primary file. Sixty-one gzip period files total 44.6 MB: century partitions before 1800, 25-year partitions thereafter. Default 331 BCE download is about 254 KB; 100 CE 380 KB; 1200 CE 1.18 MB. Largest period is 5.59 MB compressed at 1700 CE; parsed memory is larger.

Three parsed periods are cached and concurrent comparison requests deduplicated. An 80 ms settle delay avoids per-year scrub requests. Stable record identifiers skip redundant map geometry uploads. Viewport filtering reduces MapLibre submissions, **not download size**. Finer spatial tiles/chunks remain desirable for low-memory devices. City/event recalculations are unchanged.

There is no new backend or live OHM request while scrubbing. Static CDN delivery is possible, but published cache headers and approximately 2,000 simultaneous users have not been tested. A published deployment is needed for that capacity check.

## Verification actually performed

- **20 Vitest tests passed:** imported source counts, date bounds, priority, non-merging, exact snapshots, licensed OHM member, African/Asian/American coverage, compression responses, caching and existing geographic/route regressions.
- **Six Python tests passed:** BCE/ISO dates, uncertain dates/ranges and coordinate validation.
- Preview diagnostics: **build OK**.
- Playwright checked real 331 BCE territories, Roman 117 CE interval, 117→118 CE with zero new requests, zoom/drag, Ottoman search selecting source start 1305, both comparison maps, 4× playback, Arabic RTL and 390×844 mobile without horizontal overflow. Screenshots were inspected; no uncaught browser errors occurred.
- The browser check found double gzip decoding on the preview host; decoding was fixed and regression-tested for both automatically decoded JSON and raw gzip files.
- Not verified: every polygon visually, ancient shoreline accuracy, complete translations, full causal succession, production CDN behavior or concurrency capacity.

## Licensing and reproduction

[Attribution, original authors, license links, changes and editable sources](ATTRIBUTION.md). GPL supplementary data stays an independently licensed geographic collection; original editable GeoJSON, license and reproduction scripts are supplied. This does not relicense application code; future proprietary combinations need their own review. OHM's CC BY 3.0 member credits Arab League, Rcsprinter123 and Hohum via Wikimedia Commons; it is not mislabeled CC0.

Reproduction: install `scripts/history/requirements.txt`; decompress the supplied `sources/ohm-mongol.json.gz` into `/tmp`; run `bun scripts/history/convert-ohm.mjs` on it; obtain the pinned Cliopatria archive; run `python3 scripts/history/import.py --cliopatria /tmp/cliopatria.geojson --ohm /tmp/ohm-mongol.geojson --basemap public/history/sources/world_100.geojson`. The manifest records input hashes. Run `python3 scripts/history/test_import.py` and the four project test files under `src/test`.