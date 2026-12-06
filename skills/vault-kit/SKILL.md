---
name: vault-kit
description: "Chinese: 用 llm-wiki-vault 工具包维护自增长 Markdown/Obsidian 知识库时用：先跑只读报告，再生成索引，最后分拣聊天收件箱；生成文件不改，改源头。English: Use when maintaining a self-growing Markdown/Obsidian vault with llm-wiki-vault — run read-only reports first, then generate indexes, then triage the chat inbox; never edit generated files, fix the source."
---

# vault-kit

Bilingual skill for the [llm-wiki-vault](https://github.com/KenLuo888/llm-wiki-vault) toolkit.

## English

**When to use** — the user asks to organize a vault, compile sources, find orphan pages or uncompiled raw notes, or sort captured chat messages into drawers.

**Workflow**

1. Confirm the vault root and `vault.config.json` (`VAULT_CONFIG` may point elsewhere).
2. Run read-only reports first: `node bin/vault.mjs orphans` and `node bin/vault.mjs queue`.
3. Generate artifacts only after the reports look sane: `index`, `themes`, `hubs` (hubs rewrites README files), `triage`.
4. Report every path touched and every unverified claim.
5. If classification is wrong, change the config rules and re-run; never hand-edit generated output.

**Commands**

```bash
node bin/vault.mjs index      # _index.md per configured folder
node bin/vault.mjs orphans    # pages with no inbound wikilinks
node bin/vault.mjs queue      # raw sources not yet compiled
node bin/vault.mjs themes     # wiki theme hubs + backlink blocks
node bin/vault.mjs hubs       # README indexes for large folders
node bin/vault.mjs triage     # JSONL -> inbox drawers
node bin/vault.mjs all        # index + orphans + queue + themes + triage
node scripts/inbox-triage.mjs --selftest
node scripts/inbox-triage.mjs --audit
```

**Guardrails**

- A script never promotes `draft` to `current`; only the human decides.
- Generated files (`_index.md`, `theme-*.md`, inbox pages) are disposable. Fix the source.
- Orphan detection counts links from `Home.md`, `README.md` and `_index.md`.
- A wrong label must never lose the original: capture first, classify second.
- Answer with a path, or say not found. Do not answer from memory.

## 中文

**何时使用** — 用户要求整理知识库、编译资料、找孤儿页或未编译的 raw，或把聊天消息分拣成抽屉时。

**流程**

1. 先确认库根目录和 `vault.config.json`（可用 `VAULT_CONFIG` 指向别处）。
2. 先跑只读报告：`node bin/vault.mjs orphans`、`node bin/vault.mjs queue`。
3. 报告正常后再生成：`index`、`themes`、`hubs`（会重写 README）、`triage`。
4. 报告每个改动路径和每条未核实结论。
5. 分类错了改配置规则再重跑，**不手改生成文件**。

**命令** — 同上方代码块，命令一致。

**红线**

- 脚本不得把 `draft` 升成 `current`，只有人能拍板。
- `_index.md`、`theme-*.md`、收件箱页都是可重建的；要改就改源头。
- 孤儿统计必须把 `Home.md`、`README.md`、`_index.md` 的入链算进去。
- 先采集再分类；分错也不能丢原文。
- 回答必须给路径；没查到就说没查到，不凭印象编。