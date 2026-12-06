# 发给朋友：llm-wiki-vault 安装说明

> 这是一个 Markdown/Obsidian 知识库工具包：自动生成索引、找孤儿页、列待编译资料，还能把微信/飞书/Telegram 等聊天分拣进收件箱。
> 仓库：https://github.com/KenLuo888/llm-wiki-vault

## 适合谁

- 已有 Obsidian 或任意 Markdown 笔记文件夹。
- 电脑能装 Node.js 18+ 和 Git。
- 想解决三个问题：资料只堆不编、页面没有入口、聊天里的结论找不到。

不适合：想要开箱即用的笔记 App、或不想碰命令行的人。

## 三步跑起来

### 1. 装环境

- Node.js 18 或更新：https://nodejs.org
- Git：https://git-scm.com

检查：

```bash
node -v
git --version
```

### 2. 下载并试跑

```bash
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
```

看到生成的收件箱页面，就说明环境没问题。

### 3. 接到自己的库

```bash
cp config.example.json vault.config.json
```

打开 `vault.config.json`，把 `vault` 改成自己的 Markdown 目录，例如：

```json
"vault": "~/Documents/MyVault"
```

然后：

```bash
node bin/vault.mjs orphans
node bin/vault.mjs queue
node bin/vault.mjs index
node bin/vault.mjs themes
```

## Windows 用户

命令换成 PowerShell：

```powershell
git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs
Copy-Item config.example.json vault.config.json
```

脚本本身是 Node，Windows 能跑；`launchd/` 只适用于 macOS，Windows 用任务计划程序或手动跑。

## 用 OpenClaw 的进阶装法

复制技能目录到工作区：

```bash
cp -R skills/vault-kit ~/.openclaw/workspace/skills/
cp -R skills/chat-inbox ~/.openclaw/workspace/skills/
```

只维护知识库就只复制 `vault-kit`；只归档聊天就只复制 `chat-inbox`。

## 接微信 / 飞书 / WorkBuddy

见 [`CHANNELS.md`](CHANNELS.md)：飞书是 OpenClaw 原生通道；WorkBuddy 或自定义应用用 `examples/jsonl-bridge.mjs` 转 JSONL。

## 常见问题

| 问题 | 处理 |
|---|---|
| `node: command not found` | 没装 Node，回第 1 步 |
| `No config` | 没复制 `config.example.json` 成 `vault.config.json` |
| 索引是空的 | `vault` 路径写错，或 `indexDirs` 里没有你的目录 |
| 中文乱码 | 终端编码改成 UTF-8 |
| 不想用命令行 | 这套工具不适合，别硬装 |

## 可直接转发的短文案

```text
分享一个 Obsidian/知识库的小工具，免费开源：

它会自动给笔记生成索引、找出没人链接的孤儿页、列出还没整理的资料；
还能把微信/飞书/Telegram 的消息分拣成待办、工作、生活、想法。

有 Node.js 的话三条命令就能试：

git clone https://github.com/KenLuo888/llm-wiki-vault.git
cd llm-wiki-vault
node scripts/demo.mjs

演示会自己建一个临时库，不碰你的笔记。
觉得有用给个 star 就行。
```