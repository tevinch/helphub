# Generate role-specific CV fixtures with Faker

Generate synthetic CVs with skills that match each role. A Faker provider samples from a role-to-skills catalog you supply, so a search test can tell a Data Analyst with SQL from a Backend Engineer with SQL.

## Run the example

```sh
python -m pip install -r requirements.txt
python cv_fixtures.py cvs.json
python -m unittest -v
```

Choose a new output path for each run. The command refuses to overwrite an existing file. It writes five CVs, reads the UTF-8 file back, and prints `[1, 3]` for a search that requires both `Backend Engineer` and `SQL`. The result excludes two analysts who list `SQL` and one backend engineer whose CV lists only `REST APIs`.

## Supply your own catalog

```python
from faker import Faker
from cv_fixtures import RoleSkillsProvider

catalog = {
    "Backend Engineer": ("PostgreSQL", "SQL", "REST APIs", "Python"),
    "Data Analyst": ("SQL", "Tableau", "Spreadsheet modelling"),
}
fake = Faker("en_US")
fake.seed_instance(42)
fake.add_provider(RoleSkillsProvider(fake["en_US"], catalog))

role = "Backend Engineer"
cv = {"name": fake.name(), "role": role, "skills": fake.job_skills(role=role, count=3)}
```

Choose each role from your catalog or from a test scenario. Faker's `job()` can return titles outside that catalog. The provider samples distinct skills with the same generator used for the rest of the CV. Keep the seed, ordered catalog, generation sequence, and Faker version fixed if you need repeatable fixture contents. An unlisted role or a count outside the available range raises `ValueError`.

The catalog is sample test data. Use the terms and CV fields that your application expects. [Faker's custom provider documentation](https://faker.readthedocs.io/en/master/#how-to-create-a-provider)

## Optional coffee

If this saved you time and you’d like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
