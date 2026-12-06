---
name: chat-inbox
homepage: https://github.com/KenLuo888/llm-wiki-vault
metadata: {"openclaw":{"emoji":"🗂️"}}
description: "Chinese: 把任意聊天通道（微信/Telegram/Slack/Discord/webchat 等）的入站消息采集并分拣到 Markdown 收件箱时用：JSONL 采集 → 规则分拣 → 待办/工作/生活/想法；含 audit、selftest、纠错与排障。English: Use when capturing inbound messages from any chat channel (WeChat, Telegram, Slack, Discord, webchat) and triaging them into Markdown inbox drawers — JSONL capture, rule-based triage, todo/work/life/ideas sections, with audit, selftest, correction and troubleshooting."
---

# chat-inbox

Bilingual skill for the one-entry inbox half of [llm-wiki-vault](https://github.com/KenLuo888/llm-wiki-vault). **WeChat is an example, not a requirement.**

## English

**When to use** — the user wants messages from one or more chat channels archived into drawers, a todo list, or a daily inbox page.

**Pipeline**

```
inbound message -> JSONL (append-only, fail-open) -> rules/prefixes -> Markdown drawers -> human review
```

**Channel-agnostic** — the triage script reads `<captureRoot>/<channel>/raw-YYYY-MM-DD.jsonl` for every name in `inbox.channels`. Use `telegram`, `slack`, `discord`, `webchat`, `wechat`, or anything else. With multiple channels, lines are labelled with their source.

**Commands**

```bash
node bin/vault.mjs triage
node scripts/inbox-triage.mjs --audit
node scripts/inbox-triage.mjs --selftest
node scripts/inbox-triage.mjs --dry-run
```

**Rules**

- Prefixes are deterministic: `w:` work, `l:` life, `t:` todo, `i:` idea. No prefix falls back to keyword rules.
- Every archived item gets a receipt with a path. No path means not filed.
- Generated pages are disposable; correct the rules or the raw input, never the output.
- Audit invariant: `rawRows = ignored + filed + unparsed`. Exit code 2 means malformed rows.
- Any producer can append JSONL; OpenClaw is optional.

## 中文

**何时使用** — 用户要把一个或多个聊天通道的消息归档成抽屉、待办清单或当日收件箱页时。

**流水线**

```
入站消息 -> JSONL（只增、fail-open）-> 规则/前缀 -> Markdown 抽屉 -> 人验收
```

**不限微信** — 分拣脚本按 `<captureRoot>/<channel>/raw-YYYY-MM-DD.jsonl` 读取，`inbox.channels` 里写什么就分什么。多个通道时每行标出来源。

**命令** — 同上方代码块。

**规则**

- 前缀是确定性开关：`w:` 工作、`l:` 生活、`t:` 待办、`i:` 想法；无前缀才走关键词。
- 每条归档必须带回执和路径；没有路径 = 没归档。
- 生成页可丢弃；改规则或改 raw，不手改输出。
- 对账恒等式：`rawRows = ignored + filed + unparsed`；退出码 2 表示有坏行。
- 任何工具都能追加 JSONL 接入，OpenClaw 不是必须的。