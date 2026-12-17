"""pyunicorn 1.0.0. Positive lengths on undirected links, zero for no link."""
import numpy as np
from pyunicorn.core import Network


def with_lengths(values):
    w = np.asarray(values, dtype=float)
    if w.ndim != 2 or w.shape[0] != w.shape[1] or w.shape[0] < 2:
        raise ValueError("Expected a square matrix with at least two nodes")
    if not np.array_equal(w, w.T) or w.diagonal().any():
        raise ValueError("Expected symmetry and a zero diagonal")
    if not np.isfinite(w).all() or (w < 0).any() or not w.any():
        raise ValueError("Expected finite nonnegative entries and at least one link")
    net = Network(adjacency=(w > 0).astype(int), silence_level=2)
    net.set_link_attribute("length", w)
    return net


def check():
    w = np.array([[0, 10, 1], [10, 0, 1], [1, 1, 0]])
    equal = np.testing.assert_array_equal

    # Reproduce the misleading result outside the documented 0/1 convention.
    raw = Network(adjacency=w, silence_level=2)
    equal(raw.degree(), [11, 11, 2])
    equal(raw.betweenness(), [0, 0, 0])
    assert raw.graph.edge_attributes() == []
    assert not raw.find_link_attribute("length")

    net = with_lengths(w)
    for _ in range(2):
        assert net.graph.edge_attributes() == ["length"]
        assert net.find_link_attribute("length")
        equal(net.link_attribute("length"), w)
        equal(net.adjacency, (w > 0).astype(int))
        equal(net.degree(), [2, 2, 2])
        equal(net.degree(link_attribute="length"), [11, 11, 2])
        equal(net.betweenness(), [0, 0, 0])
        equal(net.betweenness(link_attribute="length"), [0, 0, 1])
        assert net.path_lengths()[0, 1] == 1
        assert net.path_lengths(link_attribute="length")[0, 1] == 2

    # Multiple attributes can describe the same topology.
    net.set_link_attribute("capacity", (w > 0) * 5)
    assert sorted(net.graph.edge_attributes()) == ["capacity", "length"]
    equal(net.degree("capacity"), [10, 10, 10])
    equal(net.betweenness("length"), [0, 0, 1])

    chain = with_lengths([[0, 0.25, 0], [0.25, 0, 1], [0, 1, 0]])
    equal(chain.degree(), [1, 2, 1])
    equal(chain.degree("length"), [0.25, 1.25, 1])
    assert chain.path_lengths("length")[0, 2] == 1.25
    equal(chain.betweenness("length"), [0, 1, 0])

    print("Attributes", net.graph.edge_attributes())
    print("Degree", net.degree())
    print("Sum of incident lengths", net.degree("length"))
    print("Betweenness by hops", net.betweenness())
    print("Betweenness by length", net.betweenness("length"))


if __name__ == "__main__":
    check()
