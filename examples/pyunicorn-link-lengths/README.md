# Keep edge lengths separate from adjacency in pyunicorn

For a triangle with edge lengths 10, 1 and 1, the shortest route from node 0 to node 1 goes through node 2. It costs 2 instead of 10. Counting hops gives a different answer because the direct edge is just one hop.

Build the topology from a binary matrix. Give the lengths their own name.

```python
import numpy as np
from pyunicorn.core import Network

w = np.array([[0, 10, 1], [10, 0, 1], [1, 1, 0]])
net = Network(adjacency=(w > 0).astype(int))
net.set_link_attribute("length", w)
```

| Expression | Result | Meaning |
| --- | --- | --- |
| `net.degree()` | 2, 2, 2 | Number of neighbours |
| `net.degree("length")` | 11, 11, 2 | Sum of incident lengths |
| `net.betweenness()` | 0, 0, 0 | Shortest paths by hop count |
| `net.betweenness("length")` | 0, 0, 1 | Shortest paths by total length |
| `net.path_lengths("length")[0, 1]` | 2 | Cost of the route via node 2 |

## Inspect an existing network

Use `net.graph.edge_attributes()` for the list of names on the underlying igraph graph. For a known name, `net.find_link_attribute("length")` checks for it and `net.link_attribute("length")` returns the matrix. More than one attribute can exist. Pass the name that makes sense for the calculation. A larger capacity, for instance, needn't mean a longer path.

The [adjacency setter](https://github.com/pik-copan/pyunicorn/blob/v1.0.0/src/pyunicorn/core/network.py#L380-L420) expects entries of 0 or 1. Passing the original integer matrix directly makes the [row sums](https://github.com/pik-copan/pyunicorn/blob/v1.0.0/src/pyunicorn/core/network.py#L1342-L1360) look like weighted degrees. The underlying graph gets edges from nonzero positions and has no named lengths. A fractional value can also be lost in the integer conversion.

This example assumes an undirected graph, positive lengths and zero for a missing edge. If a real edge can have length zero, you need an independent edge mask and should check the chosen algorithm's length requirements.

## Run the check

Use a Python 3.12 virtual environment with a C compiler available for the package build.

```sh
python -m pip install pyunicorn==1.0.0
python triangle.py
```

[triangle.py](triangle.py) checks the original input, the corrected triangle, two independent link attributes and a chain with a missing edge and a fractional length. If the import prints a warning about Matplotlib and GeoGrid, these network calculations still work without the optional plotting dependency.

See [how to set link attributes](https://pyunicorn.readthedocs.io/en/latest/api/core/network.html#pyunicorn.core.network.Network.set_link_attribute) and [how betweenness uses them](https://pyunicorn.readthedocs.io/en/latest/api/core/network.html#pyunicorn.core.network.Network.betweenness). These calculations use pyunicorn by [Donges et al., Chaos 25, 113101 (2015)](https://arxiv.org/abs/1507.01571).

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
