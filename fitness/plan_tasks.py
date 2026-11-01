"""Taskwarrior als Task-DB pro Klient: geplante Plan-Einheiten (Vorkommen) als Tasks.

Quelle ist der lokale Runtime-Stand (Makrozyklen + Workouts unter ~/.aos/fitness/users/<uid>/),
Ziel eine eigene Taskwarrior-DB je Klient: ~/.local/Klienten/<klient-id>/tw-data/ (der Klient wird über die
``firebase_uid`` in ``client.json`` gefunden; ~/.aos/fitness wird nach Firestore gepusht, die DB gehört nicht dorthin).
Ohne Klienten-Ordner bleibt der bisherige Ort ~/.aos/fitness/users/<uid>/taskwarrior/. Einseitig
(lokal → Taskwarrior), idempotent. Der Abgleich mit Firestore steht in ``fitness/task_sync.py``. Die Vorkommen-Logik spiegelt
src/views/Plan/lib/occurrences.js (±1-Tag-Fenster, Offenes bleibt offen, Nachholen).

  scheduled = Vortag 00:00 · due = Plantag 23:59 · erledigt = `task done` mit Abschlusszeit
  UDAs: occkey (Plan:Einheit:Datum, Schlüssel), planid, routineid, workoutid
"""
from __future__ import annotations

import json
import os
import shutil
from datetime import date, datetime, time, timedelta
from pathlib import Path
from typing import Any

import typer
from loguru import logger

WINDOW = 1
BACKLOG_DAYS = 28
PROJECT = "fitness.plan"
TAGS = {"fitness", "plan"}

KLIENTEN_DIR = Path(os.environ.get("KLIENTEN_DIR", Path.home() / ".local" / "Klienten"))
PLAN_UDAS = ("occkey", "planid", "routineid", "workoutid")

app = typer.Typer(help="Plan-Einheiten eines Klienten nach Taskwarrior synchronisieren.")


def _read(path: Path) -> Any:
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return None


def _local_day(value: str) -> date:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone().date()


def _is_finished(w: dict[str, Any]) -> bool:
    return bool(w.get("finished_at")) and w.get("sessionState") != "work"


def _matches(routine: dict[str, Any], w: dict[str, Any]) -> bool:
    if w.get("sourcePlanRoutineId"):
        return w["sourcePlanRoutineId"] == routine.get("id")
    return bool(routine.get("sourceTemplateId")) and w.get("routine_id") == routine["sourceTemplateId"]


def status_for(offset: int, done: bool) -> str:
    """offset = heute − Plantag."""
    if done:
        return "done"
    if offset < -WINDOW:
        return "upcoming"
    if offset == -WINDOW:
        return "scheduled"
    if offset == 0:
        return "due"
    return "overdue"


def occurrences(routines: list[dict[str, Any]], workouts: list[dict[str, Any]], today: date, since: date | None = None) -> list[dict[str, Any]]:
    """Vorkommen von `since` (sonst heute − 28 Tage) bis morgen, mit Zuordnung der Abschlüsse."""
    floor = since or today - timedelta(days=BACKLOG_DAYS)
    last = today + timedelta(days=WINDOW)
    out: list[dict[str, Any]] = []
    for routine in routines:
        weekdays = routine.get("weekdays") or []
        if not weekdays:
            continue
        lst, d = [], floor - timedelta(days=2 * WINDOW)
        while d <= last + timedelta(days=2 * WINDOW):
            if d.weekday() in weekdays:
                lst.append({"routine": routine, "date": d, "doneAt": None, "workoutId": None})
            d += timedelta(days=1)
        finished = sorted((w for w in workouts if _is_finished(w) and _matches(routine, w)), key=lambda w: w["finished_at"])
        for w in finished:
            wd = _local_day(w["finished_at"])
            occ = next((o for o in lst if not o["doneAt"] and abs((wd - o["date"]).days) <= WINDOW), None)
            if not occ:  # Nachholen: ältestes offenes Vorkommen vor dem Fenster
                occ = next((o for o in lst if not o["doneAt"] and (wd - o["date"]).days > WINDOW), None)
            if occ:
                occ["doneAt"], occ["workoutId"] = w["finished_at"], w.get("id")
        for o in lst:
            if floor <= o["date"] <= last:
                o["offset"] = (today - o["date"]).days
                o["status"] = status_for(o["offset"], bool(o["doneAt"]))
                out.append(o)
    return sorted(out, key=lambda o: o["date"])


def _published_plans(runtime: Path, uid: str) -> list[dict[str, Any]]:
    plans = []
    for f in sorted((runtime / "users" / uid / "macrocycles").glob("*.json")):
        m = _read(f)
        if m and m.get("status") == "published" and m.get("published"):
            plans.append(m)
    return plans


def desired(runtime: Path, uid: str, today: date) -> dict[str, dict[str, Any]]:
    workouts = _read(runtime / "users" / uid / "workouts.json") or []
    want: dict[str, dict[str, Any]] = {}
    for m in _published_plans(runtime, uid):
        since = None
        if m.get("publishedAt"):
            try:
                since = _local_day(m["publishedAt"])
            except ValueError:
                since = None
        snap = m["published"]
        for o in occurrences(snap.get("routines") or [], workouts, today, since):
            r = o["routine"]
            key = f"{m['id']}:{r.get('id')}:{o['date'].isoformat()}"
            want[key] = {**o, "key": key, "planId": m["id"], "planName": snap.get("name") or m.get("name") or "Plan", "version": m.get("headVersion")}
    return want


