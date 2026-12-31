#!/usr/bin/env python3
"""A badge requires a section that teaches what it gates on and what its name promises.

Proposal 12, item 7 (badge rows of §5). Before this change:

- reliable_automation_development and integrated_automation_engineering_practice gated at 100% on
  `selector_resilience`, but neither listed S23 (Browser RPA con Playwright), the only section that
  teaches locators;
- responsible_machine_learning_evaluation and integrated_data_science_practice gated on
  `leakage_prevention` with S10, S19 and S23, none of which teaches leakage (S17 does);
- applied_rag_llm_service_development promised RAG and LLM services with S20 (Excel) and S21
  (reports); reliable_async_python_development promised async with S27, S28 and S31 (pytest, data
  tests, graphs); independent_data_preparation promised data cleaning without S16;
- applied_mlops_pipeline_delivery gated on `mlops_fluency` with S29 (SQL) and S43 (containers).

A learner who earned one of them had never seen the skill it certifies at 100%.

How "teaches" is measured: the topic's pattern occurs at least TAUGHT_HITS times in the section's
source file (the one src/lib/course/index.ts imports). A critical competency may also come from a
prerequisite badge, because the engine requires that badge first. The trade-off: a keyword count
is evidence, not proof. A section could mention a word ten times without teaching it, so the
patterns are the specific terms (`locator`, `leakage`, `asyncio`), and the counts at the time of
writing are far from the threshold (S23 has 59 selector hits, the next section 0).

Competencies without a measurable keyword (reproducibility_determinism, communication_audience_tuned,
business_framing_judgment, type_safety_production_hardening) are not checked.

Run: python3 -m unittest tests.adversarial.test_badge_topics_are_taught
"""
from __future__ import annotations

import copy
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "src/lib/eligibility/badge_catalog.json"
INDEX = ROOT / "src/lib/course/index.ts"
TAUGHT_HITS = 10

#: Critical competency -> the terms a section that teaches it uses.
COMPETENCY_TERMS = {
    "selector_resilience": r"selector|locator|get_by_role",
    "leakage_prevention": r"leakage|fuga de (datos|informaci)",
    "mlops_fluency": r"MLOps|drift|registro de modelos|model registry",
    "sql_competency": r"\bSQL\b|\bSELECT\b",
}
#: A word in a badge name -> the terms a section that teaches it uses.
NAME_TERMS = {
    r"\bRAG\b": r"\bRAG\b|retriev",
    r"\bAsync\b": r"\basync\b|asyncio|\bawait\b",
    r"Data Preparation": r"limpieza|limpiar|duplicad",
    r"Leakage": COMPETENCY_TERMS["leakage_prevention"],
    r"Machine Learning Evaluation": r"\brecall\b|\bAUC\b|matriz de confusi|validaci[oó]n cruzada",
    r"Prompt Evaluation": r"\bprompt",
}
#: Badges that may still gate on a skill none of their sections or prerequisites teach. Empty: a
#: ratchet, so no pair may join it. applied_deep_learning_practice (leakage) and
#: llmops_production_delivery (MLOps) were in this state too; they now reach S17 and S47 through
#: their prerequisite badges, which this change fixed.
KNOWN_UNTAUGHT: set[tuple[str, str]] = set()
CAPSTONES = ("integrated_python_ai_capstone_foundations", "integrated_python_ai_capstone_independent",
             "integrated_python_ai_capstone_advanced_applied",
             "integrated_python_ai_capstone_integrated_mastery", "evidence_grounded_ai_systems_capstone")


def section_texts() -> dict[str, str]:
    files = re.findall(r"from ['\"]\./sections/(s\d+[^'\"]*)['\"]", INDEX.read_text(encoding="utf-8"))
    return {f[:3].upper(): (ROOT / "src/lib/course/sections" / f"{f}.ts").read_text(encoding="utf-8")
            for f in files}


TEXTS = section_texts()


def hits(pattern: str, section: str) -> int:
    return len(re.findall(pattern, TEXTS[section], flags=re.I))


