"""Regression cases use synthetic submissions only; no student data is committed."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

import docx
from PIL import Image, PngImagePlugin

ROOT = Path(__file__).resolve().parents[1]


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    obj = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(obj)
    return obj


verify = module("verify", "skills/rubric-feedback-docx/scripts/verify_scores.py")
similarity = module("similarity", "project/claude/שבוע 1/בדיקת עבודות/similarity_check.py")


class GradingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)

    def tearDown(self):
        self.temp.cleanup()

    def submission(self, folder="Student_101_assignsubmission_file", comments=None):
        path = self.root / folder / "answer.docx"
        path.parent.mkdir(parents=True, exist_ok=True)
        d = docx.Document()
        p = d.add_paragraph("An individual answer and evidence.")
        for text in comments or []:
            d.add_comment([p.runs[0]], text=text, author="Teacher")
        d.save(path)
        return path

    @staticmethod
    def summary(grade=93, deduction=0):
        return (f"ציון עבודה: {grade} מתוך 100\nחלק כתוב: 63 מתוך 70\n"
                f"צילומי מסך: 30 מתוך 30\nבונוס: 0\nהורדות: {deduction}")

    def run_verify(self, expected):
        p = self.root / "grades.json"
        p.write_text(json.dumps(expected), encoding="utf8")
        with contextlib.redirect_stdout(io.StringIO()):
            return verify.main([str(self.root), "--excel", str(p)])

    def test_no_comments_is_failure(self):
        p = self.submission()
        self.assertTrue(verify.check_file([p])[0])

    def test_valid_individual_feedback_matches_grade(self):
        a = self.submission(comments=[self.summary()])
        b = self.submission("Other_102_assignsubmission_file", [self.summary(83, 10)])
        self.assertEqual(verify.check_file([a], 93), ([], 93))
        self.assertEqual(verify.check_file([b], 83), ([], 83))

    def test_arithmetic_mismatch_fails(self):
        p = self.submission(comments=[self.summary(89, 10)])
        self.assertTrue(verify.check_file([p])[0])

    def test_incomplete_summary_fails(self):
        p = self.submission(comments=["ציון עבודה: 93 מתוך 100"])
        self.assertTrue(verify.check_file([p])[0])

    def test_required_comment_missing_fails(self):
        p = self.submission(comments=[self.summary()])
        self.assertTrue(verify.check_file([p], {"grade": 93, "required_heads": ["צילום הגרף"]})[0])

    def test_expected_student_missing_fails(self):
        self.submission(comments=[self.summary()])
        self.assertEqual(self.run_verify({"Student": 93, "Missing": 93}), 1)

    def test_partial_name_is_not_a_match(self):
        self.submission("Student Extra_101_assignsubmission_file", [self.summary()])
        self.assertEqual(self.run_verify({"Student": 93}), 1)

    def test_exact_moodle_identifier_is_supported(self):
        self.submission(comments=[self.summary()])
        self.assertEqual(self.run_verify({"Student_101_assignsubmission_file": 93}), 0)

    def test_duplicate_active_versions_fail(self):
        self.submission("A/Student_101_assignsubmission_file", [self.summary()])
        self.submission("B/Student_101_assignsubmission_file", [self.summary()])
        self.assertEqual(self.run_verify({"Student_101_assignsubmission_file": 93}), 1)

    def test_no_files_fails(self):
        self.assertEqual(self.run_verify({"Missing": 93}), 1)

    def test_conflicting_grade_comments_fail(self):
        p = self.submission(comments=[self.summary(), self.summary(83, 10)])
        self.assertTrue(verify.check_file([p])[0])

    def test_photo_deductions_cannot_exceed_summary(self):
        p = self.submission(comments=[self.summary(), "צילום הגרף (15 מתוך 15)\nסך ההורדה על צילום זה: 5"])
        self.assertTrue(verify.check_file([p])[0])

    def png(self, metadata):
        buff = io.BytesIO()
        info = PngImagePlugin.PngInfo()
        info.add_text("metadata", metadata)
        Image.new("RGB", (12, 12), "blue").save(buff, format="PNG", pnginfo=info)
        return buff.getvalue()

    def image_doc(self, folder, metadata="one"):
        p = self.submission(folder)
        d = docx.Document(p)
        d.add_picture(io.BytesIO(self.png(metadata)))
        d.save(p)
        return p

    def run_similarity(self):
        out = self.root / "report"
        with contextlib.redirect_stdout(io.StringIO()):
            code = similarity.main(["similarity_check.py", str(self.root), str(out)])
        report = json.loads((out / "similarity_report.json").read_text(encoding="utf8")) if code == 0 else None
        return code, report

    def test_two_students_inside_group_stay_separate(self):
        a = self.image_doc("Group A/One_101_assignsubmission_file")
        b = self.image_doc("Group A/Two_102_assignsubmission_file")
        self.assertNotEqual(similarity.student_key(str(self.root), str(a)), similarity.student_key(str(self.root), str(b)))
        _, report = self.run_similarity()
        self.assertEqual(report["students"], 2)
        self.assertEqual(len(report["identical_screenshots"]), 1)

    def test_same_name_different_ids_stay_separate(self):
        self.image_doc("A/Same_101_assignsubmission_file")
        self.image_doc("B/Same_102_assignsubmission_file")
        _, report = self.run_similarity()
        self.assertEqual(len(set(report["student_keys"])), 2)

    def test_plain_student_subfolders_not_group_are_keys(self):
        a = self.submission("Group A/One")
        b = self.submission("Group A/Two")
        self.assertNotEqual(similarity.student_key(str(self.root), str(a)), similarity.student_key(str(self.root), str(b)))

    def test_embedded_images_same_pixels_different_metadata_match(self):
        self.image_doc("A/One_101_assignsubmission_file", "one")
        self.image_doc("B/Two_102_assignsubmission_file", "different")
        _, report = self.run_similarity()
        self.assertTrue(report["pixel_comparison_available"])
        self.assertEqual(len(report["identical_screenshots"]), 1)
        self.assertTrue(all("!word/media/" in file for _, file in report["identical_screenshots"][0]["files"]))

    def test_repeated_image_within_one_student_not_cross_student_copy(self):
        self.image_doc("One_101_assignsubmission_file")
        _, report = self.run_similarity()
        self.assertFalse(report["identical_screenshots"])

    def test_without_pillow_reports_byte_only_limitation(self):
        self.image_doc("One_101_assignsubmission_file")
        old = similarity.Image
        try:
            similarity.Image = None
            _, report = self.run_similarity()
        finally:
            similarity.Image = old
        self.assertFalse(report["pixel_comparison_available"])

    def test_empty_similarity_input_fails(self):
        code, _ = self.run_similarity()
        self.assertEqual(code, 1)


if __name__ == "__main__":
    unittest.main()
