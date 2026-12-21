import unittest

from statemachine import State, StateChart, StateMachine
from statemachine.exceptions import TransitionNotAllowed

from eventless import Flow, GoTrace


class Steps:
    def __init__(self):
        self.edges = []
        self.go_targets = []

    def after_transition(self, source, target):
        self.edges.append((source.id, target.id))

    def after_go(self, target):
        self.go_targets.append(target.id)


class TestTrace(unittest.TestCase):
    def test_repeated_call_with_existing_listener(self):
        steps = Steps()
        chart = Flow(listeners=[steps])
        trace = GoTrace(chart)
        for _ in range(2):
            self.assertEqual(list(chart.configuration_values), ["idle"])
            self.assertEqual(trace.run(), ("A", "C"))
            self.assertEqual(trace.entries, ["A", "B", "C"])
            self.assertEqual(list(chart.configuration_values), ["C"])
            self.assertEqual(steps.go_targets, ["A"])
            self.assertEqual(steps.edges, [("idle", "A"), ("A", "B"), ("B", "C")])
            self.assertIsNone(trace.run())  # StateChart ignores go from C
            self.assertEqual(trace.entries, [])
            chart.reset()
            self.assertEqual(steps.edges[-1], ("C", "idle"))
            self.assertEqual(trace.entries, [])
            steps.go_targets.clear()
            steps.edges.clear()

    def test_guard_changes_the_destination(self):
        for base in (StateChart, StateMachine):
            class GuardedFlow(base):
                idle = State(initial=True)
                A = State(value=1)
                B = State(value=2)
                C = State(value=3)

                go = idle.to(A)
                A.to(B)
                B.to(C, cond="advance")
                reset = B.to(idle) | C.to(idle)

                def advance(self):
                    return self.proceed

                def on_enter_B(self):
                    self.visits += 1

            with self.subTest(base=base.__name__):
                chart = GuardedFlow()
                chart.visits = 0
                trace = GoTrace(chart)
                for i, proceed in enumerate((True, False, True), start=1):
                    chart.proceed = proceed
                    self.assertEqual(trace.run(), ("A", "C" if proceed else "B"))
                    self.assertEqual(trace.entries, ["A", "B", "C"] if proceed else ["A", "B"])
                    self.assertEqual(list(chart.configuration_values), [3 if proceed else 2])
                    self.assertEqual(chart.visits, i)
                    if base is StateMachine:
                        with self.assertRaises(TransitionNotAllowed):
                            trace.run()
                        self.assertFalse(trace.recording)
                    chart.reset()


if __name__ == "__main__":
    unittest.main()
