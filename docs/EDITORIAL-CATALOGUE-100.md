# TALQERIN Editorial Catalogue — 100 × 3

**Prepared:** 3 December 2026  
**Status:** Curated public catalogue V1  
**Public routes:** \`#media\`, \`#articles\`, \`#library\`

## Inventory

| Public space | Count | Content model | What the visitor receives |
|---|---:|---|---|
| Media | 100 | Audiovisual and interactive references | 40 video collections/channels, 25 podcast/audio series, 35 visual and interactive resources |
| Articles | 100 | Original Uzbek editorial notes | Short original explanations and analysis, each attributed to TALQERIN and linked to its original source |
| Library | 100 | Learning and reference catalogue | Ten categories with ten resources each: Frontend, Backend, AI/ML, Data, 3D, Design/UX, Security, Open Source, Science, Mathematics |
| **Total** | **300** | Three separate catalogues | Separate content registries, filters, metadata and publication boundaries |

## Media

The Media catalogue intentionally links to the original publisher or platform. It includes university lecture libraries, science and engineering video channels, podcast archives, agency media collections, interactive NASA tools, educational simulations and data-visualization platforms.

The list is not a set of 100 downloaded video files. Some entries are a channel, series, source archive, search collection or interactive tool rather than one individual episode. Their descriptions state that clearly. The third-party files remain on the source provider's site; TALQERIN does not mirror them or claim ownership.

Representative source families include NASA's Image and Video Library and NASA Eyes, ESA Education, CERN's video archive, MIT OpenCourseWare, TED-Ed, Nature Podcasts, NASA's Curious Universe, PhET, GeoGebra and Our World in Data.

## Articles

The Articles section contains 100 original, short Uzbek editorial notes. They are written in TALQERIN's own words and grouped into Technology, Education, Analysis and Ideas.

Each item includes:
- an original Uzbek title and summary;
- the byline **TALQERIN / Tahliliy qayd**;
- the original publisher or source;
- a direct HTTPS link to that source;
- publication date, estimated reading time and topic tags.

These entries are not copies or translations of complete third-party articles. The source publisher is identified separately from the TALQERIN note. The external link opens the original publication or documentation, preserving the original author and rights. The notes are concise reading briefs, not a claim that TALQERIN authored the linked external source.

Factual claims must be checked against the linked source before a note is expanded into a full-length publication. A full article editor, article detail page and editorial approval workflow remain future work.

## Library

The Library is a catalogue of reference materials rather than a feed of articles or a media gallery. It contains 100 resources across ten categories, with ten entries per category.

Each record includes title, provider/publisher, category, resource type, language, level, description, source URL and an access note. The access label **Havola ochiq** means the original web page is linked; it is not a guarantee that every lesson, feature or download on the provider's site is free of charge or requires no account. Provider terms and availability may change.

## Rights, attribution and link maintenance

1. Do not upload or republish a third-party video, podcast, article, book or PDF merely because it is publicly viewable.
2. Link to the original publisher and retain source attribution. For any future embedded or hosted media, check the provider's embed terms, licence and permissions first.
3. The Articles cards contain TALQERIN summaries, not full copied source texts. Preserve the original author and publisher on every external source link.
4. A catalogue reference does not imply sponsorship, partnership, certification or endorsement by the named provider.
5. Review external links periodically. A source may move, become restricted or change terms. Replace or annotate broken links rather than silently substituting unrelated content.
6. Do not add personal or confidential information to public articles, media captions or library records.

## Technical boundaries

- Media, Articles and Library use separate data files and record schemas.
- The 50-project TALQERIN LAB exercise index remains separate from Library.
- ProofLab remains a separate research tool.
- No Supabase table, storage bucket, auth policy, contact workflow or existing user data was modified for this catalogue expansion.
- The catalogues are currently static public data. They are not a CMS, upload manager, cloud-synced library or multi-editor publishing system.
- Future CMS work must keep separate content tables, published-only anonymous reads, editor-only writes, private draft assets, audit history and storage validation.

## Quality checks

Automated tests verify:
- exactly 100 items in each catalogue;
- the 40 / 25 / 35 Media format distribution;
- the 30 / 25 / 25 / 20 Articles topic distribution;
- ten Library entries in each of ten categories;
- unique IDs, required metadata and HTTPS source links;
- desktop/mobile rendering, filters and navigation.

Automated tests validate catalogue structure and URLs' shape; they do not prove that every third-party page will remain available forever or that every provider's terms remain unchanged.
