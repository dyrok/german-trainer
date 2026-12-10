# Minimum-cost string transformation, DSA II case study 148
# Run: python3 main.py cat cut 1 1 5
# Run checks: python3 main.py --test
# Run benchmarks and create a graph: python3 main.py --benchmark
# The benchmark graph needs matplotlib: python3 -m pip install matplotlib

import csv
import platform
import statistics
import sys
import time
import tracemalloc
from pathlib import Path


# Reject negative or non-integer costs before solving the problem.
def check_costs(ins, delete, sub):
    if any(type(x) is not int or x < 0 for x in (ins, delete, sub)):
        raise ValueError("Costs must be non-negative whole numbers")


# Try every possible last edit. This is slow, so use short strings only.
def naive(a, b, ins, delete, sub):
    check_costs(ins, delete, sub)

    def solve(i, j):
        if i == 0:
            return j * ins
        if j == 0:
            return i * delete
        if a[i - 1] == b[j - 1]:
            return solve(i - 1, j - 1)
        return min(
            solve(i - 1, j) + delete, solve(i, j - 1) + ins, solve(i - 1, j - 1) + sub
        )

    return solve(len(a), len(b))


# Fill a table of minimum costs, then trace it back to find the edits.
def full_dp(a, b, ins, delete, sub):
    check_costs(ins, delete, sub)
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i * delete
    for j in range(n + 1):
        dp[0][j] = j * ins
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            change = 0 if a[i - 1] == b[j - 1] else sub
            dp[i][j] = min(
                dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change
            )

    edits = []
    i, j = m, n
    while i > 0 or j > 0:
        if i and j and a[i - 1] == b[j - 1]:
            edits.append(("match", a[i - 1], b[j - 1]))
            i -= 1
            j -= 1
        elif i and j and dp[i][j] == dp[i - 1][j - 1] + sub:
            edits.append(("substitute", a[i - 1], b[j - 1]))
            i -= 1
            j -= 1
        elif j and dp[i][j] == dp[i][j - 1] + ins:
            edits.append(("insert", "", b[j - 1]))
            j -= 1
        else:
            edits.append(("delete", a[i - 1], ""))
            i -= 1
    edits.reverse()  # Traceback starts at the end, so put the steps in order.
    return dp[m][n], edits


# Keep only the previous and current rows when the edit list is not needed.
def two_row(a, b, ins, delete, sub):
    check_costs(ins, delete, sub)
    if len(b) > len(a):
        a, b = b, a
        ins, delete = delete, ins  # Reversing direction also reverses these costs.
    prev = [j * ins for j in range(len(b) + 1)]
    for i in range(1, len(a) + 1):
        cur = [i * delete] + [0] * len(b)
        for j in range(1, len(b) + 1):
            change = 0 if a[i - 1] == b[j - 1] else sub
            cur[j] = min(prev[j] + delete, cur[j - 1] + ins, prev[j - 1] + change)
        prev = cur
    return prev[-1]


# Apply the edit list and independently add its cost.
def replay(a, edits, ins, delete, sub):
    pos, result, cost = 0, "", 0
    for action, old, new in edits:
        if action != "insert":
            if pos >= len(a) or a[pos] != old:
                return None, None
            pos += 1
        if action == "match":
            if old != new:
                return None, None
            result += new
        elif action == "substitute":
            result += new
            cost += sub
        elif action == "insert":
            result += new
            cost += ins
        elif action == "delete":
            cost += delete
        else:
            return None, None
    return (result, cost) if pos == len(a) else (None, None)


