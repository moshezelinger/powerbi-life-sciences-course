"""Synthetic submissions only; no student data is committed."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("codes", ROOT / "scripts/check_submission_codes.py")
codes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(codes)


def make(base, lesson):
    return base + codes.check_digits(base, lesson)


def summary(code, lesson, json_code=None):
    return (f"שיעור {lesson}\nקוד הגשה אישי: {code}\n"
            f'{{"student": "", "lesson": "L{lesson}", "submission_code": "{json_code or code}", "answers": []}}')


class SubmissionCodeTests(unittest.TestCase):
    def test_duplicates_invalid_missing_and_mismatch(self):
        good_a, good_b, other = make("123456", 8), make("654321", 8), make("111111", 8)
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp)
            (d / "a.txt").write_text(summary(good_a, 8), encoding="utf-8")
            (d / "b.txt").write_text(summary(good_a, 8), encoding="utf-8")
            (d / "c.txt").write_text(summary(good_b, 8), encoding="utf-8")
            (d / "d.txt").write_text(summary("12345699", 8), encoding="utf-8")
            (d / "e.txt").write_text("שיעור 8 בלי קוד", encoding="utf-8")
            (d / "f.txt").write_text(summary(good_b[:6] + "00" if good_b[6:] != "00" else good_b[:6] + "01", 8, other), encoding="utf-8")
            dup, problems = codes.scan(d, 8)
        self.assertEqual(list(dup), [good_a])
        msgs = {p.name: m for p, m in problems}
        self.assertIn("d.txt", msgs)
        self.assertIn("e.txt", msgs)
        self.assertTrue(any(p.name == "f.txt" and "שונה" in m for p, m in problems))
        self.assertNotIn("c.txt", msgs)

    def test_check_digits_depend_on_lesson(self):
        self.assertTrue(codes.valid(make("000042", 3), 3))
        self.assertNotEqual(codes.check_digits("000042", 3), codes.check_digits("000042", 4))


if __name__ == "__main__":
    unittest.main()
