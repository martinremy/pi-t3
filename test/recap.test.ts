import assert from "node:assert/strict";
import test from "node:test";
import { registerRecap } from "../src/commands/recap.ts";

const conversation = [{ type: "message", message: { role: "user", content: "Original request" } }];

async function run(mode: string, branch: unknown[] = conversation, model: object | null = {}) {
  const notices: string[] = [];
  const messages: { message: { customType: string; content: string; display: boolean }; options: unknown }[] = [];
  let idle = false;
  let handler: (args: string, ctx: unknown) => Promise<void>;
  registerRecap({
    registerCommand(name: string, command: { handler: typeof handler }) {
      assert.equal(name, "pi-recap");
      handler = command.handler;
    },
    sendMessage(message: typeof messages[number]["message"], options: unknown) {
      assert.ok(idle);
      idle = false;
      messages.push({ message, options });
    },
  } as Parameters<typeof registerRecap>[0]);
  await handler!("", {
    mode, model,
    waitForIdle: async () => { idle = true; },
    sessionManager: { getBranch: () => branch },
    ui: { notify: (text: string) => notices.push(text) },
  });
  return { notices, messages, idle };
}

for (const mode of ["rpc", "json", "print"]) {
  test(`${mode} starts one agent turn with a hidden instruction, not a copy of the conversation`, async () => {
    const { messages, notices, idle } = await run(mode);
    assert.equal(idle, mode !== "rpc", "one-shot modes must wait for the reply");
    assert.deepEqual(notices, []);
    assert.equal(messages.length, 1);
    const [{ message, options }] = messages;
    assert.equal(message.customType, "pi-t3-recap-request");
    assert.equal(message.display, false);
    assert.match(message.content, /Markdown/);
    assert.match(message.content, /Do not call tools/);
    assert.doesNotMatch(message.content, /Original request/);
    assert.deepEqual(options, { triggerTurn: true });
  });
}

test("recap requests a local 24-hour title and level-three sections", async t => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 5, 8, 14, 5) });
  const { messages } = await run("rpc");
  assert.deepEqual(messages[0].message.content.match(/^#.*$/gm), [
    "## Session recap Monday, Jun 8, 2026, 14:05",
    "### Goal",
    "### Progress",
    "### Decisions",
    "### Still open",
    "### Recommended next step",
  ]);
});

test("summarized branches can be recapped", async () => {
  for (const type of ["compaction", "branch_summary"]) {
    assert.equal((await run("rpc", [{ type }])).messages.length, 1);
  }
});

test("empty sessions, missing models and TUI do not start a turn", async () => {
  for (const result of [await run("rpc", [{ type: "model_change" }]), await run("rpc", conversation, null), await run("tui")]) {
    assert.equal(result.notices.length, 1);
    assert.deepEqual(result.messages, []);
  }
});
