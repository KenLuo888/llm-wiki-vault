# Channels

The toolkit has two independent halves. Their portability is different:

| Half | Skill | Depends on the chat platform? |
|---|---|---|
| Vault maintenance (index, orphans, queue, themes, hubs) | `vault-kit` | **No.** It only reads and writes Markdown files. |
| Inbox capture and triage | `chat-inbox` | **Only on a JSONL producer.** Any platform that can export, webhook or run a script works. |

## Native OpenClaw channels

If the user runs OpenClaw, install the capture plugin once and list the channel IDs:

```json
"inbox": { "channels": ["feishu", "slack", "discord", "telegram"], ... }
```

| Platform | Setup | Channel ID written by the plugin |
|---|---|---|
| Feishu / Lark | `openclaw channels login --channel feishu` (installs `@openclaw/feishu`) | `feishu` |
| WeCom | `openclaw channels login --channel wecom` | `wecom` |
| Slack | `openclaw channels login --channel slack` | `slack` |
| Discord | `openclaw channels login --channel discord` | `discord` |
| Telegram | `openclaw channels login --channel telegram` | `telegram` |
| WeChat | existing WeChat channel | `openclaw-weixin` (or the configured channel ID) |
| Web chat / API | built in | `webchat` / custom |

The plugin hooks `message_received` and writes under `ctx.channelId`, so the folder name is whatever the gateway reports. If unsure, send one message and run:

```bash
ls ~/.openclaw/state/inbox-capture
```

## Platforms without an OpenClaw channel

### WorkBuddy (Tencent)

WorkBuddy is Tencent's AI office workbench, not an OpenClaw channel. It cannot load the OpenClaw capture plugin directly. Two practical paths:

1. **Vault only** — use `vault-kit` on a Markdown folder. If WorkBuddy can read and write local files or synced docs, point it at the vault and let it compile notes; run `index`, `orphans`, `queue`, `themes` from a terminal or CI.
2. **Inbox bridge** — if WorkBuddy can call an HTTP webhook or run a scheduled script, post each message to `examples/jsonl-bridge.mjs`; the bridge appends JSONL and `chat-inbox` triages it like any other channel.

```bash
PORT=8787 BRIDGE_TOKEN=change-me node examples/jsonl-bridge.mjs
curl -X POST http://127.0.0.1:8787/message \
  -H "content-type: application/json" \
  -H "x-bridge-token: change-me" \
  -d '{"channel":"workbuddy","content":"w: send the weekly report"}'
```

The same bridge covers Feishu custom bots, DingTalk, n8n, Zapier, iOS Shortcuts, or any tool that can send one HTTP request.

### Other chat apps

If the platform can export messages (CSV, JSON, Markdown), convert one row per message into JSONL with at least `ts` and `content`. The rest of the pipeline does not care where the file came from.

## Which skill to use

- **Only organizing an existing Markdown vault** → `vault-kit`. Works everywhere, no chat integration.
- **Archiving chat messages** → `chat-inbox`. On OpenClaw + Feishu/Slack/Discord/Telegram/WeCom this is automatic; on WorkBuddy or a custom app, add the JSONL bridge first.
- **Full loop** → both. Capture with `chat-inbox`, compile conclusions with `vault-kit`.

## 中文速查

- 只整理知识库：`vault-kit`，任何平台都能用，只依赖 Markdown 文件。
- 要归档聊天：`chat-inbox`，只要求有 JSONL 来源。
- 飞书：OpenClaw 原生支持，`openclaw channels login --channel feishu`，通道名 `feishu`。
- WorkBuddy（腾讯 AI 办公台）：不是 OpenClaw 通道，插件装不上；用 `vault-kit` 管知识库，或让它调用 `examples/jsonl-bridge.mjs` 把消息转成 JSONL，再用 `chat-inbox` 分拣。
- 判断标准：能往 JSONL 追加一条消息，就能接 `chat-inbox`；不能，就只用 `vault-kit`。