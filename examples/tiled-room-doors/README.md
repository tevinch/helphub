# Connect doors in separate Tiled maps

Open `rooms.world` in Tiled and open `rooms/hall.tmj`. The two rooms each have a point object with ID 1. Select the point named **east**. Its **toMap** property is a File pointing to the other map. **toDoor** is a String matching the destination point's name **west**. In the study the west door points back to the hall's east door.

To add a pair, put one named point in each room's object layer. Use the **+** in Properties to add those two properties to each point. Use the file picker for **toMap**, and give each door a unique name within its own room. Moving a door leaves the link intact. If you rename a door or move its file, update the incoming links.

From this directory run:

```sh
python3 doors.py rooms.world --from-door rooms/hall.tmj east
python3 doors.py rooms.world --from-door rooms/study.tmj west
python3 doors.py rooms.world --svg > routes.svg
```

The first trip lands at **(20, 60)** in the study. The return lands at **(124, 48)** in the hall. A game can use the same lookup when the player enters a door, then load the destination map and place the player at its **map-local pixel coordinates**. Decide when to re-enable a trigger after arrival so the player can move off the destination door.

Open `routes.svg` in a browser to see both connections in world coordinates. The curved arrows are a separate preview. Run the last command again after editing the maps. The built-in Tiled arrows still apply to references within a map.

## Check an edit

In the study, move the west point to X = 32, Y = 72 and save. Rerun the first command. Its destination should now be **(32, 72)**. The program checks all links before printing a route, so a mistyped or duplicate door name gives an error. The sample uses finite orthogonal JSON maps, explicit map entries in the world file and named point doors; nested object layers may have pixel offsets. Both coordinates refer to points, independent of tile graphics or a particular game engine. Requires Python 3.8 or later.

Checked with Tiled 1.12.2's JSON reader and writer. Both routes were resolved again after moving the destination in a copy. [Tiled custom properties](https://doc.mapeditor.org/en/stable/manual/custom-properties/) · [Working with worlds](https://doc.mapeditor.org/en/stable/manual/worlds/)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
