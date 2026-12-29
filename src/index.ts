import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerRecap } from "./commands/recap.ts";
import { registerReload } from "./commands/reload.ts";

export default function piT3(pi: ExtensionAPI) {
  registerRecap(pi);
  registerReload(pi);
}
