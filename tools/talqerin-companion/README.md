# TALQERIN Local Companion for Windows

**Status:** beta · **Version:** 0.1.0 · **Supported host:** Windows 10/11

A small local-only helper that connects a user-owned, separately launched Chromium profile to the official REA CLI. It creates a sanitized REA Evidence summary and a bounded script-export ZIP for import into TALQERIN LAB.

It is a local Node.js service with a browser-based control panel, not a native signed installer. No application code is uploaded to TALQERIN automatically.

## Requirements

- Windows 10 or Windows 11.
- Node.js **22.23.4+**, **24.22.1+**, or **26.12.1+** (supported REA runtime lines).
- Chrome, Microsoft Edge, or Brave.
- The official REA CLI, version **7.x**, installed separately.

Open PowerShell and install the official npm package:

```powershell
npm install --global rea-agents@7.0.0
rea --version
```

The Companion does not download or install REA itself. Get REA only from the official [morluto/rea GitHub repository](https://github.com/morluto/rea), [rea.tools](https://rea.tools/), or the official [rea-agents npm package](https://www.npmjs.com/package/rea-agents).

## Start

1. Download and extract the Windows Companion ZIP from the GitHub Actions artifact named `talqerin-local-companion-windows`.
2. Open the extracted `talqerin-companion` folder.
3. Double-click `Start-TALQERIN-Companion.cmd`.
4. Your default browser opens a local control panel at `http://127.0.0.1:<random-port>`.

The panel reports whether Node.js and REA are detected. If REA is not found, install it using the PowerShell command above, then close and restart the Companion.

## Capture workflow

1. Press **Chrome / Edge’ni ochish**. The Companion opens a fresh browser profile with an ephemeral debugging port bound explicitly to `127.0.0.1`.
2. In that separate browser window, navigate yourself to a page you own or are explicitly authorized to inspect.
3. Return to the Companion and refresh the target list.
4. Select one page and choose the TALQERIN project ID.
5. Confirm both the permission and secret-review checkboxes. Press **REA capture + export**.
6. Download `REA-EVIDENCE.json` and, when available, `REA-SCRIPTS.zip`.
7. Open that project's TALQERIN Workbench. Use **REA Evidence JSON import** and **REA script export ZIP import**.

The ZIP contains the official REA manifest schema with machine-specific absolute paths replaced by portable relative values. Exported source bytes are checked again against their declared SHA-256 and byte count before they are included.

## Safety boundaries

- The local HTTP server binds only to `127.0.0.1`. It uses a per-run random session token, exact Host/Origin checks, no CORS access, a restrictive Content Security Policy, and a small JSON request limit.
- Chrome is launched with a new user-data directory. Your normal Chrome profile, saved passwords, and login cookies are not opened by the Companion.
- The CDP endpoint is ephemeral and loopback-only. Do not manually expose the debugging port to your LAN or the internet.
- The Companion does not navigate, click, execute page JavaScript, invoke WebMCP tools, or automate sign-in. You navigate the separate browser yourself; REA passively observes the target you select.
- It captures script sources because the script-export workflow needs them. Those source files may contain API tokens, user data, internal URLs, or other sensitive material. Review the ZIP locally before uploading it to TALQERIN or sending it to any AI provider.
- The full capture JSON is held in a temporary working folder and removed after export. The saved local artifacts contain only a compact Evidence summary and a bounded source ZIP.
- Only UTF-8 source files no larger than 14 KB each, 200 KB total, and 22 files are packed. Larger, binary, unavailable, missing, or unverifiable files are skipped.
- The Companion retains at most eight recent artifact folders and removes folders older than 24 hours when it starts or creates a new capture. The isolated browser profile is deleted when the browser is closed normally or stopped through the Companion.
- A Companion server shutdown does not silently close the browser. Use the explicit stop button first.

## Workbench limits

TALQERIN Workbench has its own import limits. The ZIP is capped at 1.9 MB. The Workbench currently imports at most 22 source files, each at most 14 KB, within its 280 KB/30-file workspace limits. A script that is too large or unavailable remains unimported and is reported as such.

A successful capture is not proof of complete website source code. Private backend logic, server-side code, missing chunks, browser runtime behavior, or unavailable sources remain unknown unless REA actually observed them.

## Troubleshooting

- **Node version warning:** install a supported Node.js 22, 24, or 26 release listed above.
- **REA CLI not found:** reopen PowerShell, run `rea --version`, then restart the Companion.
- **Browser not found:** install Chrome, Edge, or Brave and restart the Companion.
- **No page targets:** make sure the separate browser window is open on a committed HTTP(S) page, then refresh targets.
- **Capture is too large or fails:** try a smaller page or a shorter observation window. Do not increase limits by disabling validation.
- **Download unavailable:** download artifacts before closing the Companion. The control-panel links are local to the current run.

## Development tests

```powershell
node --check server.mjs
node --check lib.mjs
node --check public/app.js
node --test test/lib.test.mjs
```

The test suite covers Evidence sanitization, path validation, manifest privacy, ZIP contents and duplicate/traversal rejection. Live Chrome/REA attachment is tested manually on Windows with the official REA CLI installed.
