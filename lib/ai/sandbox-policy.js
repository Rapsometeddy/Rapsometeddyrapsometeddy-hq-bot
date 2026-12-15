const SANDBOX_POLICY = Object.freeze({
  mode: "isolated-branch",
  mayInspectRepository: true,
  mayGeneratePatchProposals: true,
  mayCreateIsolatedBranch: true,
  mayRunApprovedSandboxTests: true,
  mayMerge: false,
  mayDeploy: false,
  mayPublish: false,
  maySpend: false,
  mayContactPeople: false,
  maySignAgreements: false,
  mayExecuteModelGeneratedShellCommands: false
});

function validateSandboxAction(action) {
  const value = String(action || "").trim().toLowerCase();
  const blocked = new Set(["merge", "deploy", "publish", "spend", "purchase", "contact", "sign", "execute-shell"]);
  if (blocked.has(value)) return { allowed: false, reason: "This action requires explicit user approval and is not available to the autonomous sandbox." };
  if (["inspect", "propose-patch", "create-branch", "run-tests"].includes(value)) {
    return { allowed: true, mode: SANDBOX_POLICY.mode };
  }
  return { allowed: false, reason: "Unknown sandbox action. Only inspection, patch proposals, isolated branches and tests are permitted." };
}

module.exports = { SANDBOX_POLICY, validateSandboxAction };
