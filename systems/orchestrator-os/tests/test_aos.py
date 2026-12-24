"""End-to-end tests for the aos runtime. Run: python3 -m unittest discover -s tests"""
import contextlib
import importlib.machinery
import importlib.util
import io
import json
import os
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
_loader = importlib.machinery.SourceFileLoader("aos", str(HERE / "bin" / "aos"))
_spec = importlib.util.spec_from_loader("aos", _loader)
aos = importlib.util.module_from_spec(_spec)
_loader.exec_module(aos)


GOOD_CONTRACT = """# TASK CONTRACT
Task ID: {tid}
Title: Write the greeting module
Specialist: execution
Depends on: {deps}
Owns: {owns}

## OBJECTIVE
Create `src/{tid}.txt` containing a greeting.

## WHY
Downstream tasks read it.

## SCOPE
Included:
- the greeting file
Excluded:
- any other file

## CONTEXT
N/A — self-contained.

## INPUTS
- `README.md`

## CAPABILITIES
Tools: Write, Bash
Skills: none
Permissions: write only Owns
Budget: 5 minutes

## METHOD
Write the file.

## CONSTRAINTS
- Do not write outside Owns.

## DELIVERABLES
- `src/{tid}.txt`, plain text

## ACCEPTANCE CRITERIA
- File exists and contains the word hello

## VERIFICATION
- `grep hello src/{tid}.txt`

## HANDOFF
Return JSON handoff.
"""


class AosTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "README.md").write_text("fixture\n")
        (self.root / "src").mkdir()
        self.run_ok("init", str(self.root), "--project", "demo")

    def tearDown(self):
        self.tmp.cleanup()

    def run_aos(self, *args):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            argv = list(args)
            if args and args[0] != "init":
                argv = ["--root", str(self.root)] + argv
            try:
                code = aos.main(argv)
            except SystemExit as e:  # argparse rejections
                code = e.code if isinstance(e.code, int) else 1
        return code, out.getvalue() + err.getvalue()

    def run_ok(self, *args):
        code, out = self.run_aos(*args)
        self.assertEqual(code, 0, out)
        return out

    def run_fail(self, *args):
        code, out = self.run_aos(*args)
        self.assertNotEqual(code, 0, out)
        return out

    def state(self):
        return json.loads((self.root / "agent-os" / "STATE.json").read_text())

    def new_task(self, tid, deps="", owns=None, fill=True):
        owns = owns if owns is not None else "src/%s.txt" % tid
        self.run_ok("task", "new", tid, "--title", "t", "--specialist", "execution",
                    "--depends-on", deps, "--owns", owns)
        if fill:
            (self.root / "agent-os" / "TASKS" / ("%s.contract.md" % tid)).write_text(
                GOOD_CONTRACT.format(tid=tid, deps=deps or "none", owns=owns))

    def handoff(self, tid, **over):
        (self.root / "src" / ("%s.txt" % tid)).write_text("hello\n")
        h = {"task_id": tid, "status": "completed", "summary": "done",
             "artifacts": [{"path": "src/%s.txt" % tid, "description": "greeting"}],
             "findings": [], "assumptions": [], "unresolved_issues": [], "next_steps": [],
             "verification": [{"check": "contains hello", "method": "grep", "result": "pass", "evidence": "hello"}],
             "cost": {"usd": 0.5, "tokens": 1000}}
        h.update(over)
        p = self.root / ("h-%s.json" % tid)
        p.write_text(json.dumps(h))
        return str(p)

    # ------------------------------------------------------------------ tests

    def test_init_scaffold(self):
        d = self.root / "agent-os"
        for f in ["SYSTEM.md", "PROJECT.md", "STANDARDS.md", "AGENTS.md", "PLAN.md", "STATE.json",
                  "DECISIONS.md", "LEARNINGS.md", "RISKS.md", "EVALS/README.md", "SKILLS/README.md", "TASKS", "ARTIFACTS"]:
            self.assertTrue((d / f).exists(), f)
        self.assertIn("demo", (d / "PROJECT.md").read_text())
        self.run_fail("init", str(self.root))

    def test_template_contract_fails_preflight(self):
        self.new_task("T-1", fill=False)
        out = self.run_fail("preflight", "T-1")
        self.assertIn("unfilled placeholders", out)
        self.run_fail("start", "T-1")
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "pending")

    def test_full_happy_path(self):
        self.new_task("T-1")
        self.assertIn("PASS", self.run_ok("preflight", "T-1"))
        self.run_ok("start", "T-1")
        brief = self.run_ok("brief", "T-1")
        self.assertIn("HANDOFF FORMAT", brief)
        self.assertIn("Project root: `%s`" % self.root.resolve(), brief)
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "review")
        vb = self.run_ok("brief", "T-1", "--verifier")
        self.assertIn("BLIND VERIFICATION", vb)
        self.assertIn("src/T-1.txt", vb)
        self.assertNotIn("Write the file.", vb)  # METHOD (maker rationale) is withheld
        self.run_ok("review", "T-1", "--accept", "--evidence", "grep output: hello")
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "accepted")
        self.assertIn("state valid", self.run_ok("validate"))
        m = aos.compute_metrics(self.state())
        self.assertEqual(m["acceptance_rate_pct"], 100.0)
        self.assertEqual(m["first_pass_quality_pct"], 100.0)
        self.assertEqual(m["cost_per_accepted_usd"], 0.5)

    def test_preflight_rules(self):
        self.new_task("T-1")
        cp = self.root / "agent-os" / "TASKS" / "T-1.contract.md"
        text = cp.read_text()
        cp.write_text(text.replace("Excluded:\n- any other file\n", "")
                      .replace("`README.md`", "`missing/file.md`")
                      .replace("- File exists and contains the word hello", "- The greeting is good and clean"))
        _, out = self.run_aos("preflight", "T-1")
        self.assertIn("Excluded", out)
        self.assertIn("input not accessible: missing/file.md", out)
        self.assertIn("subjective acceptance criterion", out)
        cp.write_text(text.replace("## VERIFICATION", "## NOTES"))
        self.assertIn("missing section: ## VERIFICATION", self.run_fail("preflight", "T-1"))

    def test_dependencies_and_cycles(self):
        self.new_task("T-1")
        self.new_task("T-2", deps="T-1")
        self.assertIn("not accepted", self.run_fail("preflight", "T-2"))
        self.run_fail("task", "new", "T-3", "--title", "x", "--specialist", "e", "--depends-on", "T-9")
        nxt = json.loads(self.run_ok("next", "--json"))
        self.assertEqual(nxt["ready"], ["T-1"])
        plan = json.loads(self.run_ok("plan", "--json"))
        self.assertEqual(plan["layers"], [["T-1"], ["T-2"]])

    def test_dependency_output_counts_as_accessible_input(self):
        self.new_task("T-1")
        self.new_task("T-2", deps="T-1")
        cp = self.root / "agent-os" / "TASKS" / "T-2.contract.md"
        cp.write_text(cp.read_text().replace("`README.md`", "`src/T-1.txt`"))
        self.run_ok("start", "T-1")
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        self.run_ok("review", "T-1", "--accept", "--evidence", "ok")
        (self.root / "src" / "T-1.txt").unlink()  # produced by dep; still allowed
        self.assertIn("PASS", self.run_ok("preflight", "T-2"))

    def test_ownership_collision(self):
        self.new_task("T-1", owns="src/")
        self.new_task("T-2", owns="src/T-2.txt")
        self.run_ok("start", "T-1")
        self.assertIn("ownership collision", self.run_fail("preflight", "T-2"))
        self.assertNotIn("T-2", json.loads(self.run_ok("next", "--json"))["ready"])

    def test_concurrency_limit(self):
        self.run_ok("limits", "--max-concurrency", "1")
        self.new_task("T-1")
        self.new_task("T-2")
        self.run_ok("start", "T-1")
        self.assertIn("concurrency limit", self.run_fail("start", "T-2"))

    def test_handoff_gate(self):
        self.new_task("T-1")
        self.run_ok("start", "T-1")
        p = self.handoff("T-1", artifacts=[{"path": "src/nope.txt", "description": "x"}])
        self.assertIn("does not exist on disk", self.run_fail("handoff", "T-1", p))
        p = self.handoff("T-1", verification=[{"check": "c", "method": "m", "result": "not_run"}])
        self.assertIn("needs at least one passing verification", self.run_fail("handoff", "T-1", p))
        p = self.handoff("T-1", verification=[{"check": "c", "method": "m", "result": "pass"}])
        self.assertIn("needs evidence", self.run_fail("handoff", "T-1", p))
        p = self.handoff("T-1", status="partial")
        self.assertIn("must list unresolved_issues", self.run_fail("handoff", "T-1", p))
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "active")
        p = self.handoff("T-1", status="blocked", unresolved_issues=["need API key"])
        self.run_ok("handoff", "T-1", p)
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "blocked")

    def test_reject_repair_and_retry_limit(self):
        self.run_ok("limits", "--max-attempts", "2")
        self.new_task("T-1")
        verdict = {"task_id": "T-1", "reviewer": "aos-verifier", "verdict": "reject", "category": "quality",
                   "criteria": [{"criterion": "contains hello", "result": "fail", "evidence": "file says hullo"}],
                   "repairs": ["Change hullo to hello"]}
        vp = self.root / "v.json"
        vp.write_text(json.dumps(verdict))
        self.run_ok("start", "T-1")
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        self.assertIn("pending with repair", self.run_ok("review", "T-1", "--file", str(vp)))
        self.run_ok("start", "T-1")
        brief = self.run_ok("brief", "T-1")
        self.assertIn("REPAIR REQUIRED", brief)
        self.assertIn("Change hullo to hello", brief)
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        self.assertIn("FAILED", self.run_ok("review", "T-1", "--file", str(vp)))
        self.assertEqual(self.state()["tasks"]["T-1"]["status"], "failed")
        m = aos.compute_metrics(self.state())
        self.assertEqual(m["acceptance_rate_pct"], 0.0)
        self.assertEqual(m["first_pass_quality_pct"], 0.0)
        self.assertEqual(m["rejections_by_category"], {"quality": 2})
        self.run_ok("set", "T-1", "pending", "--note", "retry")
        self.assertIn("retry limit", self.run_fail("preflight", "T-1"))

    def test_verdict_gate(self):
        self.new_task("T-1")
        self.run_ok("start", "T-1")
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        vp = self.root / "v.json"
        vp.write_text(json.dumps({"task_id": "T-1", "verdict": "accept",
                                  "criteria": [{"criterion": "c", "result": "unverifiable", "evidence": "no test"}]}))
        self.assertIn("cannot accept", self.run_fail("review", "T-1", "--file", str(vp)))
        vp.write_text(json.dumps({"task_id": "T-1", "verdict": "reject",
                                  "criteria": [{"criterion": "c", "result": "fail", "evidence": "e"}]}))
        out = self.run_fail("review", "T-1", "--file", str(vp))
        self.assertIn("category", out)
        self.assertIn("repairs", out)
        self.run_fail("review", "T-1", "--accept")  # evidence required

    def test_recovery_metric_and_resume(self):
        self.new_task("T-1")
        self.run_ok("start", "T-1")
        self.run_ok("set", "T-1", "pending", "--note", "interrupted: session ended")
        out = self.run_ok("resume")
        self.assertIn("Ready to dispatch", out)
        self.run_ok("start", "T-1")
        self.run_ok("handoff", "T-1", self.handoff("T-1"))
        self.run_ok("review", "T-1", "--accept", "--evidence", "ok")
        self.assertEqual(aos.compute_metrics(self.state())["recovery_reliability_pct"], 100.0)

    def test_memory_commands(self):
        self.new_task("T-1")
        self.new_task("T-2")
        self.run_ok("decide", "Use SQLite", "--decision", "SQLite for v1", "--why", "single user")
        self.assertIn("candidate", self.run_ok("learn", "Pin versions", "--evidence", "T-1"))
        self.assertIn("validated", self.run_ok("learn", "Pin versions", "--evidence", "T-1", "--evidence", "T-2"))
        self.run_fail("learn", "x", "--evidence", "T-9")
        self.run_ok("risk", "Rate limits", "--impact", "research stalls")
        self.assertIn("D-001", (self.root / "agent-os" / "DECISIONS.md").read_text())
        self.assertIn("L-002", (self.root / "agent-os" / "LEARNINGS.md").read_text())
        self.assertIn("Use SQLite", self.run_ok("resume"))

    def test_evals(self):
        self.run_fail("eval", "add", "--case", "C1", "--config", "a", "--run", "1", "--passed", "yes")
        (self.root / "agent-os" / "EVALS" / "cases" / "C1.md").write_text("# C1\n")
        for i, (cfg, s) in enumerate([("baseline", 0.5), ("baseline", 0.7), ("aos", 0.9), ("aos", 0.8)]):
            self.run_ok("eval", "add", "--case", "C1", "--config", cfg, "--run", str(i),
                        "--passed", "yes" if s > 0.6 else "no", "--score", str(s), "--blind")
        rep = json.loads(self.run_ok("eval", "report", "--json"))
        self.assertEqual(rep["configs"]["aos"]["pass_rate"], 100.0)
        self.assertEqual(rep["configs"]["baseline"]["score_mean"], 0.6)
        self.assertIn("fewer than 3 runs", self.run_ok("eval", "report"))

    def test_validate_detects_tampering(self):
        self.new_task("T-1")
        sp = self.root / "agent-os" / "STATE.json"
        s = json.loads(sp.read_text())
        s["tasks"]["T-1"]["status"] = "accepted"
        sp.write_text(json.dumps(s))
        self.assertIn("accepted without a recorded review", self.run_fail("validate"))

    def test_illegal_transitions(self):
        self.new_task("T-1")
        self.run_fail("set", "T-1", "accepted", "--note", "x")
        self.run_fail("set", "T-1", "failed")  # note required
        self.run_fail("handoff", "T-1", self.handoff("T-1"))  # not active
        self.run_fail("review", "T-1", "--accept", "--evidence", "x")  # not in review


if __name__ == "__main__":
    unittest.main()
