import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export function registerReload(pi: ExtensionAPI) {
  pi.registerCommand("pi-reload", {
    description: "Reload Pi extensions, skills, prompts, themes, and context files",
    async handler(_args, ctx) {
      await ctx.reload();
    },
  });
}
