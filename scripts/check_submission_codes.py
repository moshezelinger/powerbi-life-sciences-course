"""Find copied learning-report summaries by their personal submission code.

The student report adds "קוד הגשה אישי: 12345678" to every lesson summary and
"submission_code" to its JSON. The code is 6 random digits and 2 check digits,
created once per lesson in the student's browser.

Usage:
    python scripts/check_submission_codes.py <submissions folder> [--lesson 8]

Reads .txt, .html, .htm, .json and .docx files recursively, one submission per
file. Prints duplicate codes, codes that fail the check digits, missing codes and
a readable code that differs from the JSON. Output names files only; it keeps
no record. The teacher decides what each finding means, see the rubric section
in grading/assignments/template.md.
"""
import argparse
import html
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

TEXT_CODE = re.compile(r"קוד הגשה אישי:\s*(\d{8})")
JSON_CODE = re.compile(r'"submission_code"\s*:\s*"(\d{8})"')
JSON_LESSON = re.compile(r'"lesson"\s*:\s*"L(\d+)"')
SUFFIXES = {".txt", ".html", ".htm", ".json", ".docx"}


def check_digits(base, lesson):
    return f"{(int(base) * 7 + lesson * 13) % 97:02d}"


def valid(code, lesson):
    return lesson is not None and check_digits(code[:6], lesson) == code[6:]


def read_text(path):
    if path.suffix.lower() == ".docx":
        with zipfile.ZipFile(path) as z:
            xml = z.read("word/document.xml").decode("utf-8", "replace")
        xml = re.sub(r"</w:p>", "\n", xml)
        return html.unescape(re.sub(r"<[^>]+>", "", xml))
    raw = path.read_text(encoding="utf-8", errors="replace")
    if path.suffix.lower() in {".html", ".htm"}:
        raw = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    return raw


def scan(folder, only_lesson=None):
    by_code = defaultdict(list)
    problems = []
    for path in sorted(Path(folder).rglob("*")):
        if not path.is_file() or path.suffix.lower() not in SUFFIXES:
            continue
        try:
            text = read_text(path)
        except Exception as exc:  # unreadable file: report, never guess
            problems.append((path, f"לא נקרא: {exc}"))
            continue
        lessons = [int(n) for n in JSON_LESSON.findall(text)]
        if only_lesson is not None and lessons and only_lesson not in lessons:
            continue
        lesson = only_lesson if only_lesson is not None else (lessons[0] if lessons else None)
        text_codes = TEXT_CODE.findall(text)
        json_codes = JSON_CODE.findall(text)
        codes = set(text_codes) | set(json_codes)
        if not codes:
            problems.append((path, "אין קוד הגשה"))
            continue
        if text_codes and json_codes and set(text_codes) != set(json_codes):
            problems.append((path, "הקוד בטקסט שונה מהקוד ב-JSON"))
        for code in sorted(codes):
            by_code[code].append(path)
            if lesson is None:
                problems.append((path, f"{code}: לא זוהה שיעור, לא נבדקו ספרות הביקורת"))
            elif not valid(code, lesson):
                problems.append((path, f"{code}: ספרות הביקורת אינן תואמות לשיעור {lesson}, הקוד נערך או הועתק משיעור אחר"))
    duplicates = {c: ps for c, ps in by_code.items() if len(set(ps)) > 1}
    return duplicates, problems


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("folder")
    ap.add_argument("--lesson", type=int)
    args = ap.parse_args(argv)
    duplicates, problems = scan(args.folder, args.lesson)
    print("קודים זהים בכמה הגשות:" if duplicates else "לא נמצאו קודים זהים.")
    for code, paths in sorted(duplicates.items()):
        print(f"  {code}")
        for p in sorted(set(paths)):
            print(f"    {p}")
    if problems:
        print("ממצאים לבדיקת המורה:")
        for path, msg in problems:
            print(f"  {path}: {msg}")
    return 1 if duplicates or problems else 0


if __name__ == "__main__":
    sys.exit(main())