# Check normal, boundary, asymmetric, tie and invalid inputs against known answers.
def test():
    cases = [
        ("", "", 1, 1, 1, 0),
        ("cat", "cat", 1, 1, 1, 0),
        ("", "abc", 2, 3, 4, 6),
        ("abc", "", 2, 3, 4, 9),
        ("cat", "cut", 1, 1, 1, 1),
        ("cat", "cut", 1, 1, 5, 2),
        ("a", "b", 1, 1, 2, 2),
        ("a", "ab", 2, 5, 3, 2),
        ("ab", "a", 2, 5, 3, 5),
        ("a", "b", 0, 3, 1, 1),
        ("aaaaaa", "bbbbbb", 1, 1, 1, 6),
        ("sameword", "sameword", 2, 3, 4, 0),
    ]
    for a, b, ins, delete, sub, expected in cases:
        cost, edits = full_dp(a, b, ins, delete, sub)
        assert cost == expected and two_row(a, b, ins, delete, sub) == expected
        assert naive(a, b, ins, delete, sub) == expected
        assert replay(a, edits, ins, delete, sub) == (b, cost)
        assert two_row(b, a, delete, ins, sub) == cost
    for bad in (-1, 1.5, "x"):
        try:
            full_dp("a", "b", bad, 1, 1)
            raise AssertionError("Invalid cost accepted")
        except ValueError:
            pass
    # Check every pair of short binary strings under different cost settings.
    import itertools

    words = [
        "".join(chars) for n in range(4) for chars in itertools.product("ab", repeat=n)
    ]
    count = 0
    for a in words:
        for b in words:
            for costs in ((1, 1, 1), (1, 1, 5), (2, 5, 3), (0, 3, 1), (0, 0, 0)):
                score, edits = full_dp(a, b, *costs)
                assert score == naive(a, b, *costs) == two_row(a, b, *costs)
                assert replay(a, edits, *costs) == (b, score)
                count += 1
    print(
        "PASS:",
        len(cases),
        "test cases, 3 invalid costs and",
        count,
        "small comparisons",
    )


# Time each method repeatedly; memory is a separate tracemalloc peak measurement.
def benchmark():
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    folder = Path(__file__).resolve().parent
    rows = []
    for size in (2, 4, 6, 8, 16, 32, 64, 128):
        a, b = "a" * size, "b" * size
        methods = [("full_dp", full_dp), ("two_row", two_row)]
        if size <= 8:
            methods.insert(0, ("naive", naive))
        expected = size  # Each mismatch costs one with unit weights.
        for name, method in methods:
            samples = []
            for _ in range(5):
                start = time.perf_counter()
                result = method(a, b, 1, 1, 1)
                samples.append((time.perf_counter() - start) * 1000)
                score = result[0] if name == "full_dp" else result
                assert score == expected
                if name == "full_dp":
                    assert replay(a, result[1], 1, 1, 1) == (b, expected)
            tracemalloc.start()
            method(a, b, 1, 1, 1)
            _, peak = tracemalloc.get_traced_memory()
            tracemalloc.stop()
            rows.append(
                [
                    size,
                    name,
                    *samples,
                    statistics.median(samples),
                    peak,
                    size * size if name != "naive" else "",
                    expected,
                    "PASS",
                ]
            )
    with open(folder / "results.csv", "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(
            [
                "length",
                "method",
                "sample1_ms",
                "sample2_ms",
                "sample3_ms",
                "sample4_ms",
                "sample5_ms",
                "median_ms",
                "peak_bytes",
                "dp_cells",
                "cost",
                "correct",
            ]
        )
        writer.writerows(rows)
    for name in ("full_dp", "two_row"):
        subset = [row for row in rows if row[1] == name]
        plt.plot([r[0] for r in subset], [r[7] for r in subset], marker="o", label=name)
    plt.xlabel("Length of each string")
    plt.ylabel("Median time (milliseconds)")
    plt.title("Weighted edit distance: Python DP methods")
    plt.legend()
    plt.tight_layout()
    plt.savefig(folder / "runtime.png")
    print(
        "Python:",
        sys.version.split()[0],
        "| Platform:",
        platform.platform(),
        "| CPU:",
        platform.machine(),
    )
    print("Wrote results.csv and runtime.png in", folder)


# Read command-line input and show the unit-cost and weighted paths.
def main():
    if sys.argv[1:] == ["--test"]:
        test()
    elif sys.argv[1:] == ["--benchmark"]:
        benchmark()
    elif len(sys.argv) == 6:
        a, b = sys.argv[1:3]
        try:
            ins, delete, sub = map(int, sys.argv[3:])
            check_costs(ins, delete, sub)
        except ValueError:
            print("Error: costs must be non-negative whole numbers")
            return 1
        for label, costs in [
            ("Unit costs", (1, 1, 1)),
            ("Weighted costs", (ins, delete, sub)),
        ]:
            score, edits = full_dp(a, b, *costs)
            print(label, ":", score)
            for action, old, new in edits:
                print(" ", action, repr(old), "->", repr(new))
            print(
                "  Replay:",
                "PASS" if replay(a, edits, *costs) == (b, score) else "FAIL",
            )
        print("Two-row weighted cost:", two_row(a, b, ins, delete, sub))
    else:
        print("Usage: python3 main.py A B insert_cost delete_cost substitute_cost")
        print("       python3 main.py --test  |  python3 main.py --benchmark")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
