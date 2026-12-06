# Setup

## Requirements

- Node.js 18 or newer.
- A Markdown folder (Obsidian vault or any directory).
- Optional: Obsidian for viewing, OpenClaw for chat capture, cron/launchd for scheduling.

## 1. Configure

```bash
cp config.example.json vault.config.json
```

| Key | Meaning |
|---|---|
| `vault` | Absolute path or `~/...` to the Markdown root. |
| `locale` | `en` or `zh` for generated inbox headings. |
| `indexDirs` | Folders to index: `{ "dir": "10 Work", "depth": 1 }`. |
| `excludeDirs` | Never walked: `.obsidian`, `.git`, templates, inbox. |
| `rawDir` | Raw source folder, default `raw`. |
| `maintenanceDir` | Report output, default `00 Inbox/Maintenance`. |
| `hubs` | Folders that get a generated `README.md`, with `groupBy: month` or `folder`. |
| `themes` | Wiki clusters: `slug`, `title`, `desc`, `patterns` (regex). |
| `inbox` | Capture root, `channels` (one or many), output folder, prefixes, volumes, keywords. |

`vault.config.json` is gitignored by default. Keep one per machine.

## 2. Run

```bash
node bin/vault.mjs index
node bin/vault.mjs orphans
node bin/vault.mjs queue
node bin/vault.mjs themes
node bin/vault.mjs triage
# or everything except hub README generation:
node bin/vault.mjs all
```

`hubs` rewrites `README.md` in the configured folders. Run it deliberately, not inside `all`.

## 3. Schedule

### cron

```cron
5 8 * * *   cd /path/to/llm-wiki-vault && VAULT_CONFIG=/path/to/vault.config.json node bin/vault.mjs index
10 8 * * 1  cd /path/to/llm-wiki-vault && VAULT_CONFIG=/path/to/vault.config.json node bin/vault.mjs orphans
15 8 * * 1  cd /path/to/llm-wiki-vault && VAULT_CONFIG=/path/to/vault.config.json node bin/vault.mjs queue
*/5 * * * * cd /path/to/llm-wiki-vault && VAULT_CONFIG=/path/to/vault.config.json node bin/vault.mjs triage
```

### launchd (macOS)

Copy the templates and replace `__REPO__` and `__CONFIG__`:

```bash
sed -e "s#__REPO__#$PWD#g" -e "s#__CONFIG__#$PWD/vault.config.json#g" \
  launchd/com.example.vault-index.plist > ~/Library/LaunchAgents/com.example.vault-index.plist
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.example.vault-index.plist
```

Repeat for `com.example.inbox-triage.plist`. Logs go to `/tmp/llm-wiki-vault-*.log` by default.

## 4. Optional: OpenClaw capture plugin

```bash
openclaw plugins install --link "$PWD/plugin/chat-inbox" --force
openclaw plugins enable chat-inbox
openclaw plugins inspect chat-inbox --runtime --json
```

The plugin hooks `message_received` and writes under `ctx.channelId`, so it works for WeChat, Telegram, Slack, Discord, webchat and any other OpenClaw channel. Verify with a real message on the target channel:

```bash
find ~/.openclaw/state/inbox-capture -name "raw-*.jsonl" -newermt "-5 minutes"
node bin/vault.mjs triage --audit
```

A plugin that loads is not proof. A new JSONL line is proof.

## 5. Obsidian notes

- The vault is a normal folder. You can edit pages in Obsidian while scripts run.
- Generated files are plain Markdown, so wikilinks work in Obsidian.
- Do not put `_index.md` or `theme-*.md` in a manual table of contents; link the folder README instead.

## Troubleshooting

| Problem | Fix |
|---|---|
| `No config` | Copy `config.example.json` to `vault.config.json`, or set `VAULT_CONFIG`. |
| No pages found | Check `vault` path and `excludeDirs`. |
| Index missing pages | They may be `status: superseded`; that is intentional. |
| Orphans look wrong | Links from `Home.md`, `README.md` and `_index.md` count; confirm those files exist. |
| Ingest queue too large | Use the manual allowlist for ambiguous names; do not trust filename matching alone. |
| Triage writes nothing | Confirm JSONL exists and the folder name is listed in `inbox.channels`. |