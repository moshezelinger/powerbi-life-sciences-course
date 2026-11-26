#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
similarity_check.py: איתור דמיון חשוד בין הגשות של תלמידים (טקסט וצילומי מסך).

מה הוא בודק:
  1. טקסט: רצפי מילים זהים בין שני תלמידים, אחרי שמסירים שורות תבנית וצירופים שמופיעים אצל הרבה תלמידים
     (למשל ניסוח מהרמזים באפליקציה). מספרים נכונים זהים (15,120 או 14,492) לא נחשבים דמיון.
  2. צילומי מסך נפרדים או מוטמעים ב-Word: קבצים זהים או פיקסלים זהים אצל תלמידים שונים.

הוא מסמן חשד, ולא קובע העתקה. ההחלטה בידי המורה. בכיתה עובדים בזוגות בחלק מהצעדים.

מבנה התיקייה: תיקיות Moodle לכל תלמיד, גם בתוך תיקיות קבוצה. זהות ההגשה נשמרת במפתח.
בלי מזהה Moodle משתמשים בנתיב תיקיית התלמיד, ולא בתיקיית הקבוצה העליונה. יש לבדוק את רשימת השיוכים בדוח.

שימוש:
  python3 similarity_check.py תיקיית_ההגשות [תיקיית_פלט]
