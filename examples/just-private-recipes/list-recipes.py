"""List public and private recipes through Just's inspection commands."""

import json
import subprocess
import sys


def inspect(command, *args):
    return subprocess.check_output([*command, "--color", "never", *args], text=True)


def collect(module, prefix, recipes, aliases):
    for name, recipe in module["recipes"].items():
        recipes[prefix + name] = recipe

    for name, alias in module["aliases"].items():
        aliases[prefix + name] = name.startswith("_") or "private" in alias["attributes"]

    for name, child in module["modules"].items():
        collect(child, f"{prefix}{name}::", recipes, aliases)


def list_recipes(command):
    module = json.loads(inspect(command, "--dump", "--dump-format", "json"))
    recipes = {}
    aliases = {}
    collect(module, "", recipes, aliases)

    print("Available recipes and aliases:")
    for name in sorted([*recipes, *aliases]):
        if name in aliases:
            # The JSON target is an unqualified name, even for a cross-module alias.
            declaration = inspect(command, "--show", name).splitlines()[0]
            target = declaration.split(" := ", 1)[1]
            private = aliases[name]
            target_doc = recipes[target]["doc"]
            doc = f"alias for {target}"
            if target_doc:
                doc += f". {target_doc}"
        else:
            private = recipes[name]["private"]
            doc = recipes[name]["doc"]

        label = f"{name} [private]" if private else name
        if doc:
            formatted_doc = "\n        # ".join(doc.splitlines())
            print(f"    {label}  # {formatted_doc}")
        else:
            print(f"    {label}")


if __name__ == "__main__":
    try:
        list_recipes(sys.argv[1:] or ["just"])
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except FileNotFoundError as error:
        sys.exit(f"Could not start Just: {error.filename}")