def sections_with_prerequisites(badges: dict, badge_id: str, seen: set | None = None) -> set[str]:
    seen = set() if seen is None else seen
    if badge_id in seen:
        return set()
    seen.add(badge_id)
    out = set(badges[badge_id]["required_sections"])
    for pre in badges[badge_id]["prerequisite_badges"]:
        out |= sections_with_prerequisites(badges, pre, seen)
    return out


def untaught_competencies(catalog: dict) -> set[tuple[str, str]]:
    badges = {b["badge_id"]: b for b in catalog["badges"]}
    out = set()
    for bid, badge in badges.items():
        reachable = sections_with_prerequisites(badges, bid)
        for comp in badge["critical_competencies"]:
            terms = COMPETENCY_TERMS.get(comp)
            if terms and not any(hits(terms, s) >= TAUGHT_HITS for s in reachable):
                out.add((bid, comp))
    return out


def untaught_names(catalog: dict) -> set[tuple[str, str]]:
    out = set()
    for badge in catalog["badges"]:
        for word, terms in NAME_TERMS.items():
            if re.search(word, badge["name"]) and not any(
                    hits(terms, s) >= TAUGHT_HITS for s in badge["required_sections"]):
                out.add((badge["badge_id"], word))
    return out


class BadgeTopicsAreTaught(unittest.TestCase):
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))

    def test_every_measured_critical_competency_is_taught(self):
        self.assertEqual(untaught_competencies(self.catalog), KNOWN_UNTAUGHT)

    def test_every_measured_name_promise_is_taught_by_a_required_section(self):
        self.assertEqual(untaught_names(self.catalog), set())

    def test_the_check_catches_a_badge_without_its_teaching_section(self):
        """Negative control: the catalog as it was, without S23 and without S17."""
        broken = copy.deepcopy(self.catalog)
        for badge in broken["badges"]:
            if badge["badge_id"] in ("reliable_automation_development", "integrated_automation_engineering_practice"):
                badge["required_sections"].remove("S23")
            if badge["badge_id"] in ("responsible_machine_learning_evaluation", "integrated_data_science_practice"):
                badge["required_sections"].remove("S17")
        self.assertLessEqual({("reliable_automation_development", "selector_resilience"),
                              ("integrated_automation_engineering_practice", "selector_resilience"),
                              ("responsible_machine_learning_evaluation", "leakage_prevention"),
                              ("integrated_data_science_practice", "leakage_prevention")},
                             untaught_competencies(broken))
        renamed = copy.deepcopy(self.catalog)
        rag = next(b for b in renamed["badges"] if b["badge_id"] == "applied_rag_llm_service_development")
        rag["name"] = "Applied RAG and LLM Service Development"
        self.assertIn(("applied_rag_llm_service_development", r"\bRAG\b"), untaught_names(renamed))

    def test_the_threshold_separates_teaching_from_mentioning(self):
        """S23 teaches locators and S24 does not; S17 teaches leakage and S19 mentions it."""
        self.assertGreaterEqual(hits(COMPETENCY_TERMS["selector_resilience"], "S23"), TAUGHT_HITS)
        self.assertEqual(hits(COMPETENCY_TERMS["selector_resilience"], "S24"), 0)
        self.assertGreaterEqual(hits(COMPETENCY_TERMS["leakage_prevention"], "S17"), TAUGHT_HITS)
        self.assertLess(hits(COMPETENCY_TERMS["leakage_prevention"], "S19"), TAUGHT_HITS)

    def test_every_capstone_credential_states_the_per_project_gate(self):
        """The engine takes the lowest project score; each capstone's rules must say so."""
        badges = {b["badge_id"]: b for b in self.catalog["badges"]}
        for bid in CAPSTONES:
            gates = [g["gate_id"] for g in badges[bid]["scoring_rules"]["gates"]]
            self.assertIn("per_project_floor", gates, bid)
            self.assertNotIn("promedio", badges[bid]["public_claim"], bid)


if __name__ == "__main__":
    unittest.main()
