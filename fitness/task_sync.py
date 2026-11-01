"""Task-Sync pro Klient: Taskwarrior-DB des Klienten ↔ Firestore ``fitness/<uid>/tasks/<uuid>``.

So sieht das Handy die Tasks getrennt pro Klient. Die Regeln (Firestore-Regeln: ``fitness/{uid}/**``, Besitzer und Coach):

  push   lokal → Firestore. Lokal gewinnt: jeder Task der Klienten-DB wird als Dokument geschrieben (auch erledigte und
         gelöschte, damit der Stand am Handy stimmt).
  pull   Firestore → lokal, nur Erledigt: Wurde ein Task am Handy erledigt (``status == completed``), wird er lokal mit
         ``task done`` abgeschlossen. Alles andere (Text, Fälligkeit, Löschen) ändert das Handy nicht.

Geschrieben wird nur mit ``--yes``; ohne läuft ein Probelauf, der nur zählt.

  python -m fitness.task_sync push <uid> [--yes]
  python -m fitness.task_sync pull <uid> [--yes]
"""
from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import Any

import typer
from loguru import logger

from fitness import plan_tasks

UDA_FIELDS = ("occkey", "planid", "routineid", "workoutid", "domain", "alphatype", "domino_door")
BATCH = 400

app = typer.Typer(help="Task-DB eines Klienten mit Firestore abgleichen (fitness/<uid>/tasks).")


def _iso(value) -> str | None:
    return value.isoformat() if value else None


def build_doc(task) -> dict[str, Any]:
    """Firestore-Dokument eines Tasks (Schlüssel: seine UUID)."""
    raw = dict(getattr(task, "_data", {}) or {})
    doc: dict[str, Any] = {
        "uuid": str(task["uuid"]),
        "description": task["description"],
        "status": task["status"],
        "project": task["project"],
        "tags": sorted(task["tags"] or []),
        "due": _iso(task["due"]),
        "scheduled": _iso(task["scheduled"]),
        "end": _iso(task["end"]),
        "entry": _iso(task["entry"]),
        "annotations": [getattr(a, "description", str(a)) for a in (task["annotations"] or [])],
    }
    for key in UDA_FIELDS:
        if raw.get(key):
            doc[key] = raw[key]
    return doc


def _collection(db, uid: str):
    return db.collection("fitness").document(uid).collection("tasks")


def _db(db):
    if db is not None:
        return db
    from fitness.firestore._db import get_db

    return get_db()


def push(uid: str, runtime: Path, db=None, yes: bool = False) -> dict[str, Any]:
    """Alle Tasks der Klienten-DB nach Firestore schreiben. Ohne ``yes`` nur zählen."""
    tw = plan_tasks._taskwarrior(runtime, uid)
    docs = [build_doc(t) for t in tw.tasks.all()]
    report: dict[str, Any] = {"tasks": len(docs), "written": 0, "dry_run": not yes}
    if not yes or not docs:
        return report
    db = _db(db)
    col = _collection(db, uid)
    stamp = datetime.now().astimezone().isoformat(timespec="seconds")
    batch, pending = db.batch(), 0
    for doc in docs:
        batch.set(col.document(doc["uuid"]), {**doc, "synced_at": stamp})
        pending += 1
        if pending == BATCH:
            batch.commit()
            batch, pending = db.batch(), 0
    if pending:
        batch.commit()
    report["written"] = len(docs)
    logger.info("task_sync push {} {}", uid, report)
    return report


def pull(uid: str, runtime: Path, db=None, yes: bool = False) -> dict[str, Any]:
    """Am Handy erledigte Tasks lokal abschließen. Ohne ``yes`` nur zählen (Lesen aus Firestore bleibt)."""
    tw = plan_tasks._taskwarrior(runtime, uid)
    local = {str(t["uuid"]): t for t in tw.tasks.pending()}
    db = _db(db)
    done_remote = [doc.id for doc in _collection(db, uid).where("status", "==", "completed").stream()]
    todo = [uuid for uuid in done_remote if uuid in local]
    if yes:
        for uuid in todo:
            local[uuid].done()
    report = {"completed_on_phone": len(todo), "applied": len(todo) if yes else 0, "dry_run": not yes}
    logger.info("task_sync pull {} {}", uid, report)
    return report


RUNTIME_OPTION = typer.Option(Path.home() / ".aos" / "fitness", help="Runtime-Wurzel")
YES_OPTION = typer.Option(False, "--yes", help="Wirklich schreiben (ohne: Probelauf)")


@app.command("push")
def cli_push(uid: str, runtime: Path = RUNTIME_OPTION, yes: bool = YES_OPTION):
    """Tasks der Klienten-DB nach Firestore schreiben."""
    typer.echo(json.dumps(push(uid, runtime, yes=yes)))


@app.command("pull")
def cli_pull(uid: str, runtime: Path = RUNTIME_OPTION, yes: bool = YES_OPTION):
    """Am Handy erledigte Tasks lokal abschließen."""
    typer.echo(json.dumps(pull(uid, runtime, yes=yes)))


if __name__ == "__main__":
    app()
