# Method

This kit is opinionated. The scripts are small; the rules are the product.

## Roles

| Role | May write | May not write |
|---|---|---|
| Human (owner) | decisions, wording, `current` | - |
| Recorder agent | raw, wiki, business records, summaries, indexes | promote `draft` to `current` |
| Code agent | code repos and code docs | the knowledge base directly; conclusions are transcribed by the recorder |

Before writing anything: **search for an existing page first**. Same fact, same page. Update and link; do not fork.

## Page schema

```yaml
---
type: decision            # decision / spec / research / note / ledger / index
status: current           # current / draft / superseded
owner: you                # the person who decides, even when an agent drafts
date: 2026-01-05          # first write
updated: 2026-01-05       # last substantive edit
tags: [topic, subtopic]
related:
  - "[[folder/hub]]"      # at least the folder hub
---
```

Rules:

- A script never promotes `draft` to `current`.
- Replaced pages: `status: superseded`, plus a line saying which page replaced them. Never delete.
- Two `current` pages that contradict each other: stop writing, report the conflict, let the human decide.
- Dates in filenames are creation dates, not expiry dates.

## Naming

- Raw: `YYYY-MM-DD-short-title.md`
- Wiki source page: `source-short-title.md`
- Wiki concept page: short noun, for example `llm-wiki.md`
- Business page: `topic-subtopic-YYYY-MM-DD.md`

## Ingest in five steps

1. **Land the raw source** — original text, source link, collection date. Do not rewrite it.
2. **Compile a wiki page** — one-sentence conclusion, 3-7 points, source, related links. Update an existing concept page instead of creating a duplicate.
3. **Attach to a business hub** — conclusions only; process stays in the inbox.
4. **Regenerate indexes** — `vault-kit index` and, if themes changed, `vault-kit themes`.
5. **Report** — files added or changed, where they were attached, what is unverified.

## Retrieval order

1. `Home.md`
2. Folder `README.md` or `_index.md`
3. Hub or decision page
4. Body text and wikilinks
5. Full-text grep as the last resort

Read the compiled layer first, then the raw layer. Answer with a path. If nothing is found, say so; never answer from vibes.

## Automation boundaries

- Code handles: capture, dedupe, candidate lists, indexes, alerts.
- Humans handle: is this a conclusion, is it `current`, which version wins.
- Agents draft: owner is still the human, status starts at `draft`.

## Anti-patterns

1. **Store, never compile** — the vault becomes a warehouse.
2. **Judge compilation by filename only** — cross-language and renamed sources produce false backlogs.
3. **Forget Home/README links in orphan detection** — indexed pages get misreported, then the cleanup makes it worse.
4. **Unquoted colons in YAML** — Obsidian drops the properties.
5. **Hand-edit generated files** — they are overwritten on the next run.
6. **Bulk backfill frontmatter across the whole vault** — high effort, many wrong labels. Start with active folders.
7. **Too many themes** — twenty themes is the same as none.
8. **Let a code agent write the knowledge base** — code conclusions leak into business wording.

## Maintenance rhythm

| Frequency | Action | Time |
|---|---|---|
| Every source | Run the five ingest steps | 5-15 min |
| Daily | Index generation | 0 |
| Weekly | Orphans, ingest queue, theme refresh | 10 min |
| Monthly | Merge duplicates, fix broken links, archive superseded | 30 min |
| Quarterly | Review themes and business hubs | 1 hour |