# Working on pi-t3

This package makes Pi easier to operate from T3 Code. Prefer thin wrappers around public Pi APIs over reproducing TUI logic.

## Architecture

- Ship one Pi package containing one modular extension. Keep `src/index.ts` limited to registering features. It is the only entry in `package.json` under `pi.extensions`.
- Put each slash command in `src/commands/` and prefix its registered name with `pi-` (users type `/pi-…`). Put event-driven features in `src/behaviors/` and shared helpers in `src/lib/` only when needed.
- Keep modules independent. Don't add a plugin registry, build step, or configuration layer without a concrete need.
- If a feature needs independent enablement, failure isolation, or substantial dependencies, consider multiple extension entries in this same package before splitting packages.

## Pi integration

- Keep commands usable over RPC. Don't assume every RPC client is T3 Code or require T3 detection for host-neutral features.
- Declare host-provided Pi packages as peers, not runtime dependencies. Use type-only imports where possible.
- Treat `await ctx.reload()` as the last action in a command handler. The old handler continues in the pre-reload runtime.
- Document user-facing changes in `README.md`. Test commands through Pi RPC, not just the TUI. For reload, verify a newly added resource appears in `get_commands` and `/pi-reload` remains registered once.
