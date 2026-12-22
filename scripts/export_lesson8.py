"""Export lesson 8 as one portable HTML, with images and both CSV downloads.

The canonical lesson remains in the existing course report. The export uses a
separate storage key so opening it never modifies progress in the full course.
"""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APPS = ROOT / "project/claude/שבוע 1/אפליקציות"
SOURCE = APPS / "לתלמיד - דוח למידה PBI מס' 1.html"
DESTINATION = ROOT / "exports/lesson8.html"


def uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def export():
    text = SOURCE.read_text(encoding="utf-8")
    start = text.index("  var LESSONS = [")
    end = text.index("\n  ];", start)
    n8 = text.index("  n: 8,", start, end)
    object_start = text.rfind("{", start, n8)
    text = text[:start] + "  var LESSONS = [\n" + text[object_start:end] + text[end:]
    start = text.index("  var FILES = [")
    end = text.index("\n  ];", start)
    files = []
    for name in ("L08_FactCaptures.csv", "L08_DimSpecies.csv"):
        files.append({"name": name, "path": uri(APPS / "data" / name, "text/csv"),
                      "when": "שיעור 8", "meta": "קובץ הנתונים כלול בדף הזה."})
    text = text[:start] + "  var FILES = " + json.dumps(files, ensure_ascii=False) + ";" + text[end+5:]
    downloads = {item["name"]: item["path"] for item in files}
    text = text.replace('a.href = "data/" + f[0];', 'a.href = ' + json.dumps(downloads) + '[f[0]];')
    # Inline all lesson 8 images. Keep the original Microsoft attribution links.
    hero = APPS / "images/lesson8/portal-fieldwork.png"
    text = text.replace('images/lesson8/portal-fieldwork.png', uri(hero, 'image/png'))
    text = text.replace('images/lesson8/model-view-tables.png', uri(APPS / 'images/lesson8/model-view-tables.png', 'image/png'))
    images = {path.name: uri(path, "image/gif" if path.suffix == ".gif" else "image/png")
              for path in (APPS / "images/lesson8").iterdir()
              if path.suffix in (".png", ".gif") and path.name != hero.name}
    text = text.replace('img.src = "images/lesson8/" + s.image;', 'img.src = ' + json.dumps(images) + '[s.image];')
    text = text.replace('var KEY = "pbi-week1-student-v1";', 'var KEY = "pbi-lesson8-student-v1";')
    text = text.replace('var ORDER_KEY = "pbi-week1-choice-order-v1";', 'var ORDER_KEY = "pbi-lesson8-choice-order-v1";')
    text = text.replace('var REPORT = LESSONS.length + 1;', 'var REPORT = 9;')
    text = text.replace('order: {}, lesson: 1,', 'order: {}, lesson: 8,')
    text = text.replace('if (!s.lessonCount && s.lesson === 8) state.lesson = REPORT;', '')
    text = text.replace('LESSONS[state.lesson - 1]', 'LESSONS[0]')
    text = text.replace('var nx = ((n - 1 + d + REPORT) % REPORT) + 1;', 'var nx = n === 8 ? REPORT : 8;')
    text = text.replace('L.n + " מתוך " + LESSONS.length + ", "', 'L.n + ", "')
    text = text.replace('pager(L.n > 1 ? L.n - 1 : 0, "לשיעור " + (L.n - 1), L.n < LESSONS.length ? L.n + 1 : REPORT, L.n < LESSONS.length ? "לשיעור " + (L.n + 1) : "לסיכום כללי")', 'pager(0, "", REPORT, "לסיכום השיעור")')
    text = text.replace('pager(LESSONS.length, "לשיעור " + LESSONS.length, 0, "")', 'pager(8, "לשיעור 8", 0, "")')
    text = text.replace('Number(h.slice(1)) <= LESSONS.length', 'Number(h.slice(1)) === 8')
    text = text.replace('קורס Power BI, 8 שיעורים', 'קורס Power BI, שיעור 8')
    text = text.replace('<title>', '<title>שיעור 8, ')  # Retain course identity.
    text = text.replace('grid-template-columns: repeat(9, minmax(0, 1fr))', 'grid-template-columns: repeat(2, minmax(0, 1fr))')
    # The export is one lesson, so summary and toolbar labels use the singular.
    text = text.replace('כל השיעורים', 'שיעור 8').replace('סיכום כללי', 'סיכום השיעור')
    DESTINATION.parent.mkdir(exist_ok=True)
    DESTINATION.write_text(text, encoding="utf-8")
    print(f"{DESTINATION} ({DESTINATION.stat().st_size:,} bytes)")


if __name__ == "__main__":
    export()
