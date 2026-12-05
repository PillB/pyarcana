"""Assign offline sessions and score completed responses without the arm."""
import argparse
import csv
import json
import re
import secrets
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ITEMS = json.loads((HERE / "items.json").read_text(encoding="utf8"))
PRIMARY = ("types", "alias", "absence")
EXPLORATORY = ("policy", "priority")
CODE = re.compile(r"([A-F0-9]{10})-([TV])-([AB])")


def allocate(args):
    if args.count <= 0 or args.count % 4:
        raise ValueError("Use complete blocks of four per baseline stratum")
    random = secrets.SystemRandom()
    used = set()
    with args.output.open("x", newline="", encoding="utf8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["code", "stratum"])
        for _ in range(args.count // 4):
            labels = ["T-A", "T-B", "V-A", "V-B"]
            random.shuffle(labels)
            for label in labels:
                identifier = secrets.token_hex(5).upper()
                while identifier in used:
                    identifier = secrets.token_hex(5).upper()
                used.add(identifier)
                writer.writerow([f"{identifier}-{label}", args.stratum])


def score_record(record):
    if record.get("version") != 1 or "arm" in record:
        raise ValueError("Invalid protocol version or unblinded response")
    identifier = record.get("id", "")
    phase, form = record.get("phase"), record.get("form")
    if not re.fullmatch(r"[A-F0-9]{10}", identifier) or phase not in {"immediate", "delayed"} or form not in ITEMS:
        raise ValueError("Invalid ID, phase, or form")
    end = datetime.fromisoformat(record["endedAt"].replace("Z", "+00:00"))
    if end.tzinfo is None:
        raise ValueError("Timestamp requires timezone")
    expected = {item["id"]: item["correct"] for item in ITEMS[form]}
    answers = record["answers"]
    if set(answers) != set(expected) or any(type(value) is not int or value not in range(5) for value in answers.values()):
        raise ValueError("Every item requires an answer index 0–3 or explicit omission 4")
    scored = {key: int(answers[key] == answer) for key, answer in expected.items()}
    return {
        "id": identifier, "phase": phase, "form": form, "endedAt": end.isoformat(),
        "primary_all_3": int(all(scored[key] for key in PRIMARY)),
        "curated_total": sum(scored[key] for key in PRIMARY),
        "automatic_total": sum(scored[key] for key in EXPLORATORY),
        "omitted": sum(value == 4 for value in answers.values()),
    }


def read_scores(paths):
    results = {}
    for path in paths:
        try:
            score = score_record(json.loads(path.read_text(encoding="utf8")))
            key = (score["id"], score["phase"])
            if key in results:
                raise ValueError(f"Duplicate ID and phase: {key}")
            results[key] = score
        except (OSError, KeyError, TypeError, ValueError) as error:
            raise ValueError(f"{path}: {error}") from error
    return results


def masked(args):
    scores = read_scores(args.responses)
    print(json.dumps(list(scores.values()), indent=2))


def summarize(args):
    scores = read_scores(args.responses)
    enrolled = {}
    with args.enrolled.open(newline="", encoding="utf8") as handle:
        for row in csv.DictReader(handle):
            match = CODE.fullmatch(row["code"])
            if not match or match[1] in enrolled:
                raise ValueError("Invalid or duplicate code in enrolled roster")
            enrolled[match[1]] = (match[2], match[3])
    counts = Counter()
    for (identifier, phase), score in scores.items():
        if identifier not in enrolled:
            raise ValueError(f"Response ID absent from enrolled roster: {identifier}")
        arm, form = enrolled[identifier]
        expected = form if phase == "immediate" else {"A": "B", "B": "A"}[form]
        if score["form"] != expected:
            raise ValueError(f"Wrong parallel form for {identifier}/{phase}: expected {expected}")
        if phase == "delayed":
            prior = scores.get((identifier, "immediate"))
            interval = (
                datetime.fromisoformat(score["endedAt"]) - datetime.fromisoformat(prior["endedAt"])
            ).total_seconds() / 86400 if prior else None
            if interval is None or not 6 <= interval <= 8:
                counts[arm, phase, "outside_window"] += 1
                continue
        counts[arm, phase, "observed"] += 1
        counts[arm, phase, "win"] += score["primary_all_3"]
    result = {}
    for arm in ("T", "V"):
        n = sum(assigned == arm for assigned, _ in enrolled.values())
        result[arm] = {}
        for phase in ("immediate", "delayed"):
            observed = counts[arm, phase, "observed"]
            successes = counts[arm, phase, "win"]
            result[arm][phase] = {
                "assigned": n, "observed": observed, "successes": successes,
                "missing": n - observed, "outside_window": counts[arm, phase, "outside_window"],
                "observed_rate": successes / observed if observed else None,
                "missing_data_bounds": [successes / n, (successes + n - observed) / n] if n else None,
            }
    print(json.dumps(result, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True)
    command = commands.add_parser("allocate")
    command.add_argument("count", type=int)
    command.add_argument("stratum")
    command.add_argument("output", type=Path)
    command.set_defaults(run=allocate)
    command = commands.add_parser("score")
    command.add_argument("responses", nargs="+", type=Path)
    command.set_defaults(run=masked)
    command = commands.add_parser("summarize")
    command.add_argument("enrolled", type=Path)
    command.add_argument("responses", nargs="+", type=Path)
    command.set_defaults(run=summarize)
    args = parser.parse_args()
    try:
        args.run(args)
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(2, f"REFUSED: {error}\n")


if __name__ == "__main__":
    main()
