# Launch kit

Goal: let the right people find the repository without spamming. One channel per day, answer every reply, and point people at the 30-second demo.

Repository: https://github.com/KenLuo888/llm-wiki-vault

## Positioning

**One line:** An Obsidian vault that maintains itself — folder indexes, orphan reports and an ingest queue, zero dependencies. (The one-entry chat inbox is an optional extra.)

**Problem first:** vaults accumulate but do not compile; pages become orphans; decisions disappear into chat scroll.

**Proof:** `node scripts/demo.mjs` builds a throwaway vault and shows the output in 30 seconds.

## Who to tell, in priority order

| Priority | Audience | Where | Why |
|---|---|---|---|
| 1 | Existing OpenClaw users | ClawHub, OpenClaw Discord/community, WeChat groups | They can install the skills today. |
| 2 | Obsidian / PKM users | Reddit r/ObsidianMD, Obsidian forum, 少数派, 即刻, 小红书 | They feel the orphan/index pain immediately. |
| 3 | Builders / AI tooling | Hacker News, V2EX, X, GitHub topics | They care about the deterministic pipeline and zero dependencies. |

## Day-by-day

### Day 1 — ClawHub + own network

1. Publish both skills:

   ```bash
   npm i -g clawhub
   clawhub login
   clawhub skill publish ./skills/vault-kit --version 1.0.0
   clawhub skill publish ./skills/chat-inbox --version 1.0.0
   ```

2. Post the short message to OpenClaw/WeChat groups where self-promotion is allowed.
3. Ask 5-10 friends to try the demo and star **only if they find it useful**.

### Day 2 — Reddit r/ObsidianMD

Title: `I built a dependency-free toolkit that makes my Obsidian vault maintain itself`

Body:

```text
I kept hoarding notes: raw sources piled up, pages had no inbound links, and every "what did we decide?" question meant scrolling chat.

So I wrote a small Node toolkit (no plugins, no dependencies) around three habits:

- raw vs wiki: originals stay untouched, conclusions get compiled
- inbox vs drawers: capture chat first, classify second
- generated indexes + weekly orphan/queue reports

Demo builds a throwaway vault in 30 seconds:
node scripts/demo.mjs

Repo: https://github.com/KenLuo888/llm-wiki-vault

Happy to answer questions about the orphan-detection or ingest-queue heuristics; those were the two places I got wrong first.
```

### Day 3 — Chinese communities

V2EX「分享创造」/ 即刻 / 少数派 matrix:

```text
把自己那套「知识库自己长」的方案开源了：
- raw 原文和 wiki 编译分开，待编译自动列清单
- 目录索引、孤儿页周报、主题枢纽自动生成
- 微信/飞书/Telegram 消息分拣成待办、工作、生活、想法

零依赖，Node 18+，30 秒 demo：
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault && node scripts/demo.mjs

演示建临时库，不碰你的笔记。适合已经在用 Obsidian 的人。
```

### Day 4 — Hacker News Show HN

Title: `Show HN: A self-maintaining Markdown vault (zero deps, Node)`

Body: keep it factual: what it does, what it does not do, the demo command, and the two hard problems (orphan detection must count Home/README links; ingest detection needs four checks).

### Day 5 — Obsidian forum + 小红书

Post a short before/after: a folder with no index vs the generated `_index.md` and orphan report. Screenshots beat prose.

### Day 6 — Follow-up

Answer open questions, merge one small PR, publish a short "what I learned from the first 50 users" note. Stars follow usefulness, not launch day.

## Star call-to-action

Put it once, not everywhere:

> If this saves you time, a star helps other people find it.
> 如果它帮你省了时间，点个 star 能让更多人看到。

## Tracking

- Add `?utm_source=reddit&utm_medium=post` (and similar) to links you post; GitHub traffic insights show referrers.
- Check `gh repo view --json stargazerCount` weekly, not hourly.
- Watch which sentence people quote back; use it as the new tagline.

## Rules

- Disclose that it is your project.
- One channel per day. Do not cross-post the same text everywhere in one hour.
- Answer every technical question with a concrete path or command.
- Never ask for stars without giving the demo first.
- If a community bans self-promotion, do not post; answer questions and link only when asked.