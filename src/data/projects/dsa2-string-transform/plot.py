# plot.py : draws the three graphs from results.csv
# DSA II Case Study #148: minimum-cost string transformation with operation weights
# Run (in this folder, after ./benchmark):  python3 plot.py
import csv
import matplotlib
matplotlib.use("Agg")  # save to files, no window
import matplotlib.pyplot as plt

rows = list(csv.DictReader(open("results.csv")))
for r in rows:
    r["ns_per_cell"] = float(r["median_us"]) * 1000 / (int(r["m"]) * int(r["n"]))

names = {"naive": "Naive recursion", "full_dp": "Full table DP", "two_row": "Two-row DP"}
marks = {"naive": "s", "full_dp": "o", "two_row": "^"}
colors = {"naive": "tab:blue", "full_dp": "tab:orange", "two_row": "tab:green"}  # same in all graphs


# one graph: a column of the "nothing in common" rows against the length n
def draw(filename, methods, column, ylabel, title, smallest, logy):
    plt.figure(figsize=(8, 4.2))
    for method in methods:
        x, y = [], []
        for r in rows:
            if r["suite"] == "disjoint" and r["method"] == method and int(r["n"]) >= smallest:
                x.append(int(r["n"]))
                y.append(float(r[column]))
        plt.plot(x, y, marker=marks[method], color=colors[method], label=names[method])
    plt.xscale("log", base=2)
    if logy:
        plt.yscale("log")
    plt.xlabel("length of each string (n)")
    plt.ylabel(ylabel)
    plt.title(title)
    plt.grid(alpha=0.3)
    plt.legend()
    plt.tight_layout()
    plt.savefig(filename, dpi=160)
    plt.close()


draw("runtime.png", ["naive", "full_dp", "two_row"], "median_us",
     "median time per call (microseconds)", "Running time, nothing in common", 1, True)
draw("per_cell.png", ["full_dp", "two_row"], "ns_per_cell",
     "nanoseconds per table cell", "Time per cell (flat means time grows like n x n)", 16, False)
draw("memory.png", ["full_dp", "two_row"], "memory_bytes",
     "bytes for the table or rows", "Memory used by the two DP methods", 1, True)
print("wrote runtime.png, per_cell.png, memory.png")
