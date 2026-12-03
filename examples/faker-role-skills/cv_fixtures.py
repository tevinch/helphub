"""Generate reproducible synthetic CV fixtures using a Faker provider."""

from argparse import ArgumentParser
from collections.abc import Iterable, Mapping, Sequence
import json
from pathlib import Path
from typing import TypedDict

from faker import Faker
from faker.generator import Generator
from faker.providers import BaseProvider


class RoleSkillsProvider(BaseProvider):
    def __init__(self, generator: Generator, catalog: Mapping[str, Sequence[str]]):
        super().__init__(generator)
        self.catalog = {
            role: tuple(dict.fromkeys(skills)) for role, skills in catalog.items()
        }

    def job_skills(self, *, role: str, count: int = 3) -> list[str]:
        if role not in self.catalog:
            raise ValueError(f"Unknown role {role!r}")
        skills = self.catalog[role]
        if type(count) is not int or not 1 <= count <= len(skills):
            raise ValueError(f"count must be an integer from 1 to {len(skills)} for {role!r}")
        return self.generator.random.sample(skills, count)


class CV(TypedDict):
    id: int
    name: str
    role: str
    skills: list[str]


def matching_ids(cvs: Iterable[CV], role: str, skill: str) -> list[int]:
    return [cv["id"] for cv in cvs if cv["role"] == role and skill in cv["skills"]]


def main() -> None:
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path, help="JSON fixture file to write")
    args = parser.parse_args()

    catalog = {
        "Backend Engineer": ("PostgreSQL", "REST APIs", "SQL"),
        "Data Analyst": ("Tableau", "SQL", "Analyse de données"),
    }
    fake = Faker("en_US")
    fake.seed_instance(2026)
    fake.add_provider(RoleSkillsProvider(fake["en_US"], catalog))

    cases = (
        ("Backend Engineer", 3),
        ("Data Analyst", 3),
        ("Backend Engineer", 3),
        ("Data Analyst", 3),
        ("Backend Engineer", 1),
    )
    cvs: list[CV] = [
        {
            "id": index,
            "name": fake.name(),
            "role": role,
            "skills": fake.job_skills(role=role, count=count),
        }
        for index, (role, count) in enumerate(cases, start=1)
    ]
    try:
        with args.path.open("x", encoding="utf-8") as file:
            json.dump(cvs, file, ensure_ascii=False, indent=2)
            file.write("\n")
    except FileExistsError:
        parser.error(f"{args.path} already exists. Choose a new output path.")
    reloaded = json.loads(args.path.read_text(encoding="utf-8"))
    print(json.dumps(matching_ids(reloaded, "Backend Engineer", "SQL")))


if __name__ == "__main__":
    main()
