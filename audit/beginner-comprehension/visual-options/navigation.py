"""Validate navigation designs against the exact audited source paragraphs."""

import json


def anchor(section, block, paragraph):
    return f"{section}/B{block}/P{paragraph}"


def unique_pairs(pairs):
    result = {}
    for name, value in pairs:
        if name in result:
            raise ValueError(f"Duplicate JSON property: {name}")
        result[name] = value
    return result


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf8"), object_pairs_hook=unique_pairs)
    except (ValueError, OSError) as error:
        raise ValueError(f"{path}: {error}") from error


def text_field(value):
    return isinstance(value, str) and bool(value.strip())


def validate_pairs(location, field, pairs):
    if not isinstance(pairs, list) or not 2 <= len(pairs) <= 5:
        raise ValueError(f"{location}: {field} needs 2–5 items")
    for position, pair in enumerate(pairs, 1):
        if not isinstance(pair, list) or len(pair) != 2 or not all(map(text_field, pair)):
            raise ValueError(f"{location}: {field}[{position}] needs two non-empty strings")
    if len({label.casefold().strip() for label, _ in pairs}) != len(pairs):
        raise ValueError(f"{location}: {field} has duplicate labels")


def validate_design(location, design):
    fields = {"goal", "panels", "steps", "question", "answer"}
    if not isinstance(design, dict) or design.keys() != fields:
        raise ValueError(f"{location}: expected {sorted(fields)}")
    for field in ("goal", "question", "answer"):
        if not text_field(design[field]):
            raise ValueError(f"{location}: {field} must be non-empty text")
    for field in ("panels", "steps"):
        validate_pairs(location, field, design[field])


def validate_navigation(manifest, designs, entries):
    candidates = {}
    paragraphs = {anchor(row["section"], row["block"], row["paragraph"]): row["text"] for row in entries}
    for row in manifest:
        key = anchor(row["section"], row["block_position"], row["paragraph_one_based"])
        if key in candidates:
            raise ValueError(f"{key}: duplicate audit candidate")
        if paragraphs.get(key) != row["paragraph"]:
            raise ValueError(f"{key}: candidate is missing or its paragraph differs from the audited text")
        candidates[key] = row
    if len(candidates) != 48:
        raise ValueError(f"Audited navigation queue changed: expected 48, found {len(candidates)}")
    missing = candidates.keys() - designs.keys()
    unexpected = designs.keys() - candidates.keys()
    if missing or unexpected:
        raise ValueError(f"Navigation coverage mismatch: missing={sorted(missing)}, unexpected={sorted(unexpected)}")
    for key, design in designs.items():
        validate_design(key, design)
    return candidates
