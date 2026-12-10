"""Resolve point doors in a finite orthogonal Tiled JSON world."""
import argparse
import json
import math
import sys
from pathlib import Path
from xml.etree import ElementTree as ET


def resolve_world(world_path):
    rooms = {}
    doors = {}
    targets = {}
    for entry in json.loads(world_path.read_text())["maps"]:
        path = (world_path.parent / entry["fileName"]).resolve()
        if path in rooms:
            raise ValueError(f"Room listed twice: {path.name}")
        room = json.loads(path.read_text())
        if room["orientation"] != "orthogonal" or room.get("infinite"):
            raise ValueError("This example expects finite orthogonal maps")
        rooms[path] = (entry["x"], entry["y"], room["width"] * room["tilewidth"],
                       room["height"] * room["tileheight"], entry["fileName"])
        stack = [(layer, 0, 0) for layer in room["layers"]]
        while stack:
            layer, dx, dy = stack.pop()
            dx += layer.get("offsetx", 0)
            dy += layer.get("offsety", 0)
            stack.extend((child, dx, dy) for child in layer.get("layers", []))
            for obj in layer.get("objects", []):
                props = {p["name"]: p for p in obj.get("properties", [])}
                if "toMap" not in props and "toDoor" not in props:
                    continue
                name = obj["name"]
                key = (path, name)
                if not name or key in doors or not obj.get("point"):
                    raise ValueError(f"Expected a uniquely named point door in {path.name}: {name}")
                if props.get("toMap", {}).get("type") != "file" or props.get("toDoor", {}).get("type") != "string":
                    raise ValueError(f"{path.name}/{name} needs toMap (file) and toDoor (string)")
                doors[key] = (obj["x"] + dx, obj["y"] + dy)
                targets[key] = ((path.parent / props["toMap"]["value"]).resolve(), props["toDoor"]["value"])
    for key, target in targets.items():
        if target not in doors:
            raise ValueError(f"Missing target for {key[0].name}/{key[1]}: {target[0].name}/{target[1]}")
    return rooms, doors, targets


def diagram(rooms, doors, targets):
    left = min(x for x, y, w, h, n in rooms.values()) - 12
    top = min(y for x, y, w, h, n in rooms.values()) - 20
    width = max(x + w for x, y, w, h, n in rooms.values()) - left + 12
    height = max(y + h for x, y, w, h, n in rooms.values()) - top + 16
    svg = ET.Element("svg", xmlns="http://www.w3.org/2000/svg", viewBox=f"{left} {top} {width} {height}")
    def add(tag, parent=svg, **attrs):
        return ET.SubElement(parent, tag, {k: str(v) for k, v in attrs.items()})
    marker = add("marker", add("defs"), id="arrow", viewBox="0 0 10 10", refX=10, refY=5,
                 markerWidth=5, markerHeight=5, orient="auto")
    add("path", marker, d="M0 0 L10 5 L0 10 Z", fill="#ae3c23")
    for x, y, w, h, name in rooms.values():
        add("rect", x=x, y=y, width=w, height=h, fill="#f4f7fa", stroke="#526575")
        add("text", x=x+4, y=y+12, fill="#1c2830", **{"font-size": 10}).text = name
    def position(key):
        x, y = doors[key]
        return (rooms[key[0]][0] + x, rooms[key[0]][1] + y)
    for key, target in targets.items():
        x, y = position(key)
        tx, ty = position(target)
        length = math.hypot(tx-x, ty-y)
        if length:
            # Reciprocal connections bend on opposite sides of the same chord.
            bend = min(22, length/3)
            cx = (x+tx)/2 - (ty-y)/length*bend
            cy = (y+ty)/2 + (tx-x)/length*bend
            curve = f"M{x} {y} Q{cx} {cy} {tx} {ty}"
        else:
            curve = f"M{x} {y} c20 -22 -20 -22 0 0"
        edge = add("path", d=curve, stroke="#ae3c23", fill="none",
                   **{"stroke-width": 1.8, "marker-end": "url(#arrow)"})
        add("title", edge).text = f"{key[1]} → {target[1]}"
    for key in doors:
        x, y = position(key)
        add("circle", cx=x, cy=y, r=2.5, fill="#18374d")
        add("text", x=x, y=y+13, **{"font-size": 9, "text-anchor": "middle"}).text = key[1]
    return ET.tostring(svg, encoding="unicode")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("world", type=Path)
    parser.add_argument("--from-door", nargs=2, metavar=("MAP_IN_WORLD", "DOOR"))
    parser.add_argument("--svg", action="store_true")
    args = parser.parse_args()
    rooms, doors, targets = resolve_world(args.world)
    if args.svg:
        print(diagram(rooms, doors, targets))
    else:
        keys = targets if not args.from_door else [
            ((args.world.parent / args.from_door[0]).resolve(), args.from_door[1])]
        for key in keys:
            room, name = targets[key]
            x, y = doors[room, name]
            print(f"{rooms[key[0]][4]}/{key[1]} -> {rooms[room][4]}/{name} ({x}, {y})")


if __name__ == "__main__":
    try:
        main()
    except (KeyError, OSError, ValueError) as error:
        sys.exit(f"Door lookup failed: {error}")
