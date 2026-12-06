# The one-entry inbox

One chat entry, many drawers. The goal is not more windows; it is fewer choices and a stable archive.

## Two stages

```
+---------------- capture (before the model) ----------------+
| inbound message -> append JSONL (fail-open, dedupe)        |
+------------------------------------------------------------+
                              |
+---------------- triage (every N minutes) ------------------+
| rules + prefixes -> daily Markdown -> todo list -> index   |
+------------------------------------------------------------+
                              |
+---------------- human review ------------------------------+
| promote conclusions into business folders                  |
+------------------------------------------------------------+
```

Capturing first means a wrong classification can never lose the original. Classification is allowed to be imperfect; the capture layer is not.

## Capture contract

Location: `<captureRoot>/<channel>/raw-YYYY-MM-DD.jsonl`.

One JSON object per line:

```json
{"ts":"2026-01-05T09:12:00+08:00","channel":"demo","messageId":"m1","content":"w: client invoice is late"}
```

| Field | Required | Notes |
|---|---|---|
| `ts` | yes | ISO 8601; invalid rows count as `unparsed` |
| `content` | yes | empty or whitespace-only rows are skipped |
| `messageId` | no | dedupe key; otherwise a hash of `ts + senderId + content` |
| `channel` | no | informational; the folder already identifies the channel |

The capture layer must be **fail-open**: if writing fails, the message still reaches the user. Capture is a side channel, never a gate.

## Channels

Channel names are arbitrary folder names. Configure one or many:

```json
"inbox": { "channels": ["wechat", "telegram", "slack"], ... }
```

- One folder per channel: `<captureRoot>/telegram/raw-2026-01-05.jsonl`.
- Deduplication is scoped per channel, so identical message IDs across channels do not collide.
- With more than one channel, rendered lines are prefixed with `[channel]`.
- Any tool can feed the pipeline by appending JSONL. OpenClaw, a webhook, a cron job and a shell alias are all valid producers.

WeChat is the reference channel because the original workflow ran there; it has no special status in the code.

## Rules

Configured in `vault.config.json` under `inbox`:

- `prefixes` — deterministic switches. `w:` work, `l:` life, `t:` todo, `i:` idea. A prefix wins over keyword inference.
- `volumes` — keyword-based drawers. Each volume has an `id`, `label`, `hub` link and `keywords`.
- `lifeKeywords`, `todoKeywords`, `ideaKeywords` — fallback inference when there is no prefix.
- `minChars` and `ignoreExact` — noise control. Short acknowledgements (`ok`, `thanks`, `got it`) are skipped.

ASCII keywords use word boundaries (`launch` does not match `launcher`); CJK keywords use substring matching.

## Outputs

- `<outDir>/YYYY-MM-DD.md` — todo / work / life / ideas / unsorted. Work is grouped by volume hub.
- `<outDir>/todo.md` — every open todo, newest first.
- `<outDir>/README.md` — day index.

Every line carries `<!-- id:xxxxxxxx -->` for dedupe and manual reconciliation.

## Audit invariant

```
rawRows = ignored + filed + unparsed
```

`--audit` prints this as JSON. If the numbers do not add up, stop and inspect the raw JSONL before trusting the output. The script exits with code 2 when `unparsed > 0`.

## Correction loop

1. One wrong item: fix the archive directly, or re-run after fixing the source.
2. Repeated wrong items: change `triage-rules.json` equivalents in `vault.config.json`, then run `--selftest`.
3. Never hand-edit generated pages: the next run overwrites them.
4. Re-running is idempotent; the same raw input produces the same output.

## Failure modes

| Symptom | Check |
|---|---|
| No new inbox entries | Is capture writing new lines? Is the folder name in `inbox.channels`? Run triage manually. |
| Counts do not balance | Look at `unparsed`; inspect malformed JSON lines. |
| Everything lands in unsorted | Add keywords or use prefixes; do not rely on memory. |
| Pages keep losing edits | Generated files were edited by hand. Fix the source and re-run. |

## Privacy

Capture stores message text locally in plain JSONL. Keep the folder out of public repos, or encrypt the disk. The demo in this repo uses synthetic messages only.