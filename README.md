# llm-wiki-vault

> **Your Obsidian vault should grow. This is the maintenance loop that makes it happen.**
> Zero dependencies. Plain Markdown. Obsidian optional.

[![CI](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml/badge.svg)](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](#)
[![GitHub stars](https://img.shields.io/github/stars/KenLuo888/llm-wiki-vault?style=social)](https://github.com/KenLuo888/llm-wiki-vault/stargazers)

[Website](https://kenluo888.github.io/llm-wiki-vault/) · [Releases](https://github.com/KenLuo888/llm-wiki-vault/releases/latest) · English · [中文](README.zh-CN.md)

![vault-kit demo: run the pipeline, get indexes, orphan reports and an ingest queue](docs/demo.gif)

---

## The problem

A vault with 200 notes is fun. A vault with 2,000 notes is a junk drawer.

- Sources pile up in folders, but nothing is ever **compiled** into reusable knowledge.
- Pages are written once, then orphaned: no inbound links, no index, no way back.
- Every "where did I write that?" becomes a search, a scroll, or a guess.

Buying another plugin does not fix this. The fix is a small set of **deterministic habits** run by scripts:

> **Humans decide what matters. Scripts compile and index. Generated files are disposable.**

## What you get

| Command | What it does | Output |
|---|---|---|
| `vault-kit index` | Index configured folders | `_index.md` per folder |
| `vault-kit orphans` | Find pages with no inbound links | `00 Inbox/Maintenance/orphans-YYYY-MM-DD.md` |
| `vault-kit queue` | Find raw sources not yet compiled | `ingest-queue-YYYY-MM-DD.md` |
| `vault-kit themes` | Cluster wiki pages, add backlink blocks | `wiki/theme-*.md`, `wiki/README.md` |
| `vault-kit hubs` | Build README indexes for large folders | `README.md` per hub |
| `vault-kit all` | index + orphans + queue + themes | everything above |
| `vault-kit triage` | Sort captured chat JSONL into drawers | optional, see below |

No dependencies. Node 18+. Works on a plain Markdown folder; Obsidian is optional.

## 30-second demo

**No terminal:** download the ZIP from [Releases](https://github.com/KenLuo888/llm-wiki-vault/releases/latest), unzip it, then double-click `demo.command` (macOS) or `demo.bat` (Windows). On macOS, right-click -> Open the first time.

**CLI:**

```bash
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
```

The demo builds a **throwaway vault**, runs the whole pipeline, and prints what it generated. It never touches your notes.

You should see folder indexes, an orphan report (`total=8 orphans=2`), an ingest queue, theme hubs, and a list of generated files.

## Quick start

**1. Point it at your vault**

```bash
cp config.example.json vault.config.json
# edit vault, indexDirs, themes
```

**2. Run the read-only reports first**

```bash
node bin/vault.mjs orphans
node bin/vault.mjs queue
```

**3. Generate indexes and hubs**

```bash
node bin/vault.mjs index
node bin/vault.mjs themes
node bin/vault.mjs hubs
```

**4. Schedule it** — cron or launchd, templates in [`docs/SETUP.md`](docs/SETUP.md).

## Why not just Dataview?

Dataview is a **view**: it computes while Obsidian is open.

This kit writes **durable artifacts**: stable paths, git-diffable indexes, weekly reports and an audit trail that exists even when Obsidian is closed. Use both if you like — the output is plain Markdown, no lock-in.

## Design rules that make it grow

- **Generated files are disposable.** `_index.md`, `theme-*.md` and reports are rebuilt; edit the source, not the output.
- **Indexes count as links.** Orphan detection includes links from `Home.md`, `README.md` and `_index.md`; otherwise indexed pages get misreported.
- **Compilation needs four checks.** Explicit marker, explicit wikilink, filename token overlap, manual allowlist. Filename-only comparison produces false backlogs.
- **Superseded pages are kept.** Mark `status: superseded` and link the replacement. Never delete history.
- **Retrieval is ordered:** Home -> folder README / `_index` -> hub page -> body -> grep. Answer with a path or say "not found".

## Quality gates

Run after any batch change:

```bash
node scripts/inbox-triage.mjs --selftest   # classification + renderer, no real vault touched
node scripts/inbox-triage.mjs --audit      # rawRows = ignored + filed + unparsed
```

Healthy targets: frontmatter coverage 100% in active folders, orphans 0 (or <2%), raw backlog 0 (or <5), broken links 0, invalid YAML 0, themes 5-10.

## Optional: one-entry chat inbox

The same toolkit can also capture messages from any chat channel into append-only JSONL — **before** a model sees them — then sort them into todo / work / life / ideas with a receipt path for every item.

```bash
clawhub install chat-inbox
```

It is optional and independent of the vault-maintenance loop. Contract and prefixes: [`docs/INBOX.md`](docs/INBOX.md) · channels: [`docs/CHANNELS.md`](docs/CHANNELS.md).

## Use it as agent skills

Two bilingual skills ship in this repo:

- [`skills/vault-kit/SKILL.md`](skills/vault-kit/SKILL.md) — indexes, orphan and ingest reports, themes, hubs.
- [`skills/chat-inbox/SKILL.md`](skills/chat-inbox/SKILL.md) — capture and triage from any chat channel.

They are separate on purpose: maintenance and inbox triage have different triggers, and loading both every time wastes context.

```bash
clawhub install vault-kit
```

## Repository layout

```
bin/vault.mjs            CLI entry
scripts/lib.mjs          config, walker, frontmatter, helpers
scripts/index-dirs.mjs   folder indexes
scripts/orphans.mjs      orphan report
scripts/ingest-queue.mjs raw compilation queue
scripts/wiki-themes.mjs  theme hubs + backlink blocks
scripts/hub-index.mjs    README indexes for large folders
scripts/inbox-triage.mjs JSONL -> inbox drawers
scripts/demo.mjs         throwaway end-to-end demo
plugin/chat-inbox/       optional OpenClaw capture plugin (any channel)
examples/jsonl-bridge.mjs  HTTP -> JSONL bridge
launchd/                 macOS scheduling templates
docs/                    method, inbox contract, setup
```

## Non-goals

- Not a note-taking app and not a hosted service.
- Not a vector database or a RAG pipeline.
- Not an autonomous agent that decides what is true. The model drafts; you decide.

## Contributing

Issues and PRs are welcome. Keep the toolkit dependency-free and the generated output plain Markdown. Run `node scripts/demo.mjs` before opening a PR.

## License

MIT — see [LICENSE](LICENSE).

---

If this saves you time, a star helps other people find it. · 如果它帮你省了时间，点个 star 能让更多人看到。
