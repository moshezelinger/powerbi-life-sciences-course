import importlib.util
import pathlib

import pytest

pd = pytest.importorskip("pandas")
pytest.importorskip("openpyxl")
ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("cleaning", ROOT / "grading/tools/check_pbix_cleaning.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


@pytest.fixture(scope="module")
def raw():
    d = pd.read_excel(ROOT / "project/claude/הכנה למבחן המעשי/Portal_rodents_2016_2026.xlsx", keep_default_na=False)
    return d


def student(d, neg=True, blank=True, na=False, text=True, hebrew=True, swap=True):
    d = d[["recordID", "month", "period", "species"]].copy()
    d["species"] = d.species.astype("string").replace("", pd.NA)
    if neg:
        d = d[d.period >= 0]
    if blank:
        d = d[d.species.notna()]
    if na:
        d = d[d.species != "NA"]
    if swap:
        d["species"] = d.species.replace(mod.NAMES["A"])
    if text:
        d = d.astype("string")
    if hebrew:
        d.columns = ["מזהה לכידה", "חודש", "סבב", "מין"]
    return d


def points(d, **k):
    return {c: v[0] for c, v in mod.analyze(student(d, **k), "A").items()}


def test_full_cleaning(raw):
    assert len(student(raw)) == 14492
    assert sum(points(raw).values()) == 15


@pytest.mark.parametrize("k,crit,pts", [
    ({"neg": False}, "סבב שלילי", 0), ({"blank": False}, "בלי מין", 0), ({"na": True}, "בלי מין", 2),
    ({"swap": False}, "שמות מינים", 0), ({"hebrew": False}, "שמות עמודות", 0)])
def test_one_fault_costs_only_its_criterion(raw, k, crit, pts):
    p = points(raw, **k)
    assert p.pop(crit) == pts
    assert p == {c: v for c, v in points(raw).items() if c != crit}


def test_no_cleaning(raw):
    p = points(raw, neg=False, blank=False)
    assert (p["סבב שלילי"], p["בלי מין"]) == (0, 0)


def test_cells_cleared_instead_of_rows_removed(raw):
    d = student(raw, neg=False, text=False)
    d["סבב"] = d["סבב"].where(d["סבב"] >= 0)
    assert mod.analyze(d, "A")["סבב שלילי"][0] == 0
    d = student(raw, blank=False)
    d["מין"] = d["מין"].fillna("אין")
    assert mod.analyze(d, "A")["בלי מין"][0] == 0


def test_numbers_are_left_to_the_teacher(raw):
    assert points(raw, text=False)["סוג נתונים"] is None


def test_other_header_names_are_recognized(raw):
    d = student(raw, swap=False)
    d.columns = ["א", "ב", "ג", "ד"]
    p = {c: v[0] for c, v in mod.analyze(d, "A").items()}
    assert (p["סבב שלילי"], p["בלי מין"], p["שמות עמודות"]) == (3, 3, 0)
