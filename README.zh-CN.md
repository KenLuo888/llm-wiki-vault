# llm-wiki-vault

> **你的 Obsidian 库应该「长」，而不是「堆」。这是一套让它自己维护的闭环。**
> 零依赖 · 纯 Markdown · Obsidian 不是必须的。

[![CI](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml/badge.svg)](https://github.com/KenLuo888/llm-wiki-vault/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](#)
[![GitHub stars](https://img.shields.io/github/stars/KenLuo888/llm-wiki-vault?style=social)](https://github.com/KenLuo888/llm-wiki-vault/stargazers)

[官网](https://kenluo888.github.io/llm-wiki-vault/) · [下载最新版](https://github.com/KenLuo888/llm-wiki-vault/releases/latest) · [English](README.md) · 中文

![vault-kit 演示：跑完整条流水线，得到索引、孤儿页报告和待编译队列](docs/demo.gif)

---

## 问题

200 篇笔记的库很好用，2000 篇的库就是个杂物抽屉。

- 资料只存不编，raw 越堆越多，wiki 不增长。
- 页面写完就成孤岛：没有入链、没有索引，找不到回来的路。
- 每次「我上次写在哪」都要靠搜索、翻记录、或者猜。

再装一个插件解决不了。解法是一组**确定性的习惯**，交给脚本执行：

> **人负责判断什么重要；脚本负责编译与索引；生成文件随时可丢弃。**

## 包含什么

| 命令 | 作用 | 产出 |
|---|---|---|
| `vault-kit index` | 给配置的目录生成索引 | 各目录 `_index.md` |
| `vault-kit orphans` | 找出没有任何入链的页面 | `00 Inbox/Maintenance/orphans-*.md` |
| `vault-kit queue` | 找出还没编译的 raw 资料 | `ingest-queue-*.md` |
| `vault-kit themes` | 给 wiki 分主题、补双链块 | `wiki/theme-*.md` |
| `vault-kit hubs` | 给大目录生成 README 索引 | 各目录 `README.md` |
| `vault-kit all` | 一次跑完 | 以上全部 |
| `vault-kit triage` | 把聊天 JSONL 分拣成收件箱 | 可选，见下文 |

零依赖，Node 18+。纯 Markdown 文件夹即可，Obsidian 不是必须的。

## 30 秒演示

**不想开终端：** 从 [Releases](https://github.com/KenLuo888/llm-wiki-vault/releases/latest) 下载源码 ZIP，解压后双击 `demo.command`（macOS）或 `demo.bat`（Windows）。macOS 第一次打开需右键 → 打开。

**命令行：**

```bash
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
```

演示会建一个**临时库**，跑完整条流水线并打印生成结果，**不碰你的笔记**。

你会看到：目录索引、孤儿页报告（`total=8 orphans=2`）、待编译队列、主题枢纽，以及一份生成文件清单。

## 快速开始

**1. 指向你的库**

```bash
cp config.example.json vault.config.json
# 改 vault / indexDirs / themes
```

**2. 先跑只读报告**

```bash
node bin/vault.mjs orphans
node bin/vault.mjs queue
```

**3. 再生成索引和枢纽**

```bash
node bin/vault.mjs index
node bin/vault.mjs themes
node bin/vault.mjs hubs
```

**4. 定时跑** —— cron 或 launchd，模板见 [`docs/SETUP.md`](docs/SETUP.md)。

## 和 Dataview 有什么不同

Dataview 是**查看时查询**：Obsidian 开着才算。

这套工具产出**落盘的资产**：稳定路径、可 git diff 的索引、周报和审计记录，Obsidian 关着也在。两者可以一起用——产出就是普通 Markdown，不锁定任何平台。

## 让它长起来的规则

- **生成文件可丢弃**：`_index.md`、`theme-*.md`、报告都是重建的；改源头，不改输出。
- **索引也算入链**：孤儿统计必须把 `Home`、`README`、`_index` 的链接算进去，否则误报。
- **判断 raw 是否已编译要四重核对**：显式标记、显式双链、文件名长词命中、人工豁免。只比文件名会造出假 backlog。
- **被取代的页面保留**：标 `status: superseded` 并链到新页，不删除历史。
- **检索顺序固定**：Home -> README/`_index` -> 枢纽页 -> 正文 -> grep；答不出就给路径或说没查到。

## 质量门

```bash
node scripts/inbox-triage.mjs --selftest   # 分类 + 渲染，不碰真实库
node scripts/inbox-triage.mjs --audit      # rawRows = ignored + filed + unparsed
```

健康线：活跃目录 frontmatter 100%、孤儿 0（或 <2%）、raw 待编译 0（或 <5）、断链 0、YAML 无效 0、主题 5-10 个。

## 可选：聊天单入口收件箱

同一套工具还能把任意聊天通道的消息先落成只增 JSONL（**在模型看到之前**），再分拣成待办 / 工作 / 生活 / 想法，每条都有回执路径。

```bash
clawhub install chat-inbox
```

这是可选项，和知识库维护互不依赖。契约与前缀见 [`docs/INBOX.md`](docs/INBOX.md)，通道对照见 [`docs/CHANNELS.md`](docs/CHANNELS.md)。

## 当作 Agent Skill 用

仓里带两个双语 skill：

- [`skills/vault-kit/SKILL.md`](skills/vault-kit/SKILL.md) —— 索引、孤儿页、待编译队列、主题、枢纽。
- [`skills/chat-inbox/SKILL.md`](skills/chat-inbox/SKILL.md) —— 任意聊天通道的采集与分拣。

刻意分开：维护和收件箱的触发条件不同，每次都加载两份只会浪费上下文。

```bash
clawhub install vault-kit
```

## 仓库结构

```
bin/vault.mjs            CLI 入口
scripts/lib.mjs          配置、遍历、frontmatter、工具
scripts/index-dirs.mjs   目录索引
scripts/orphans.mjs      孤儿页报告
scripts/ingest-queue.mjs 待编译队列
scripts/wiki-themes.mjs  主题枢纽 + 回链块
scripts/hub-index.mjs    大目录 README 索引
scripts/inbox-triage.mjs JSONL -> 收件箱抽屉
scripts/demo.mjs         临时库端到端演示
plugin/chat-inbox/       可选 OpenClaw 采集插件（任意通道）
examples/jsonl-bridge.mjs  HTTP -> JSONL 桥
launchd/                 macOS 定时模板
docs/                    方法、收件箱契约、安装
```

## 边界

- 不是笔记应用，不是托管服务。
- 不是向量库 / RAG 流水线。
- 不是替人判断真假的自动 Agent；模型代笔，人拍板。

## 参与

欢迎 issue 和 PR。保持零依赖、产出纯 Markdown；提 PR 前先跑 `node scripts/demo.mjs`。

## 许可

MIT，见 [LICENSE](LICENSE)。

---

如果它帮你省了时间，点个 star 能让更多人看到。
