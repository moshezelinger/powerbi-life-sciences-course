"""Checks the Power Query cleaning of the Portal 2 exam from the .pbix files themselves.

    pip install pbixray
    python check_pbix_cleaning.py FOLDER_WITH_PBIX

Prints one row per file. Keep the files and the output outside the repository: they belong to students.
Points follow grading/assignments/portal-exam-2.md; the teacher decides.
"""
import pathlib
import sys

import pandas as pd

HEADERS = {"id": ("מזהה לכידה", "recordID"), "month": ("חודש", "month"), "period": ("סבב", "period"), "species": ("מין", "species")}
NAMES = {"A": {"PP": "עכבר הכיס המדברי", "RM": "עכבר הקציר המערבי"}, "B": {"PB": "עכבר הכיס של ביילי", "DO": "חולדת הקנגורו של אורד"}}
CODES = {"PP", "RM", "PB", "DO", "DM", "OT", "PE", "NA"}
TOTAL, NEGATIVE, BLANK, NA_ROWS = 15120, 99, 541, 114


def find_columns(df):
    """Maps each role to a column: by header first, then by content when the student chose another name."""
    found = {r: next((c for c in df.columns if str(c).strip() in names), None) for r, names in HEADERS.items()}
    for c in df.columns:
        if c in found.values():
            continue
        text = df[c].astype("string").str.strip()
        num = pd.to_numeric(text, errors="coerce").dropna()
        if found["species"] is None and len(CODES & set(text.dropna().unique())) >= 4:
            found["species"] = c
        elif found["month"] is None and len(num) and num.between(1, 12).all() and num.nunique() == 12 and text.str.len().max() <= 4:
            found["month"] = c
        elif found["id"] is None and len(num) > 10000 and num.is_unique:
            found["id"] = c
        elif found["period"] is None and 100 <= num.nunique() <= 120 and num.abs().min() > 300:
            found["period"] = c
    return found


def analyze(df, form):
    """Returns {criterion: (points, maximum, what was seen)}. Points are None when the file cannot settle it."""
    col, out = find_columns(df), {}
    extra = len(df.columns) - sum(v is not None for v in col.values())
    off = extra + sum(v is None for v in col.values())
    out["ארבע עמודות"] = (3 if off == 0 else 2 if off == 1 else 0, 3, f"{len(df.columns)} עמודות")
    if col["period"] is None:
        out["סבב שלילי"] = (None, 3, "לא נמצאה עמודת סבב")
    else:
        n = int((pd.to_numeric(df[col["period"]].astype("string"), errors="coerce") < 0).sum())
        # Fewer rows than the negatives with a species (87) means part of them was really filtered out.
        out["סבב שלילי"] = ((3 if n == 0 else 0 if n >= NEGATIVE - 12 else 2), 3, f"נשארו {n}")
        if n == 0 and df[col["period"]].isna().any():
            out["סבב שלילי"] = (0, 3, "התא נוקה והשורה נשארה")
    if col["species"] is None:
        out["בלי מין"] = (None, 3, "לא נמצאה עמודת מין")
    else:
        sp = df[col["species"]].astype("string").str.strip()
        n, na = int((sp.isna() | (sp == "")).sum()), int((sp == "NA").sum())
        pts = (2 if na == 0 else 3) if n == 0 else 0 if n >= BLANK - 12 else 2
        out["בלי מין"] = (pts, 3, f"נשארו {n} ריקות" + ("" if na else ", NA הוסר או הוחלף"))
        if n == 0 and len(df) >= TOTAL - NEGATIVE:
            out["בלי מין"] = (0, 3, "התאים הריקים מולאו והשורות נשארו")
        want = NAMES.get(form)
        if want:
            ok = sum(not (sp == c).any() and (sp == n_).any() for c, n_ in want.items())
            out["שמות מינים"] = (ok, 2, f"{ok} מתוך 2 הוחלפו")
    named = sum(col[r] is not None and str(col[r]).strip() == HEADERS[r][0] for r in HEADERS)
    out["שמות עמודות"] = (2 if named == 4 else 1 if named >= 2 else 0, 2, f"{named} מתוך 4")
    bad = sum(v is not None and not pd.api.types.is_string_dtype(df[v]) for v in col.values())
    out["סוג נתונים"] = (None if not any(col.values()) else 2 if bad == 0 else 1 if bad == 1 else None, 2, "הכול Text" if bad == 0 else f"{bad} עמודות לא Text")
    return out


def main_table(model):
    tables = [t for t in model.tables if not str(t).startswith(("DateTableTemplate", "LocalDateTable"))]
    return max((model.get_table(t) for t in tables), key=len)


def main(folder):
    from pbixray import PBIXRay
    files = sorted(pathlib.Path(folder).rglob("*.pbix"))
    if not files:
        sys.exit("לא נמצאו קובצי pbix")
    for f in files:
        form = "A" if "EX_A" in f.stem.upper() else "B" if "EX_B" in f.stem.upper() else None
        try:
            df = main_table(PBIXRay(str(f)))
            res = analyze(df, form)
        except Exception as e:  # one damaged file must not stop the class
            print(f"{f.stem}: לא נקרא ({type(e).__name__})")
            continue
        known = [v for v in res.values() if v[0] is not None]
        print(f"\n{f.stem}: {len(df):,} שורות, {sum(v[0] for v in known)} מתוך {sum(v[1] for v in known)}")
        for k, (p, m, why) in res.items():
            print(f"  {k}: {'לבדוק' if p is None else p} מתוך {m} ({why})")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
