# llm-wiki-vault

> 把 Obsidian 知识库变成会自己生长的系统；把微信单入口的聊天变成一排抽屉，而不是一条滚不到头的消息流。

[English](README.md) · 中文

---

## 问题

大多数知识库不是「长」起来的，是「堆」起来的：

- 资料只存不编，raw 越堆越多，wiki 不增长。
- 页面写完就成孤岛：没有入链、没有索引，找不到回来的路。
- 真正的结论发生在聊天里，但聊天是流水：没有分册、没有路径、没法审计。

再装一个插件解决不了。解法是一组**确定性的习惯**，交给脚本执行：

> **人负责传输与验收；脚本负责编译与索引；模型只代笔，`current` 由人拍板。**

## 一句话原理

```mermaid
flowchart LR
  A[文章 / 链接 / 会议] --> B[raw/<br/>原文，只进不改]
  B --> C[wiki/<br/>编译后的知识]
  C --> D[业务夹<br/>只放结论]
  E[微信 / 任意通道] --> F[raw-YYYY-MM-DD.jsonl<br/>模型之前先落盘]
  F --> G[00 Inbox<br/>待办 / 工作 / 生活 / 想法]
  G --> D
  D --> H[Home + README + _index.md]
  H --> I[(检索：Home -> README -> 页 -> grep)]
```

三个分离：

1. **raw 与 wiki 分离**：原文不动，结论单独编译。
2. **收件箱与分册分离**：先收进来，再分出去；分错不会丢原文。
3. **过程与结论分离**：讨论留在 inbox，只有结论进业务夹。

## 包含什么

| 命令 | 作用 | 产出 |
|---|---|---|
| `vault-kit index` | 给配置的目录生成索引 | 各目录 `_index.md` |
| `vault-kit orphans` | 找出没有任何入链的页面 | `00 Inbox/Maintenance/orphans-*.md` |
| `vault-kit queue` | 找出还没编译的 raw 资料 | `ingest-queue-*.md` |
| `vault-kit themes` | 给 wiki 分主题、补双链块 | `wiki/theme-*.md` |
| `vault-kit hubs` | 给大目录生成 README 索引 | 各目录 `README.md` |
| `vault-kit triage` | 把聊天 JSONL 分拣成收件箱 | 当日页、`todo.md`、`README.md` |
| `vault-kit all` | 一次跑完 | 以上全部 |

零依赖，Node 18+。纯 Markdown 文件夹即可，Obsidian 不是必须的。

## 30 秒演示

```bash
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
```

会建一个临时库，跑完整条流水线，打印生成的文件，并展示一页分拣结果：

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

## 快速开始

0. **从 ClawHub 安装**（或 clone 本仓）

   ```bash
   clawhub install vault-kit      # 知识库维护
   clawhub install chat-inbox     # 聊天单入口收件箱
   ```

   每个 skill 自带脚本和 `config.example.json`，装完即用。

> 想把安装说明直接转给朋友：见 [`docs/SHARE.zh-CN.md`](docs/SHARE.zh-CN.md)，含三步安装、Windows 命令和一段可复制的转发文案。

```bash
cp config.example.json vault.config.json
# 改 vault / indexDirs / themes / inbox.captureRoot / inbox.volumes

node bin/vault.mjs orphans    # 先跑只读报告
node bin/vault.mjs queue
node bin/vault.mjs index      # 再生成索引
node bin/vault.mjs themes
```

定时任务见 `docs/SETUP.md`。

## 微信单入口收件箱

两段式，第一段发生在模型之前：

```
入站消息 -> JSONL（只增、fail-open）-> 规则分拣 -> Markdown 抽屉 -> 人验收 -> 业务夹
```

采集契约，一行一个 JSON：

```json
{"ts":"2026-01-05T09:12:00+08:00","channel":"demo","messageId":"m1","content":"w: client invoice is late"}
```

只有 `ts` 和 `content` 必需；重复 `messageId` 自动去重。

前缀是确定性开关：`w:` 工作、`l:` 生活、`t:` 待办、`i:` 想法；不写前缀才走关键词。中文 `工: 生: 办: 记:` 在配置里换一下即可。

**回执规则：每条归档必须带路径。没有路径 = 没归档。**

**不限微信。** 分拣脚本只认目录约定，`inbox.channels` 里写什么通道就分拣什么：`feishu`、`telegram`、`slack`、`discord`、`webchat`、`wechat` 都行。配了多个通道时，每行会标出来源。任何能追加 JSONL 的工具都能接入，OpenClaw 不是必须的。

飞书是 OpenClaw 原生通道：`openclaw channels login --channel feishu`，再把 `feishu` 写进 `inbox.channels`。WorkBuddy（腾讯 AI 办公台）不是 OpenClaw 通道：知识库侧用 `vault-kit`；消息侧若有 webhook，走 `examples/jsonl-bridge.mjs` 转 JSONL。完整对照见 [`docs/CHANNELS.md`](docs/CHANNELS.md)。

## 让它长起来的规则

- 脚本**不得**把 `draft` 升成 `current`；只有人能拍板。
- 生成文件可丢弃：`_index.md`、`theme-*.md`、收件箱页都是重建的，改源头不改输出。
- 孤儿统计必须把 `Home`、`README`、`_index` 的入链算进去，否则误报。
- 判断 raw 是否已编译要四重核对：显式标记、显式双链、文件名长词命中、人工豁免。
- 被取代的页面标 `superseded` 并链到新页，**不删除**。
- 检索顺序固定：Home -> README/`_index` -> 枢纽页 -> 正文 -> grep；答不出就给路径或说没查到。

## 质量门

```bash
node scripts/inbox-triage.mjs --selftest   # 分类 + 渲染，不碰真实库
node scripts/inbox-triage.mjs --audit      # rawRows = ignored + filed + unparsed
```

健康线：活跃目录 frontmatter 100%、孤儿 0（或 <2%）、raw 待编译 0（或 <5）、断链 0、YAML 无效 0、主题 5-10 个。

## 和 Dataview 有什么不同

Dataview 是「查看时查询」；这套工具产出「落盘的资产」：稳定路径、可 diff 的索引、周报和审计记录，Obsidian 关着也在。两者可以一起用，因为产出就是普通 Markdown。

## 可选：OpenClaw 采集插件

`plugin/chat-inbox/` 是一个很小的 OpenClaw 插件，在模型看到消息之前把**任意通道**的入站消息追加到 JSONL。

```bash
openclaw plugins install --link "$PWD/plugin/chat-inbox" --force
openclaw plugins enable chat-inbox
```

不用 OpenClaw 也行：任何能往 JSONL 追加消息的工具都兼容，分拣层只认文件契约。

## 边界

- 不是笔记应用，不是托管服务。
- 不是向量库 / RAG 流水线。
- 不是替人判断真假的自动 Agent；模型代笔，人拍板。

## 许可

MIT，见 [LICENSE](LICENSE)。