כותב similarity_report.md ו-similarity_report.json. Python 3; Pillow מאפשר השוואת פיקסלים.
בלי Pillow עדיין משווים בתים ומדווחים על המגבלה. חיתוך, שינוי גודל או שם קובץ חדש בתוך התמונה
דורשים גם התבוננות של המודל; אי-זיהוי אוטומטי אינו הוכחת מקוריות. אין לכלי סמכות לקבוע ניקוד.
"""
import difflib
import hashlib
import html
import json
import os
import re
import sys
import zipfile
import io
from html.parser import HTMLParser
try:
    from PIL import Image
except ImportError:
    Image = None

IMG_EXT = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp"}
TEXT_EXT = {".txt", ".md", ".html", ".htm", ".docx"}
SKIP_NAMES = {"similarity_report.md", "similarity_report.json", "grades.csv", "class_summary.md", "scores.json"}
MIN_WORDS = 25          # פחות מזה: קצר מדי להשוואה
SHINGLE = 5             # אורך צירוף מילים
STRONG_RUN, MEDIUM_RUN = 15, 8
STRONG_SHARED, MEDIUM_SHARED = 10, 3

NIQQUD = re.compile("[֑-ׇ]")
NONWORD = re.compile(r"[^\w֐-׿]+", re.U)
MOODLE_NAME = re.compile(r"^(.*?)_\d+_assignsubmission.*$")


class _Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, d):
        self.parts.append(d)

    def handle_starttag(self, tag, attrs):
        if tag in ("br", "p", "div", "li", "tr", "h1", "h2", "h3"):
            self.parts.append("\n")


def read_text(path):
    ext = os.path.splitext(path)[1].lower()
    try:
        if ext == ".docx":
            with zipfile.ZipFile(path) as z:
                xml = z.read("word/document.xml").decode("utf-8", "ignore")
            xml = re.sub(r"</w:p>", "\n", xml)
            return html.unescape(re.sub(r"<[^>]+>", "", xml))
        raw = open(path, encoding="utf-8", errors="ignore").read()
        if ext in (".html", ".htm"):
            p = _Text()
            p.feed(raw)
            return html.unescape("".join(p.parts))
        return raw
    except Exception:
        return ""


def norm_line(line):
    return " ".join(NONWORD.sub(" ", NIQQUD.sub("", line)).lower().split())


def student_key(root, path):
    rel = os.path.relpath(path, root)
    parts = rel.split(os.sep)
    for part in reversed(parts[:-1]):
        if MOODLE_NAME.match(part):
            return part.strip()
    root_name = os.path.basename(os.path.normpath(root))
    if MOODLE_NAME.match(root_name):
        return root_name
    if len(parts) > 1:
        return os.path.join(*parts[:-1])
    return os.path.splitext(parts[0])[0].strip()


def image_record(path, data, member=None):
    result = {"source": path + ("!" + member if member else ""), "path": path, "member": member,
              "sha256": hashlib.sha256(data).hexdigest(), "pixel_sha256": None}
    if Image is not None:
        try:
            with Image.open(io.BytesIO(data)) as source:
                im = source.convert("RGBA")
                result["pixel_sha256"] = hashlib.sha256(str(im.size).encode() + im.tobytes()).hexdigest()
        except Exception as exc:
            result["decode_error"] = str(exc)
    return result


def collect(root, outdir):
    students = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and os.path.abspath(os.path.join(dirpath, d)) != os.path.abspath(outdir)]
        for fn in filenames:
            if fn in SKIP_NAMES or fn.startswith("."):
                continue
            path = os.path.join(dirpath, fn)
            ext = os.path.splitext(fn)[1].lower()
            if ext not in IMG_EXT and ext not in TEXT_EXT:
                continue
            if ext in TEXT_EXT and dirpath == root and fn.lower().endswith(".md") and "מחוון" in fn:
                continue
            key = student_key(root, path)
            s = students.setdefault(key, {"text": [], "images": [], "unread": []})
            if ext in IMG_EXT:
                try:
                    with open(path, "rb") as f:
                        s["images"].append(image_record(path, f.read()))
                except OSError:
                    s["unread"].append(path)
            else:
                t = read_text(path)
                (s["text"] if t.strip() else s["unread"]).append((path, t))
                if ext == ".docx":
                    try:
                        with zipfile.ZipFile(path) as package:
                            for member in package.namelist():
                                if member.startswith("word/media/") and not member.endswith("/"):
                                    s["images"].append(image_record(path, package.read(member), member))
                        # An image-only Word file is readable, just without written answers.
                        if not t and (path, t) in s["unread"]:
                            s["unread"].remove((path, t))
                    except (OSError, zipfile.BadZipFile):
                        s["unread"].append(path)
    return students


def words_of(lines):
    return [w for l in lines for w in l.split()]


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    root = os.path.abspath(argv[1])
    outdir = os.path.abspath(argv[2]) if len(argv) > 2 else root
    os.makedirs(outdir, exist_ok=True)
    students = collect(root, outdir)
    if not students:
        print("לא נמצאו הגשות לבדיקה; אין לדווח שהבדיקה הושלמה.")
        return 1
    names = sorted(students)
    n = len(names)

    # שורות מנורמלות לכל תלמיד, בלי שורות תבנית (שורות שמופיעות אצל חצי מהכיתה או יותר)
    lines = {k: [norm_line(l) for t in (x[1] for x in students[k]["text"]) for l in t.splitlines()] for k in names}
    lines = {k: [l for l in v if l] for k, v in lines.items()}
    line_df = {}
    for k in names:
        for l in set(lines[k]):
            line_df[l] = line_df.get(l, 0) + 1
    tmpl_cut = max(3, (n + 1) // 2)
    body = {k: [l for l in lines[k] if line_df[l] < tmpl_cut] for k in names}
    toks = {k: words_of(body[k]) for k in names}

    # צירופי מילים נפוצים (כאלה שמופיעים אצל הרבה תלמידים) לא נחשבים דמיון
    sh = {k: {tuple(toks[k][i:i + SHINGLE]) for i in range(max(0, len(toks[k]) - SHINGLE + 1))} for k in names}
    sh_df = {}
    for k in names:
        for s in sh[k]:
            sh_df[s] = sh_df.get(s, 0) + 1
    common_cut = max(3, (n + 3) // 4)
    rare = {k: {s for s in sh[k] if sh_df[s] < common_cut} for k in names}

    pairs, short = [], [k for k in names if len(toks[k]) < MIN_WORDS]
    for i in range(n):
        for j in range(i + 1, n):
            a, b = names[i], names[j]
            if len(toks[a]) < MIN_WORDS or len(toks[b]) < MIN_WORDS:
                continue
            shared = len(rare[a] & rare[b])
            sm = difflib.SequenceMatcher(None, toks[a], toks[b], autojunk=False)
            m = sm.find_longest_match(0, len(toks[a]), 0, len(toks[b]))
            run = m.size
            if shared >= MEDIUM_SHARED or run >= MEDIUM_RUN:
                level = "strong" if (run >= STRONG_RUN or shared >= STRONG_SHARED) else "medium"
                pairs.append({"a": a, "b": b, "level": level, "longest_run_words": run, "shared_rare_phrases": shared,
                              "passage": " ".join(toks[a][m.a:m.a + run])})

    # צילומי מסך זהים בתוכן
    by_hash = {}
    for k in names:
        for image in students[k]["images"]:
            h = image["pixel_sha256"] or image["sha256"]
            source = os.path.relpath(image["path"], root) + ("!" + image["member"] if image["member"] else "")
            by_hash.setdefault(h, []).append((k, source))
    dup_images = [{"sha256": h, "files": v} for h, v in by_hash.items() if len({k for k, _ in v}) > 1]

    pairs.sort(key=lambda p: (p["level"] != "strong", -p["longest_run_words"], -p["shared_rare_phrases"]))
    report = {"students": n, "pairs": pairs, "identical_screenshots": dup_images, "too_short_to_compare": short,
              "student_keys": names, "pixel_comparison_available": Image is not None,
              "image_decode_errors": [im for k in names for im in students[k]["images"] if "decode_error" in im],
              "unread": {k: students[k]["unread"] for k in names if students[k]["unread"]},
              "limitations": "No automatic ownership, resize/crop or renamed-dashboard judgment; inspect evidence and approved sharing.",
              "no_text_found": [k for k in names if not students[k]["text"]],
              "no_image_found": [k for k in names if not students[k]["images"]]}
    with open(os.path.join(outdir, "similarity_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    out = ["# דוח דמיון בין הגשות", "",
           "הדוח מסמן חשד בלבד. בכיתה עובדים בזוגות בחלק מהצעדים, ולכן ההחלטה למורה.", "",
           "תלמידים שנבדקו: %d" % n, ""]
    out += ["## שיוך הגשות", "", *["- " + k for k in names], "",
            "השווה את הרשימה למצבת ההגשות. המודל אחראי לזהות שיוך חסר או קבוצה שאוחדה בטעות.", "",
            "השוואת פיקסלים זמינה: " + ("כן" if Image is not None else "לא; הושוו קבצים זהים בלבד"),
            "אין זיהוי אוטומטי מלא של חיתוך/שינוי גודל או שינוי שם בתוך צילום. נדרשת התבוננות, ולא נקבע כאן ניקוד.", ""]
    out += ["## צילומי מסך זהים", ""]
    if dup_images:
        for d in dup_images:
            out.append("- תמונה זהה בבתים או בפיקסלים: " + "; ".join("%s (%s)" % (k, f) for k, f in d["files"]))
    else:
        out.append("לא נמצאו.")
    out += ["", "## טקסט דומה", ""]
    if pairs:
        out += ["| רמה | תלמיד א | תלמיד ב | הרצף הארוך ביותר (מילים) | צירופים נדירים משותפים |", "| --- | --- | --- | --- | --- |"]
        for p in pairs:
            out.append("| %s | %s | %s | %d | %d |" % ("חזק" if p["level"] == "strong" else "בינוני", p["a"], p["b"], p["longest_run_words"], p["shared_rare_phrases"]))
        out += ["", "### הקטעים", ""]
        for p in pairs:
            out.append("- %s ו-%s: «%s»" % (p["a"], p["b"], p["passage"]))
    else:
        out.append("לא נמצאו זוגות חשודים.")
    if short:
        out += ["", "## קצר מדי להשוואה (פחות מ-%d מילים אחרי הסרת תבנית)" % MIN_WORDS, "", ", ".join(short)]
    if report["no_text_found"]:
        out += ["", "## לא נמצא טקסט שנקרא", "", ", ".join(report["no_text_found"])]
    if report["no_image_found"]:
        out += ["", "## לא נמצא קובץ תמונה", "", ", ".join(report["no_image_found"])]
    if report["unread"] or report["image_decode_errors"]:
        out += ["", "## מגבלות קריאה הדורשות בדיקה", "", json.dumps({"unread": report["unread"], "image_decode_errors": report["image_decode_errors"]}, ensure_ascii=False)]
    with open(os.path.join(outdir, "similarity_report.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    print("נבדקו %d תלמידים: %d זוגות חשודים, %d קובצי תמונה זהים. נכתבו similarity_report.md ו-similarity_report.json ב-%s"
          % (n, len(pairs), len(dup_images), outdir))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
