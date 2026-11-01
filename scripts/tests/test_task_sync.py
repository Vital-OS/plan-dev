"""Task-Sync pro Klient: Pfad im Klienten-Ordner, Firestore-Dokument, Push und Pull (echtes `task`, temporäre DB, Firestore-Attrappe)."""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from fitness import plan_tasks as pt  # noqa: E402
from fitness import task_sync as ts  # noqa: E402


class FakeDoc:
    def __init__(self, id, data=None):
        self.id, self.data = id, data or {}


class FakeCollection:
    def __init__(self, store):
        self.store = store

    def document(self, id):
        return ("doc", id)

    def where(self, field, op, value):
        self.filter = (field, value)
        return self

    def stream(self):
        field, value = self.filter
        return [FakeDoc(i, d) for i, d in self.store.items() if d.get(field) == value]


class FakeBatch:
    def __init__(self, store):
        self.store, self.ops = store, []

    def set(self, ref, data):
        self.ops.append((ref[1], data))

    def commit(self):
        for id, data in self.ops:
            self.store[id] = data


class _Step:
    def __init__(self, col):
        self.col = col

    def document(self, name):
        return self

    def collection(self, name):
        return self.col


class FakeDb:
    """db.collection('fitness').document(uid).collection('tasks') mit einem gemeinsamen Speicher."""

    def __init__(self):
        self.store = {}
        self._col = FakeCollection(self.store)

    def collection(self, name):
        return _Step(self._col)

    def batch(self):
        return FakeBatch(self.store)


class TaskSyncTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="task-sync-"))
        self.runtime = self.tmp / "aos-fitness"
        self.klienten = self.tmp / "Klienten"
        (self.klienten / "jakob-stadler").mkdir(parents=True)
        (self.klienten / "jakob-stadler" / "client.json").write_text(json.dumps({"id": "jakob-stadler", "firebase_uid": "u1"}))
        self._old = pt.KLIENTEN_DIR
        pt.KLIENTEN_DIR = self.klienten
        self.addCleanup(setattr, pt, "KLIENTEN_DIR", self._old)
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def add_task(self, **fields):
        from tasklib import Task

        tw = pt._taskwarrior(self.runtime, "u1")
        task = Task(tw, **fields)
        task.save()
        return task

    def test_db_lives_in_the_client_folder_not_in_the_firestore_runtime(self):
        base = pt.task_base(self.runtime, "u1")
        self.assertEqual(base, self.klienten / "jakob-stadler" / "tw-data")
        self.assertNotIn(".aos", str(base))

    def test_unknown_uid_keeps_the_old_location(self):
        self.assertEqual(pt.task_base(self.runtime, "ohne-ordner"), self.runtime / "users" / "ohne-ordner" / "taskwarrior")

    def test_existing_db_is_moved_once_into_the_client_folder(self):
        old = self.runtime / "users" / "u1" / "taskwarrior"
        (old / "data").mkdir(parents=True)
        (old / "data" / "marker").write_text("x")
        base = pt.task_base(self.runtime, "u1")
        self.assertTrue((base / "data" / "marker").exists())
        self.assertFalse(old.exists())

    def test_rc_keeps_foreign_uda_lines(self):
        rc = self.klienten / "jakob-stadler" / "tw-data" / "taskrc"
        rc.parent.mkdir(parents=True)
        rc.write_text("uda.domain.type=string\nuda.domain.label=Domain\n")
        pt._taskwarrior(self.runtime, "u1")
        text = rc.read_text()
        self.assertIn("uda.domain.type=string", text)
        self.assertIn("uda.occkey.type=string", text)
        self.assertEqual(text.count("data.location="), 1)

    def test_push_is_a_dry_run_without_yes_and_writes_documents_with_yes(self):
        task = self.add_task(description="Push · PPL", project="fitness.plan", tags={"fitness"})
        db = FakeDb()
        dry = ts.push("u1", self.runtime, db=db)
        self.assertEqual((dry["tasks"], dry["written"], dry["dry_run"]), (1, 0, True))
        self.assertEqual(db.store, {})
        done = ts.push("u1", self.runtime, db=db, yes=True)
        self.assertEqual(done["written"], 1)
        doc = db.store[str(task["uuid"])]
        self.assertEqual((doc["description"], doc["status"], doc["project"]), ("Push · PPL", "pending", "fitness.plan"))
        self.assertIn("synced_at", doc)

    def test_pull_completes_only_what_was_completed_on_the_phone(self):
        a = self.add_task(description="A")
        b = self.add_task(description="B")
        db = FakeDb()
        db.store[str(a["uuid"])] = {"status": "completed"}
        db.store[str(b["uuid"])] = {"status": "pending"}
        dry = ts.pull("u1", self.runtime, db=db)
        self.assertEqual((dry["completed_on_phone"], dry["applied"]), (1, 0))
        applied = ts.pull("u1", self.runtime, db=db, yes=True)
        self.assertEqual(applied["applied"], 1)
        tw = pt._taskwarrior(self.runtime, "u1")
        states = {t["description"]: t["status"] for t in tw.tasks.all()}
        self.assertEqual(states, {"A": "completed", "B": "pending"})


if __name__ == "__main__":
    unittest.main()
