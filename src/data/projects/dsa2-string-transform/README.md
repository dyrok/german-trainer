# Source Code & Validation Pack — Case Study #148

**Student:** Neel Prabir Singh  
**Roll Number:** 150096725058  
**Cohort:** Jeff Bezos  
**Program / Batch:** B.Tech CSE (2025–2029) · Semester III  
**Institution:** ITM Skills University — School of Future Tech  

---

Clean, beginner-friendly C++17 implementation of **Minimum-Cost String Transformation with Operation Weights**, strictly separating core algorithmic logic (`edit_distance.hpp` / `edit_distance.cpp`, zero console/file I/O) from tests, benchmarks, and CLI display.

## Files

| File | Responsibility |
| :--- | :--- |
| `edit_distance.hpp` / `edit_distance.cpp` | Pure core library (zero `cout`/`cin`): `naiveEditDistance` recursive oracle, `weightedEditDP` 2D table (`vector<vector<int>>`) + `while (i > 0 || j > 0)` backtracking, `unitCostLevenshtein` wrapper, `spaceOptimizedDP` two-row `O(min(m, n))` DP, and `replayAndCheck` step-by-step verifier. |
| `test_suite.cpp` | Automated tests covering normal cases, boundary cases (empty, identical, asymmetric costs, ties, zero weights), adversarial cases (2500×2500 stress + tiny/identical cases favoring baseline), and invalid inputs (negative/oversized weights + corrupted edit scripts). |
| `benchmark.cpp` | Multi-size controlled benchmarks using `chrono::high_resolution_clock` with warm-up, repeated trials, mean/median timings, ops count, memory bytes, and status -> writes `../benchmarks/raw_results.csv` and prints a formatted summary table. |
| `cli_demo.cpp` | Command-line comparison between Unit-Cost Levenshtein `(1,1,1)` and Weighted DP + 1D Space-Opt DP + `replayAndCheck`. |
| `build_and_run.sh` | One-command build, test run, CLI comparison, and benchmark generation. |

## Build & Run Commands

From `project-deliverables/src/`:

```bash
chmod +x build_and_run.sh
bash build_and_run.sh
```

Or compile and run individual targets manually:

```bash
mkdir -p build
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp test_suite.cpp -o build/test_suite
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp benchmark.cpp -o build/benchmark
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp cli_demo.cpp -o build/cli_demo

./build/test_suite
./build/cli_demo cat cut 1 1 5
./build/benchmark ../benchmarks/raw_results.csv
```
