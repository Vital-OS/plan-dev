#!/usr/bin/env python3
"""Dependabot-Config: schedule.time muss ein String sein, Verzeichnisse müssen existieren.

YAML 1.1 (so liest Dependabot) wertet ein unquotiertes 07:00 als Sexagesimal-Integer.
Neuere PyYAML lässt dasselbe Token als String stehen. Deshalb zählt ein plain
geschriebenes Sexagesimal hier als Integer, unabhängig vom lokalen PyYAML.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

import yaml
from yaml.nodes import MappingNode, ScalarNode, SequenceNode

ROOT = Path(__file__).resolve().parents[2]
CFG = ROOT / ".github" / "dependabot.yml"
SEXAGESIMAL = re.compile(r"^[-+]?[0-9][0-9_]*(:[0-5]?[0-9])+$")


def scalar_string(node: ScalarNode, label: str, errors: list[str]) -> str | None:
    plain_sexagesimal = node.style is None and SEXAGESIMAL.match(node.value or "")
    if node.tag == "tag:yaml.org,2002:int" or plain_sexagesimal or not isinstance(node.value, str):
        errors.append(f"{label} ist kein String (YAML 1.1 liest unquotiertes HH:MM als Integer). Erwartet z. B. '07:00'.")
        return None
    return node.value


def mapping_get(node: MappingNode, key: str):
    for k, v in node.value:
        if isinstance(k, ScalarNode) and k.value == key:
            return v
    return None


def main() -> int:
    if not CFG.is_file():
        print(f"fehlt: {CFG}", file=sys.stderr)
        return 1
    root = yaml.compose(CFG.read_text())
    if not isinstance(root, MappingNode):
        print("dependabot.yml ist kein Mapping", file=sys.stderr)
        return 1
    updates = mapping_get(root, "updates")
    if not isinstance(updates, SequenceNode):
        print("updates fehlt", file=sys.stderr)
        return 1

    errors: list[str] = []
    for i, upd in enumerate(updates.value):
        if not isinstance(upd, MappingNode):
            errors.append(f"updates[{i}] ist kein Mapping")
            continue
        schedule = mapping_get(upd, "schedule")
        if isinstance(schedule, MappingNode):
            time_node = mapping_get(schedule, "time")
            if isinstance(time_node, ScalarNode):
                scalar_string(time_node, f"updates[{i}].schedule.time", errors)
            elif time_node is not None:
                errors.append(f"updates[{i}].schedule.time ist kein Skalar")
        dirs: list[str] = []
        one = mapping_get(upd, "directory")
        if isinstance(one, ScalarNode) and isinstance(one.value, str):
            dirs.append(one.value)
        many = mapping_get(upd, "directories")
        if isinstance(many, SequenceNode):
            for item in many.value:
                if isinstance(item, ScalarNode) and isinstance(item.value, str):
                    dirs.append(item.value)
        for d in dirs:
            rel = d.strip("/") or "."
            path = ROOT / rel
            if not path.is_dir():
                errors.append(f"updates[{i}] directory {d!r} existiert nicht")

    if errors:
        for err in errors:
            print(err, file=sys.stderr)
        return 1
    print(f"dependabot.yml ok ({len(updates.value)} updates)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
