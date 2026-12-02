# Time Maps historical geographic data collection

This is an independently licensed geographic data collection, not a license for Time Maps application code.

## Cliopatria / Seshat Global History Databank

Primary data: https://github.com/Seshat-Global-History-Databank/cliopatria
Revision: `5f433377139a6eeaeacbdc894b70f8805b72c8b5`, file `cliopatria.geojson.zip`.
Scientific description: https://doi.org/10.1038/s41597-025-04516-9
License: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [upstream notice](licenses/CC-BY-4.0.md).
Credit: Cliopatria, Seshat Global History Databank and its contributors.
Changes: topology-preserving overview simplification (0.02 degrees), temporal partitioning and metadata normalization. No invented geometry, annual interpolation or silent topology repairs.

## OpenHistoricalMap

Supplementary Mongol Empire relation [2854350](https://www.openhistoricalmap.org/relation/2854350), version 68, retrieved 2026-11-21.
Source: William R. Shepherd, *Historical Atlas* (1911), p. 92; OpenHistoricalMap contributors.
Most members are CC0 under OHM's default terms. Member way [199902269](https://www.openhistoricalmap.org/way/199902269) is **CC BY 3.0**, not CC0.
Credit for that member: Arab League, Rcsprinter123 and Hohum, *Khwarezmian Empire 1190–1220*, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Khwarezmian_Empire_1190_-_1220_(AD).svg); cited source Timothy May (2018), *The Mongol Empire*.
License: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
Changes: relation assembly by osmtogeojson, overview simplification and annual date normalization. Original relation and member tags/versions are preserved in [editable source JSON, gzip](sources/ohm-mongol.json.gz).
The source labels this boundary **postulated** and has a growth/decline completeness warning; it remains a sourced approximate alternative, subordinate to Cliopatria.

## André Ourednik · Historical Basemaps