def client_dir(uid: str) -> Path | None:
    """Klienten-Ordner (~/.local/Klienten/<id>) zur firebase_uid, None wenn es keinen gibt."""
    for cj in sorted(KLIENTEN_DIR.glob("*/client.json")):
        try:
            if json.loads(cj.read_text("utf-8")).get("firebase_uid") == uid:
                return cj.parent
        except (OSError, ValueError):
            continue
    return None


def task_base(runtime: Path, uid: str) -> Path:
    """Ordner der Task-DB eines Klienten: ``<Klienten-Ordner>/tw-data``. Eine bestehende DB am alten Ort
    (``<runtime>/users/<uid>/taskwarrior``) wird einmalig dorthin verschoben. Ohne Klienten-Ordner bleibt der alte Ort."""
    old = runtime / "users" / uid / "taskwarrior"
    folder = client_dir(uid)
    if folder is None:
        return old
    new = folder / "tw-data"
    if old.exists() and not new.exists():
        shutil.move(str(old), str(new))
    return new


def _write_rc(rc: Path, data: Path) -> None:
    """taskrc anlegen bzw. ergänzen: eigene Zeilen (z. B. die UDAs der aos-Maps) bleiben erhalten."""
    keep = [line for line in (rc.read_text("utf-8").splitlines() if rc.exists() else [])
            if line.strip() and not line.startswith("data.location=")]
    wanted = ["confirmation=off", "verbose=nothing", "hooks=off"]
    for name in PLAN_UDAS:
        wanted += [f"uda.{name}.type=string", f"uda.{name}.label={name}"]
    lines = [f"data.location={data}", *keep, *[line for line in wanted if line not in keep]]
    rc.write_text("\n".join(lines) + "\n")


def _taskwarrior(runtime: Path, uid: str):
    from tasklib import TaskWarrior

    base = task_base(runtime, uid)
    (base / "data").mkdir(parents=True, exist_ok=True)
    rc = base / "taskrc"
    _write_rc(rc, base / "data")
    return TaskWarrior(data_location=str(base / "data"), create=True, taskrc_location=str(rc))


def _at(d: date, t: time) -> datetime:
    return datetime.combine(d, t).astimezone()


def sync(uid: str, runtime: Path, now: datetime | None = None) -> dict[str, int]:
    """Gleicht die Taskwarrior-DB des Klienten mit den Vorkommen ab. Gibt Zähler zurück."""
    from tasklib import Task

    today = (now or datetime.now().astimezone()).astimezone().date()
    want = desired(runtime, uid, today)
    tw = _taskwarrior(runtime, uid)
    existing: dict[str, Any] = {}
    for t in tw.tasks.all():
        if t["occkey"] and t["status"] != "deleted":
            existing[t["occkey"]] = t
    report = {"created": 0, "updated": 0, "completed": 0, "deleted": 0}
    for key, o in want.items():
        desc = f"{o['routine'].get('label') or 'Einheit'} · {o['planName']}" + (f" (v{o['version']})" if o.get("version") else "")
        task = existing.get(key)
        if task is None:
            if o["status"] == "done" and o["date"] < today - timedelta(days=WINDOW):
                continue  # alte, bereits erledigte Vorkommen nicht nachträglich anlegen
            task = Task(tw, description=desc, project=PROJECT, tags=TAGS)
            task["occkey"], task["planid"], task["routineid"] = key, o["planId"], str(o["routine"].get("id") or "")
            task["scheduled"] = _at(o["date"] - timedelta(days=WINDOW), time.min)
            task["due"] = _at(o["date"], time(23, 59))
            task.save()
            report["created"] += 1
        elif task["description"] != desc:
            task["description"] = desc
            task.save()
            report["updated"] += 1
        if o["status"] == "done" and task["status"] == "pending":
            task["workoutid"] = str(o.get("workoutId") or "")
            task.save()
            task.done()
            report["completed"] += 1
    for key, task in existing.items():
        if key not in want and task["status"] == "pending":
            task.delete()
            report["deleted"] += 1
    logger.info("plan_tasks {} {}", uid, report)
    return report


def pending(uid: str, runtime: Path) -> list[dict[str, Any]]:
    tw = _taskwarrior(runtime, uid)
    return [
        {"description": t["description"], "due": t["due"].isoformat() if t["due"] else None, "scheduled": t["scheduled"].isoformat() if t["scheduled"] else None, "occkey": t["occkey"]}
        for t in tw.tasks.pending()
    ]


@app.command("sync")
def cli_sync(uid: str, runtime: Path = typer.Option(Path.home() / ".aos" / "fitness", help="Runtime-Wurzel")):
    """Vorkommen von UID als Taskwarrior-Tasks abgleichen."""
    typer.echo(json.dumps(sync(uid, runtime)))


@app.command("pending")
def cli_pending(uid: str, runtime: Path = typer.Option(Path.home() / ".aos" / "fitness", help="Runtime-Wurzel")):
    """Offene Tasks der Klienten-DB anzeigen."""
    for t in pending(uid, runtime):
        typer.echo(f"{t['due'] or '-':26} {t['description']}")


if __name__ == "__main__":
    app()
