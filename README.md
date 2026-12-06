# llm-wiki-vault

> Turn an Obsidian vault into a knowledge base that maintains itself — and turn a single chat entry into sorted drawers instead of a scrolling black hole.
>
> 把 Obsidian 知识库变成会自己生长的系统；把单入口聊天变成一排抽屉，而不是滚不到头的消息流。

[![CI](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml/badge.svg)](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](#)

English · [中文](README.zh-CN.md)

> If this saves you time, a star helps other people find it. · 如果它帮你省了时间，点个 star 能让更多人看到。

---

## The problem

Most vaults do not grow. They **accumulate**.

- Sources pile up in folders, but nothing is ever **compiled** into reusable knowledge.
- Pages are written, then orphaned: no inbound links, no index, no way back.
- Chat is where the real decisions happen, but it is a stream: no drawers, no paths, no audit trail.

Buying another plugin does not fix this. The fix is a small set of **deterministic habits** run by scripts:

> **Humans transport and accept. Scripts compile and index. The model drafts; the human decides what is `current`.**

## The idea in one diagram

```mermaid
flowchart LR
  A[Article / link / meeting] --> B[raw/<br/>original, immutable]
  B --> C[wiki/<br/>compiled knowledge]
  C --> D[Business folders<br/>conclusions only]
  E[Any chat channel<br/>Telegram / Slack / Discord / WeChat] --> F[raw-YYYY-MM-DD.jsonl<br/>captured before the model]
  F --> G[00 Inbox<br/>todo / work / life / ideas]
  G --> D
  D --> H[Home + README + _index.md]
  H --> I[(Retrieval:<br/>Home -> README -> page -> grep)]
```

Three separations make it work:

1. **raw vs wiki** — originals stay untouched; compiled pages carry the conclusions.
2. **inbox vs drawers** — capture first, classify second. A wrong label never loses the original.
3. **process vs conclusion** — chat and drafts stay in the inbox; only decisions reach business folders.

## What you get

| Command | What it does | Output |
|---|---|---|
| `vault-kit index` | Index configured folders | `_index.md` per folder |
| `vault-kit orphans` | Find pages with no inbound links | `00 Inbox/Maintenance/orphans-YYYY-MM-DD.md` |
| `vault-kit queue` | Find raw sources not yet compiled | `ingest-queue-YYYY-MM-DD.md` |
| `vault-kit themes` | Cluster wiki pages, add backlink blocks | `wiki/theme-*.md`, `wiki/README.md` |
| `vault-kit hubs` | Build README indexes for large folders | `README.md` per hub |
| `vault-kit triage` | Sort captured chat JSONL into drawers | daily inbox pages, `todo.md`, `README.md` |
| `vault-kit all` | index + orphans + queue + themes + triage | everything above |

No dependencies. Node 18+. Works on a plain Markdown folder; Obsidian is optional.

## 30-second demo

```bash
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
```

The demo builds a throwaway vault, runs the whole pipeline, prints the generated files and shows one finished inbox page:

```markdown
## Todo
- [ ] 09:20 tomorrow remind me to pay the bill  <!-- id:m2 -->

## Work
### [[10 Work/Work]]
- 09:12 [10 Work] client invoice is late  <!-- id:m1 -->

## Life
- 18:02 dinner with family  <!-- id:m3 -->

## Ideas
- 21:30 [20 Projects] what if we launch a CLI  <!-- id:m4 -->
```

## Quick start

0. **Install from ClawHub** (or clone this repo)

   ```bash
   clawhub install vault-kit      # vault maintenance
   clawhub install chat-inbox     # one-entry chat inbox
   ```

   Each skill is self-contained: scripts and `config.example.json` ship inside the skill folder.

1. **Copy the config and point it at your vault**

   ```bash
   cp config.example.json vault.config.json
   # edit vault, indexDirs, themes, inbox.captureRoot, inbox.volumes
   ```

2. **Run the read-only reports first**

   ```bash
   node bin/vault.mjs orphans
   node bin/vault.mjs queue
   ```

3. **Generate indexes**

   ```bash
   node bin/vault.mjs index
   node bin/vault.mjs themes
   ```

4. **Point the inbox at a JSONL capture folder** (optional, see below)

5. **Schedule it** (cron or launchd, see `docs/SETUP.md`)

## The one-entry inbox

The inbox has two stages, and the first one happens **before any model runs**:

```
inbound message -> JSONL (append-only, fail-open) -> rules -> Markdown drawers -> human review -> business folders
```

Capture contract — one JSON object per line:

```json
{"ts":"2026-01-05T09:12:00+08:00","channel":"demo","messageId":"m1","content":"w: client invoice is late"}
```

Only `ts` and `content` are required. Duplicate `messageId` values are dropped.

### Prefixes are deterministic switches

| Prefix | Goes to |
|---|---|
| `w:` | work |
| `l:` | life |
| `t:` | todo |
| `i:` | ideas |
| none | keyword rules, then unsorted |

Chinese prefixes work the same way — set `工:` `生:` `办:` `记:` in `inbox.prefixes`.

### Any channel, not just WeChat

The triage script is channel-agnostic: it reads `<captureRoot>/<channel>/raw-*.jsonl` for every channel listed in `inbox.channels`. Name them `telegram`, `slack`, `discord`, `webchat`, `wechat` — whatever your gateway reports. When more than one channel is configured, each line is labelled with its source.

Any producer that appends JSONL works; OpenClaw is optional. WeChat is the reference channel because that is where the original setup ran.

**Feishu / Lark** is a native OpenClaw channel: `openclaw channels login --channel feishu`, then add `feishu` to `inbox.channels`. **WorkBuddy** (Tencent) is not an OpenClaw channel; use `vault-kit` for the Markdown side, and feed messages through `examples/jsonl-bridge.mjs` if it can call a webhook. Full matrix: [`docs/CHANNELS.md`](docs/CHANNELS.md).

### Receipt rule

Every archived message gets a receipt with a **path**:

```
[work] filed -> 00 Inbox/Inbox/2026-01-05.md
```

**No path means not filed.** A label without a location is just a promise.

## Design rules that make it grow

- **`draft` is never promoted to `current` by a script.** Only a human decides.
- **Generated files are disposable.** `_index.md`, `theme-*.md`, inbox pages and reports are rebuilt; edit the source, not the output.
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

## Why not just Dataview?

Dataview is a view. This kit writes durable artifacts: stable paths, git-diffable indexes, weekly reports and an audit trail that exists even when Obsidian is closed. Use both if you like — the generated files are plain Markdown.

## Use it as OpenClaw skills

The toolkit ships two bilingual agent skills. Point OpenClaw at this repository (or copy the folders into your workspace `skills/`) and the agent gets the workflow, commands and guardrails:

- [`skills/vault-kit/SKILL.md`](skills/vault-kit/SKILL.md) — indexes, orphan and ingest reports, themes, hubs.
- [`skills/chat-inbox/SKILL.md`](skills/chat-inbox/SKILL.md) — capture and triage from any chat channel.

They are separate on purpose: ingestion and inbox triage have different triggers, and loading both every time wastes context.

## Optional: OpenClaw capture plugin

`plugin/chat-inbox/` is a small OpenClaw plugin that appends every inbound message — from **any** channel — to `~/.openclaw/state/inbox-capture/<channel>/raw-YYYY-MM-DD.jsonl` before the model sees it.

```bash
openclaw plugins install --link "$PWD/plugin/chat-inbox" --force
openclaw plugins enable chat-inbox
```

Any other tool that can append JSONL works too — the triage stage only cares about the file contract.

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
examples/jsonl-bridge.mjs  HTTP -> JSONL bridge for non-OpenClaw platforms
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
