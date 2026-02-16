# Project Instructions

## CRITICAL: Язык общения — ТОЛЬКО русский

**ВСЕ ответы, объяснения, комментарии, отчёты — ТОЛЬКО на русском языке.**
Никакого английского в тексте ответов. Код и технические термины (названия переменных, функций, команд) — допускаются на английском, но всё остальное — по-русски.

## CRITICAL: Never kill all node.exe processes

**ABSOLUTE BAN.** This project runs `node server.js` on port 3000. When you need to restart it:

```powershell
# CORRECT — kill ONLY the server on port 3000:
$pid = (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Where-Object State -eq Listen).OwningProcess; if ($pid) { Stop-Process -Id $pid -Force }; Start-Sleep -Seconds 1; node server.js

# FORBIDDEN — this kills ALL node.exe including MCP servers:
# taskkill /F /IM node.exe        ← NEVER DO THIS
# Stop-Process -Name node         ← NEVER DO THIS
# kill -9 $(pgrep node)           ← NEVER DO THIS
```

MCP servers (openmemory, ddg-search, memory, context7, playwright, figma, v0, sequential-thinking) all run as node.exe. Killing all node.exe crashes every MCP server in every VS Code window system-wide.

## v0 for UI/UX Work

When the task is related to visual design, UX refinement, layout hierarchy, component composition, or Tailwind styling:

1. Prefer generating a first-pass design proposal through the backend v0 workflow endpoint `POST /api/design-assist`.
2. Use the response as a draft, then adapt to this codebase's current HTML + Vanilla JS + Tailwind approach.
3. Keep MVP scope: do not add extra pages or unrelated features.
4. Preserve existing product flow: upload -> style select -> generate -> before/after slider.
5. Do not hardcode secrets in code or docs. Read `V0_API_KEY` from environment only.

## API Keys

- `REPLICATE_API_TOKEN` is required for room restaging.
- `V0_API_KEY` is required for design-assist workflow.

Never commit real tokens.
