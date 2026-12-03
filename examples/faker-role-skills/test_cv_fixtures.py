import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from faker import Faker

from cv_fixtures import RoleSkillsProvider, matching_ids


CATALOG = {
    "Backend Engineer": ("PostgreSQL", "REST APIs", "SQL"),
    "Data Analyst": ("Tableau", "SQL", "Analyse de données"),
}


def make_faker(seed):
    fake = Faker("en_US")
    fake.seed_instance(seed)
    fake.add_provider(RoleSkillsProvider(fake["en_US"], CATALOG))
    return fake


class RoleSkillsTest(unittest.TestCase):
    def test_standard_job_provider_does_not_supply_correlated_skills(self):
        fake = Faker("en_US")
        self.assertIsInstance(fake.job(), str)
        self.assertFalse(hasattr(fake, "job_skills"))

    def test_role_controls_unique_skills_and_instance_seed(self):
        left = make_faker(17)
        right = make_faker(17)
        for role, expected in CATALOG.items():
            skills = left.job_skills(role=role, count=2)
            self.assertEqual(len(skills), 2)
            self.assertEqual(len(set(skills)), 2)
            self.assertLessEqual(set(skills), set(expected))
            self.assertEqual(skills, right.job_skills(role=role, count=2))

    def test_invalid_role_and_count(self):
        fake = make_faker(17)
        with self.assertRaisesRegex(ValueError, "Unknown role"):
            fake.job_skills(role="Unlisted role", count=1)
        for count in (0, -1, 4, 2.5, True):
            with self.subTest(count=count), self.assertRaisesRegex(ValueError, "count"):
                fake.job_skills(role="Backend Engineer", count=count)

    def test_json_fixture_command_and_search(self):
        script = Path(__file__).with_name("cv_fixtures.py")
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "cvs.json"
            result = subprocess.run(
                [sys.executable, str(script), str(output)],
                check=True,
                capture_output=True,
                encoding="utf-8",
            )
            raw = output.read_text(encoding="utf-8")
            self.assertIn("Analyse de données", raw)
            cvs = json.loads(raw)
            self.assertEqual([cv["id"] for cv in cvs], [1, 2, 3, 4, 5])
            for cv in cvs[:4]:
                self.assertIsInstance(cv["name"], str)
                self.assertEqual(sorted(cv["skills"]), sorted(CATALOG[cv["role"]]))
            self.assertEqual(cvs[4]["role"], "Backend Engineer")
            self.assertEqual(cvs[4]["skills"], ["REST APIs"])
            self.assertEqual(json.loads(result.stdout), [1, 3])

    def test_fixture_command_preserves_existing_file(self):
        script = Path(__file__).with_name("cv_fixtures.py")
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "cvs.json"
            original = '[{"id": 80}]\n'
            output.write_text(original, encoding="utf-8")
            result = subprocess.run(
                [sys.executable, str(script), str(output)],
                capture_output=True,
                encoding="utf-8",
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("already exists", result.stderr)
            self.assertEqual(output.read_text(encoding="utf-8"), original)

    def test_search_requires_both_the_role_and_skill(self):
        cvs = json.loads("""[
            {"id": 10, "role": "Backend Engineer", "skills": ["SQL"]},
            {"id": 11, "role": "Data Analyst", "skills": ["SQL"]},
            {"id": 12, "role": "Backend Engineer", "skills": ["REST APIs"]}
        ]""")
        self.assertEqual(matching_ids(cvs, "Backend Engineer", "SQL"), [10])
        self.assertEqual(matching_ids(cvs, "Backend Engineer", "Tableau"), [])


if __name__ == "__main__":
    unittest.main()
