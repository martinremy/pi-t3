# pi-t3

A Pi extension for T3 Code. It exposes Pi functionality through slash commands that work over RPC, where Pi's built-in TUI commands aren't available.

## Install

Run this in the environment where T3 Code runs Pi:

```sh
pi install git:github.com/martinremy/pi-t3
```

Start a new Pi session in T3 Code to load the extension for the first time.

## `/pi-reload`

When Pi is idle, send `/pi-reload` as a message in T3 Code. It calls Pi's `ctx.reload()` API to reload extensions, skills, prompt templates, themes, and context files, just like `/reload` in Pi's terminal UI. It doesn't restart T3 Code or send a request to the model.

T3 Code caches slash commands separately, so new commands may not appear in autocomplete after `/pi-reload`. A `/reload-plugins` alias could trigger a refresh, but `pi-t3` doesn't currently provide one.

## `/pi-recap`

Send `/pi-recap` to catch up on the current branch. Pi waits until idle, then starts a normal agent turn with a hidden instruction. The agent replies in Markdown with the goal, progress, decisions, open questions, and one recommended next step. T3 Code receives a streaming assistant reply rather than a plain-text notice.

The recap starts with a heading like `## Session recap Monday, Jun 8, 2026, 14:05`, using the Pi host's local 24-hour clock. Each section uses a level-three heading, such as `### Goal`.

The agent uses the current conversation context, including any compaction summaries. Both the hidden instruction and reply remain in session history and model context. The instruction asks the agent not to use tools or continue the work; it doesn't disable tools. Normal provider charges apply.

Print and JSON modes use Pi's standard assistant output. This command doesn't support Pi's terminal UI.

Adapted from pi-recap under the [MIT license](LICENSE.pi-recap).

## Local development

To use a local checkout instead of the GitHub install, run this from the repository root:

```sh
pi install "$PWD"
```

Pi loads the TypeScript source directly. No build step is required. After editing the extension, send `/pi-reload` to load your changes. Run `npm test` with Node.js 22.18+ or 24+; tests need no provider credentials.
