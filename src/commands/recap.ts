import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

function recapRequest() {
  const now = new Date();
  const date = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return `For this reply only, recap the current conversation for a developer returning after time away. Use only the context already available. Do not call tools, continue the work, or carry out the next step.

Use concise Markdown, under 25 lines total. Start with the exact title below. Keep all headings verbatim and replace the instructions beneath them with the recap.

## Session recap ${date}, ${time}

### Goal
Reconstruct the original goal.

### Progress
Explain what changed and why, not a list of files.

### Decisions
Highlight the few choices and tradeoffs worth remembering.

### Still open
Identify unresolved work or questions that need judgment.

### Recommended next step
Suggest one concrete action.

Prefer recent developments over older recaps. Don't invent progress or assume a proposed change was made.`;
}

export function registerRecap(pi: ExtensionAPI) {
  pi.registerCommand("pi-recap", {
    description: "Recap the current branch's goal, progress, decisions, and next action",
    async handler(_args, ctx) {
      if (ctx.mode === "tui") {
        ctx.ui.notify("/pi-recap is only available in RPC, print, and JSON modes", "warning");
        return;
      }
      await ctx.waitForIdle();
      const hasConversation = ctx.sessionManager.getBranch().some(entry =>
        entry.type === "compaction" || entry.type === "branch_summary" ||
        (entry.type === "message" && (entry.message.role === "user" || entry.message.role === "assistant"))
      );
      if (!hasConversation) {
        ctx.ui.notify("pi-recap: nothing to recap yet", "warning");
        return;
      }
      if (!ctx.model) {
        ctx.ui.notify("pi-recap: no session model available", "warning");
        return;
      }
      pi.sendMessage(
        { customType: "pi-t3-recap-request", content: recapRequest(), display: false },
        { triggerTurn: true },
      );
      // sendMessage starts the turn asynchronously. One-shot clients exit when the command returns.
      if (ctx.mode !== "rpc") await ctx.waitForIdle();
    },
  });
}