Revision: `4b5039e50d8d2464b065bd76ad6086cd4597108d`, [repository](https://github.com/aourednik/historical-basemaps), `geojson/world_100.geojson`.
License: **[GNU GPL v3](licenses/GPL-3.0.txt)**, as published at the repository root. This is not CC BY, CC0 or an assumed permissive license.
Credit: André Ourednik and Historical Basemaps contributors; upstream credits include ThinkQuest Team C006628.
Fourteen reviewed political features are included as exact-year **100 CE** supplementary records. Cultural regions and unnamed features are not promoted into political states.
Changes: reviewed political-feature selection, name crosswalk, overview simplification and period partitioning.
The [complete editable original GeoJSON](sources/world_100.geojson), license and reproduction scripts (`scripts/history/import.py`, `source-policy.json`) are supplied in this project's source repository. The distributed JSON remains editable source, not a binary-only derivative. Preserve the GPL notice and corresponding editable data/reproduction scripts when redistributing this collection; no warranty is provided. Legal compatibility of future proprietary combinations requires its own review.

## Existing sources

AWMC Roman extent snapshots, Pleiades' Rome representative point and Itiner-e Roman roads retain their existing licenses and notices in the [original geographic source archive](../geography/roman-source-data.zip).

## Priority and caveats

Cliopatria > OpenHistoricalMap > Historical Basemaps > AWMC reference fallback > demonstration.
Priority applies only to reviewed identical entities with overlapping valid dates. Different names/stages are never automatically merged based on shared Wikidata identifiers or spatial overlap. Lower-priority alternatives are retained for comparison, not unioned.
Historical reconstruction is not surveyed precision. Modern coastlines are not reconstructions of ancient shorelines. Source intervals and event dates can disagree with conventional textbook dates; they are preserved rather than silently corrected.
## Pleiades historical gazetteer

Pleiades contributors, [places and names CSV exports](https://atlantides.org/downloads/pleiades/dumps/), [credits and terms](https://pleiades.stoa.org/credits), CC BY 3.0. The gazetteer contains selected representative points rounded to six decimal places, source titles, attested Arabic names, broad date extrema, source IDs and version numbers. The immutable release manifest records checksums for both source snapshots and every derived shard. Source descriptions, footprints and elevation are outside this import. Date extrema can span discontinuous attestations. The imported catalogue is concentrated in the ancient Mediterranean and neighbouring regions. Its distribution reflects the source coverage.

Rebuild from locally archived gzip CSV snapshots with `python scripts/history/import_pleiades.py places.csv.gz --names names.csv.gz`. Pin the snapshot digests in the resulting manifest when reviewing a new import. The original download links use the upstream latest aliases.

## Derived Cliopatria boundary corrections

Two French outlines (source records 5772 and 5823) use reviewed GEOS structure repairs for display. The overlay is pinned to the checksums of the source geometry after removing collapsed holes. GEOS checks found no change in bounding extent and a planar area delta below 1e-10 square degrees. The original source rings remain in the archived data.

Six negative-to-zero intervals are eligible through 1 BCE in display and retrieval metadata. Cliopatria specifies negative BCE years, positive CE years and inclusive endpoints. The source endpoint zero is retained in the archived data. The import assigns no CE year to these intervals.

## Americas and Oceania open knowledge

[Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) is available under CC0. The importer uses Wikidata entity IDs, location statements, Arabic and English labels, selected year claims and relationship identifiers. For World Heritage entries it checks the UNESCO property identifier and Cultural/Mixed classification against the [World Heritage List export](https://whc.unesco.org/en/list/xml/). The generated application contains original summaries and property links. The UNESCO export's descriptions, photos and maps are outside the distributed dataset. Inscription years are not used as historical dates. Where only a reference point was verified, the entry retains an unspecified historical period.

The join reserves identifiers of existing records, rejects competing coordinates or IDs for a UNESCO property and keeps separately identified places sharing a name. The Americas and Oceania modules load separately on demand. The generated manifest records SHA-256 digests of the source snapshots.

## Historical polity names

Arabic and English labels and aliases are drawn from [Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) under CC0 1.0, retrieved 2026-11-30. The import links the unique Wikidata identifiers in the pinned Cliopatria source to their catalogue entities, corroborates the identity against the source names, and stores the Wikidata identifier alongside each enriched name. Wikidata supplies name metadata only. Mapped intervals are derived independently from the accepted segments in the atlas release. The supplementary catalogue cites its historical and institutional references per entity and supplies no polygon geometry.

## Relief

The shaded relief is rendered from [Mapterhorn elevation tiles](https://mapterhorn.com/data-access/) using the Terrarium encoding. See [Mapterhorn attribution](https://mapterhorn.com/attribution/) for the contributing open digital elevation datasets and licenses. Relief is a visual layer under the dated political overlays.

Arabic map labels for the Mamluk Sultanate and Aq Qoyunlu follow established Arabic usage documented in the [Tadween research archive](https://www.tadween.sa/documents/researchDatabase/wkwx0w5z73.pdf#page=48). The Ramadanid label follows [Ahmad Sidqi Shuqayrat, The History of the Institution of Shaykh al-Islam in the Ottoman Era](https://ablibrary.net/book_content/b/14018/65?lang=ar). These are display labels for existing areas.

## Physical overview colors

The land overview is derived from [Natural Earth II (1:50m)](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/), available in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The shaded raster was reprojected to Web Mercator and downsampled into WebP tiles with additional regional detail and a luminance-only relief enhancement. Ocean pixels were removed using the [Natural Earth 1:50m land polygons](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/). It represents physical geography and does not assign historical control.

## Regional physical waterways

The overview lines for the Nile, Euphrates, Tigris, and Jordan come from the [Natural Earth 1:50m river centerlines](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/), available in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The atlas retains only these river features and rounds coordinates for the overview layer.

## Ottoman architecture card

[Sultan Ahmet Mosque February 2013](https://commons.wikimedia.org/wiki/File:Sultan_Ahmet_Mosque_February_2013.jpg) by Arild Vågen, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The [card thumbnail](../geography/sultan-ahmet-card.jpg) is resized and cropped and is available under the same license. The modern photograph illustrates Ottoman architecture.
