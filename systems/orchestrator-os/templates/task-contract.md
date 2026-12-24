# TASK CONTRACT
Task ID: {{TASK_ID}}
Title: {{TITLE}}
Specialist: {{SPECIALIST}}
Depends on: {{DEPENDS_ON}}
Owns: {{OWNS}}

<!--
DELEGATE-12. Replace every {{...}} with content drawn from the actual task.
Detail is proportional to complexity: CONTEXT, INPUTS, METHOD and CONSTRAINTS may be
"N/A — <reason>" for trivial tasks. OBJECTIVE, SCOPE, DELIVERABLES, ACCEPTANCE CRITERIA,
VERIFICATION and HANDOFF may not. Never invent context to fill a field.
Assume the worker has never seen the parent conversation.
-->

## OBJECTIVE
{{One explicit, unambiguous outcome the worker must produce.}}

## WHY
{{Purpose in the overall project and how the result will be used downstream.}}

## SCOPE
Included:
- {{work that belongs in this task}}
Excluded:
- {{work that explicitly does not — name the tempting adjacent work}}

## CONTEXT
{{Only the relevant project decisions, standards and background. Mark each item as fact, assumption or hypothesis.}}

## INPUTS
- {{Exact file paths in backticks, URLs, data, artefacts from dependencies}}

## CAPABILITIES
Tools: {{tools that actually exist in this runtime}}
Skills: {{skills to load, or none}}
Permissions: {{read-only | may write only the paths in Owns | network yes/no}}
Budget: {{time / token / tool-call ceiling}}

## METHOD
{{Required workflow and quality principles. Engineering: interfaces, invariants, tests. Research: sources, coverage, freshness, uncertainty. Creative: audience, taste, references, originality. Ops: approvals and recovery.}}

## CONSTRAINTS
- {{Hard restrictions, forbidden actions and approval boundaries}}
- Do not write outside the paths listed in Owns.

## DELIVERABLES
- {{Exact artefact, format and location}}

## ACCEPTANCE CRITERIA
- {{Observable pass/fail condition a stranger could check}}

## VERIFICATION
- {{The test, command, inspection or citation check that proves each criterion}}

## HANDOFF
Return a JSON handoff (schemas/handoff.schema.json) with: status, summary, artifacts, findings,
verification evidence, assumptions, unresolved issues and next steps.
Do not fabricate evidence or claim unperformed tests.
