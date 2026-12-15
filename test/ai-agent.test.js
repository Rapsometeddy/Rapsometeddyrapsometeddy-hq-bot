const test = require("node:test");
const assert = require("node:assert/strict");
const { getAIStatus, askAI } = require("../lib/ai/agent");
const { validateSandboxAction, SANDBOX_POLICY } = require("../lib/ai/sandbox-policy");

test("AI reports unconfigured state without credentials", () => {
  const status = getAIStatus({});
  assert.equal(status.ready, false);
  assert.equal(status.provider, null);
});

test("AI provider selection respects an explicit free-first Hugging Face choice", () => {
  const status = getAIStatus({ AI_PROVIDER: "huggingface", HF_TOKEN: "test-token" });
  assert.equal(status.ready, true);
  assert.equal(status.provider, "huggingface");
});

test("paid API keys are ignored in the default free-only mode", () => {
  const status = getAIStatus({ OPENAI_API_KEY: "paid-key", ANTHROPIC_API_KEY: "paid-key" });
  assert.equal(status.ready, false);
});

test("AI request fails safely when no provider is configured", async () => {
  await assert.rejects(
    () => askAI("hello", { env: {} }),
    error => error.code === "AI_NOT_CONFIGURED"
  );
});

test("sandbox permits inspection and blocks production actions", () => {
  assert.equal(validateSandboxAction("inspect").allowed, true);
  assert.equal(validateSandboxAction("propose-patch").allowed, true);
  for (const action of ["merge", "deploy", "publish", "spend", "contact", "sign", "execute-shell"]) {
    assert.equal(validateSandboxAction(action).allowed, false);
  }
  assert.equal(SANDBOX_POLICY.mayMerge, false);
  assert.equal(SANDBOX_POLICY.mayDeploy, false);
});
