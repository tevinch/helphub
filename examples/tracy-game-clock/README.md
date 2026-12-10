# Read the game clock on a simulation update in Tracy

If the game already profiles its simulation update, attach the clock to that zone. Clicking the update opens its Zone info with the day and time the game actually supplied at that tick.

```cpp
ZoneScopedN("Update simulation");  // Use the zone that already measures this work.
ZoneTextF("Day %u %02u:%02u", day, hour, minute);  // unsigned values
```

Read the clock from the simulation state at the point you want to describe. An overnight day can keep the same day number when it passes midnight. A pause can repeat the same label for consecutive updates. This records one formatted string per instrumented update, so use it where that detail justifies the capture size. The text belongs to the update zone. The timeline ruler still measures elapsed profiling time.

To find every measured update at the same game time, open **Find zone**, find **Update simulation**, and group the results by **User text**. This also gives separate timing groups for identical clock times on different days when the label includes the day.

## Run the small example

`clock.cpp` emits seven game-clock states and marks normal frames. From this example's directory, with a checkout of Tracy v0.15.0 alongside it, compile on macOS or Linux with a C++17 compiler. Adjust the checkout path if needed.

```sh
c++ -std=c++17 -O2 -DTRACY_ENABLE -DTRACY_ON_DEMAND -DTRACY_ONLY_LOCALHOST -DTRACY_NO_BROADCAST -DTRACY_NO_SYSTEM_TRACING -DTRACY_NO_SAMPLING -I../tracy/public clock.cpp ../tracy/public/TracyClient.cpp -pthread -o clock-demo
```

Start `./clock-demo`. Within 30 seconds, start a capture in another terminal using Tracy's release tools, then open `clock.tracy` in the profiler. The short connection wait belongs only in the demo.

```sh
tracy-capture -a 127.0.0.1 -o clock.tracy
tracy-csvexport -u -f 'Update simulation' clock.tracy
```

The CSV `value` column contains `Day 7 06:00`, `Day 7 23:59`, `Day 7 00:00`, `Day 7 00:00`, `Day 7 01:42`, `Day 7 02:00`, and `Day 8 06:00`. [Tracy 0.15.0 binaries and manual](https://github.com/wolfpld/tracy/releases/tag/v0.15.0)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
