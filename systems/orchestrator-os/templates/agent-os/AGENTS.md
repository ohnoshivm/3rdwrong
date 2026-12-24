# AGENTS — registry and routing

| Specialist | Use for | Default model | Write access | Claude Code agent |
|---|---|---|---|---|
| research | evidence gathering, discovery, source comparison | mid-tier (cheaper) | ARTIFACTS/ only | `aos-researcher` |
| execution | implementation, production of artefacts | strong or inherit | paths in contract `Owns` | `aos-executor` |
| strategy | plans, architecture, trade-off analysis | strongest | ARTIFACTS/ only | `aos-strategist` |
| verification | blind acceptance checks against the contract | strong, independent of maker | none (read + run tests) | `aos-verifier` |

## Routing rules
1. Trivial or tightly coupled → the Head Agent does it directly. No contract.
2. Reusable procedure → a skill, not a subagent.
3. Deterministic operation → a tool or script.
4. Subagent only when context isolation, parallelism, specialist depth or independent review pays for the overhead.
5. Workers never spawn workers unless the contract explicitly permits it.
6. Two in-flight tasks never own overlapping paths (`aos preflight` enforces this).
