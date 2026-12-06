#!/usr/bin/env node
// Minimal JSONL bridge: POST /message -> append to inbox-capture JSONL.
// No dependencies. Intended for local use or behind a reverse proxy.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const TOKEN = process.env.BRIDGE_TOKEN || "";
const ROOT = process.env.INBOX_CAPTURE_ROOT || path.join(os.homedir(), ".openclaw", "state", "inbox-capture");

function day(d) {
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

function append(row) {
  const channel = String(row.channel || "bridge").replace(/[^a-zA-Z0-9._-]/g, "_");
  const ts = row.ts ? new Date(row.ts) : new Date();
  if (Number.isNaN(ts.getTime())) throw new Error("invalid ts");
  const dir = path.join(ROOT, channel);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "raw-" + day(ts) + ".jsonl");
  const line = JSON.stringify({
    ts: ts.toISOString(),
    channel,
    messageId: row.messageId || null,
    senderId: row.senderId || null,
    content: String(row.content || row.text || ""),
  });
  fs.appendFileSync(file, line + "\n", "utf8");
  return file;
}

const server = http.createServer((req, res) => {
  const send = (code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
  if (req.method === "GET" && req.url === "/health") return send(200, { ok: true, root: ROOT });
  if (req.method !== "POST" || req.url !== "/message") return send(404, { error: "not found" });
  if (TOKEN && req.headers["x-bridge-token"] !== TOKEN) return send(401, { error: "unauthorized" });
  let buf = "";
  req.on("data", (c) => { buf += c; if (buf.length > 1_000_000) req.destroy(); });
  req.on("end", () => {
    try {
      const row = JSON.parse(buf || "{}");
      if (!String(row.content || row.text || "").trim()) return send(400, { error: "content required" });
      const file = append(row);
      send(200, { ok: true, file });
    } catch (err) {
      send(400, { error: String(err && err.message || err) });
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log("[jsonl-bridge] listening on http://" + HOST + ":" + PORT + " -> " + ROOT);
  if (!TOKEN) console.log("[jsonl-bridge] BRIDGE_TOKEN is unset; use only on localhost or behind auth");
});