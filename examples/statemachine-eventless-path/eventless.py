"""Report the first entry and settled state of one synchronous go() call."""

from statemachine import State, StateChart


class Flow(StateChart):
    idle = State(initial=True)
    A = State()
    B = State()
    C = State()

    go = idle.to(A)
    A.to(B)
    B.to(C)
    reset = C.to(idle)


class GoTrace:
    """Attach once to a flat chart. Only collect entries during go()."""

    def __init__(self, chart):
        self.chart = chart
        self.entries = []
        self.recording = False
        chart.add_listener(self)

    def on_enter_state(self, state):
        if self.recording:
            self.entries.append(state.id)

    def run(self):
        self.entries.clear()
        self.recording = True
        try:
            self.chart.go()
        finally:
            self.recording = False

        if not self.entries:
            return None
        (settled,) = self.chart.configuration
        return self.entries[0], settled.id


if __name__ == "__main__":
    flow = Flow()
    trace = GoTrace(flow)
    for _ in range(2):
        first, last = trace.run()
        print("Entries:", trace.entries)
        print(f"Result: {first} -> {last}")
        flow.reset()
