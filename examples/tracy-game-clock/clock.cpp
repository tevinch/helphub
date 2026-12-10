#include <tracy/Tracy.hpp>

#include <chrono>
#include <cstdio>
#include <thread>

struct GameClock {
    unsigned day;
    unsigned hour;
    unsigned minute;
};

static void updateSimulation(GameClock clock) {
    ZoneScopedN("Update simulation");
    ZoneTextF("Day %u %02u:%02u", clock.day, clock.hour, clock.minute);
    // The game's existing simulation update runs inside this scope.
}

int main() {
    using namespace std::chrono_literals;
    // Only the example waits, so its short run is visible to the capture tool.
    const auto deadline = std::chrono::steady_clock::now() + 30s;
    while (!TracyIsConnected) {
        if (std::chrono::steady_clock::now() >= deadline) {
            std::fputs("No profiler connected within 30 seconds.\n", stderr);
            return 1;
        }
        std::this_thread::sleep_for(10ms);
    }
    const GameClock ticks[] = {
        {7, 6, 0}, {7, 23, 59}, {7, 0, 0}, {7, 0, 0},
        {7, 1, 42}, {7, 2, 0}, {8, 6, 0},
    };
    for (const auto clock : ticks) {
        updateSimulation(clock);
        FrameMark;
        std::this_thread::sleep_for(15ms);
    }
}
