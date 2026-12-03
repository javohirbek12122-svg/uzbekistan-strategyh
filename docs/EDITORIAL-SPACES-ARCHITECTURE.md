# TALQERIN — Independent Editorial Spaces

**Prepared:** 3 December 2026  
**Status:** Public interface foundation; editorial CMS not yet connected

## Core decision

TALQERIN will host three separate public spaces. They may share the website shell and visual design system, but they must not share content records, publishing workflows or public navigation destinations.

| Space | Purpose | Allowed content | Not allowed |
|---|---|---|---|
| Media | Audiovisual publication | Video, audio, podcasts, photography, infographics and motion pieces | Long-form articles, book/document catalogue entries |
| Articles | Original written publishing | Essays, analysis, explainers, reviews and opinion with byline and sources | Video galleries, audio files, file/resource catalogue |
| Library | Searchable resource catalogue | Books, official documentation, guides, reports, papers and documents with provenance and access details | Article feed or media gallery |

The existing TALQERIN LAB 50-project index remains a separate learning/practice catalogue. It is not part of the new Library.

## Public routes

- #media — TALQERIN Media
- #articles — TALQERIN Maqolalar
- #library — TALQERIN Kutubxona

Each route has its own page heading, search, filters, data registry, empty state and page-specific scope note. The public header exposes all three destinations separately.

## Separate record models

### Media item

Fields: id, title, format, summary, series, duration, thumbnail, assetUrl or embedUrl, altText, captions, sourceCredit, tags, publishedAt and status.

The initial public registry is empty. Media may only appear after the asset, source rights, captions/description and publication status have been reviewed.

### Article

Fields: id, slug, title, summary, bodyMarkdown, authorName, topic, tags, coverImage, sourceLinks, readingTime, publishedAt and status.

The initial public registry is empty. Drafts, author notes and unpublished materials must never appear in the public feed. Every published factual claim needs a traceable source; opinion and reporting must be labelled clearly.

### Library resource

Fields: id, title, publisherOrAuthor, resourceType, category, language, level, description, sourceUrl, accessType, rightsNote, addedAt and status.

The first public collection contains five official documentation/learning links. These are catalogue references to the original publishers, not copies of their books or documentation.

## Future publishing and data architecture

The first release is intentionally a public UI and curated catalogue. It does not claim to be an upload system or a complete CMS.

When the publishing workflow is authorised, use separate tables:

- media_items
- article_posts
- library_resources

Use separate asset buckets or strictly separated object prefixes for media assets, article covers and library attachments. A shared editorial dashboard may link to these areas, but each editor form, validation schema, status flow and database table remains specific to its content type.

Recommended publication states:

draft → in_review → approved → scheduled → published → archived

Only published records may be readable by anonymous visitors. Unpublished assets remain private. Public publishing must use explicit source/rights fields, accessible titles/alt text, and a named editor.

For the eventual Supabase implementation:
- Keep the current nova_contact_messages table and its policies untouched.
- Do not put editorial records into contact-message storage or the existing project-workbench tables.
- Enable RLS on each exposed table.
- Give anonymous visitors read access to published records only; no anonymous insert, update or delete.
- Assign editor/admin permissions from trusted server-managed app_metadata or a protected role table, never editable user_metadata.
- Restrict uploads and edits to authorised editors; validate file type, size, ownership and publication state.
- Review permissions and storage policies before enabling public media URLs.

## Delivery order

1. Information architecture and public UI — completed in this change.
2. Library catalogue quality — confirm categories, metadata and source/rights records.
3. Article editorial workflow — draft, source check, review, scheduled publishing and public article detail pages.
4. Media workflow — controlled upload/embedding, captions, credits, thumbnails and media detail pages.
5. Editorial administration — role-based access, preview, audit trail and publication controls.
6. Production hardening — RLS, storage policies, file validation, accessibility, backup and restore tests.

Do not build a large CMS before the owner has decided who can publish, who reviews content and how copyright/permission is checked.
