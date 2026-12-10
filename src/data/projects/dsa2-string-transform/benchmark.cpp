/*
 * ============================================================================
 * File:        benchmark.cpp
 * Case Study:  #148 — Minimum-Cost String Transformation with Operation Weights
 * Course:      Data Structures and Algorithms II (Semester III : Sprint II)
 *
 * Student:     Neel Prabir Singh
 * Roll Number: 150096725058
 * Cohort:      Jeff Bezos
 * Program:     B.Tech CSE (2025-2029) · Semester III
 * Institution: ITM Skills University — School of Future Tech
 *
 * Purpose:     Controlled benchmark runner across small, large, skewed, and
 *              identical string regimes. Records mean, median, ops, memory,
 *              and correctness status to CSV and prints a clean summary table.
 * ============================================================================
 */

#include "edit_distance.hpp"

#include <algorithm>
#include <chrono>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

// Stores one complete row of benchmark data for both stdout display and CSV export
struct BenchRow {
    string suite;
    int m;
    int n;
    string caseType;
    string method;
    int trials;
    int batchReps;
    double meanUs;
    double medianUs;
    long long opsCount;
    long long memoryBytes;
    int minCost;
    string status;
};

// Method IDs so one clean timing loop handles all three algorithms uniformly
const int METHOD_NAIVE = 1;
const int METHOD_2D_DP = 2;
const int METHOD_1D_OPT = 3;

// Builds a deterministic repeating pattern string (e.g., "ABCDEFGHIJKLM...")
string makePattern(int length, char startChar, int span) {
    string s(length, startChar);
    for (int i = 0; i < length; i++) {
        s[i] = (char)(startChar + (i % span));
    }
    return s;
}

double computeMean(const vector<double>& samples) {
    double sum = 0.0;
    for (int i = 0; i < (int)samples.size(); i++) {
        sum += samples[i];
    }
    return sum / (double)samples.size();
}

double computeMedian(vector<double> samples) {
    sort(samples.begin(), samples.end());
    int k = (int)samples.size();
    if (k % 2 == 1) {
        return samples[k / 2];
    }
    return 0.5 * (samples[k / 2 - 1] + samples[k / 2]);
}

// Runs warm-up + `trials` repeated timed batches for the chosen method
BenchRow measureMethod(const string& suite,
                       int m, int n,
                       const string& caseType,
                       const string& methodName,
                       int methodId,
                       const string& a, const string& b,
                       int insCost, int delCost, int subCost,
                       int trials, int batchReps,
                       int expectedCost, bool refVerified) {
    long long ops = 0;
    long long mem = 0;
    int cost = 0;

    // 1. Warm-up run (warms instruction cache and confirms baseline output)
    if (methodId == METHOD_NAIVE) {
        cost = naiveEditDistance(a, b, insCost, delCost, subCost, ops);
        mem = 0;
    } else if (methodId == METHOD_2D_DP) {
        EditResult r = weightedEditDP(a, b, insCost, delCost, subCost);
        cost = r.minCost;
        ops = r.opsCount;
        mem = r.memoryBytes;
    } else {
        cost = spaceOptimizedDP(a, b, insCost, delCost, subCost, mem, ops);
    }

    vector<double> trialTimesUs;
    trialTimesUs.reserve(trials);

    bool allBatchesCorrect = refVerified && (cost == expectedCost);

    // 2. Repeated timed trials using high_resolution_clock
    for (int t = 0; t < trials; t++) {
        long long batchCostSum = 0;

        auto tStart = chrono::high_resolution_clock::now();
        for (int rep = 0; rep < batchReps; rep++) {
            if (methodId == METHOD_NAIVE) {
                cost = naiveEditDistance(a, b, insCost, delCost, subCost, ops);
                mem = 0;
            } else if (methodId == METHOD_2D_DP) {
                EditResult r = weightedEditDP(a, b, insCost, delCost, subCost);
                cost = r.minCost;
                ops = r.opsCount;
                mem = r.memoryBytes;
            } else {
                cost = spaceOptimizedDP(a, b, insCost, delCost, subCost, mem, ops);
            }
            batchCostSum += cost;
        }
        auto tEnd = chrono::high_resolution_clock::now();

        double totalUs = chrono::duration<double, micro>(tEnd - tStart).count();
        trialTimesUs.push_back(totalUs / (double)batchReps);

        // Using batchCostSum guarantees every batch iteration is checked and kept
        if (batchCostSum != (long long)batchReps * (long long)expectedCost) {
            allBatchesCorrect = false;
        }
    }

    BenchRow row;
    row.suite = suite;
    row.m = m;
    row.n = n;
    row.caseType = caseType;
    row.method = methodName;
    row.trials = trials;
    row.batchReps = batchReps;
    row.meanUs = computeMean(trialTimesUs);
    row.medianUs = computeMedian(trialTimesUs);
    row.opsCount = ops;
    row.memoryBytes = mem;
    row.minCost = cost;
    row.status = allBatchesCorrect ? "PASS" : "FAIL";
    return row;
}

int main(int argc, char* argv[]) {
    string outCsv = "../benchmarks/raw_results.csv";
    if (argc >= 2) {
        outCsv = argv[1];
    }

    // Standard realistic weights: substitution slightly cheaper than delete + insert
    int insCost = 2;
    int delCost = 3;
    int subCost = 4;

    vector<BenchRow> rows;

    // 1. Small-N Suite: Compare Naive Baseline vs 2D DP vs 1D Space-Opt DP
    vector<int> smallSizes = {1, 2, 3, 4, 6, 8, 10, 12, 13};
    for (int k = 0; k < (int)smallSizes.size(); k++) {
        int sz = smallSizes[k];
        string a = makePattern(sz, 'A', 13); // 'A'..'M'
        string b = makePattern(sz, 'N', 13); // 'N'..'Z' (disjoint -> 0 matches)

        EditResult ref = weightedEditDP(a, b, insCost, delCost, subCost);
        ReplayResult rep = replayAndCheck(a, b, ref.steps, insCost, delCost, subCost);
        bool refOk = rep.valid && (rep.totalCost == ref.minCost);

        int dpTrials = 11;
        int dpBatch = (sz <= 4) ? 2000 : 500;
        int naiveTrials = (sz >= 12) ? 3 : 9;
        int naiveBatch = (sz <= 4) ? 2000 : (sz <= 8 ? 50 : 1);

        rows.push_back(measureMethod("small_dissimilar", sz, sz, "disjoint_labels",
                                     "baseline_naive", METHOD_NAIVE, a, b,
                                     insCost, delCost, subCost,
                                     naiveTrials, naiveBatch, ref.minCost, refOk));
        rows.push_back(measureMethod("small_dissimilar", sz, sz, "disjoint_labels",
                                     "primary_2d_dp", METHOD_2D_DP, a, b,
                                     insCost, delCost, subCost,
                                     dpTrials, dpBatch, ref.minCost, refOk));
        rows.push_back(measureMethod("small_dissimilar", sz, sz, "disjoint_labels",
                                     "space_opt_1d_dp", METHOD_1D_OPT, a, b,
                                     insCost, delCost, subCost,
                                     dpTrials, dpBatch, ref.minCost, refOk));
    }

    // 2. Medium-to-Large Scaling Suite: 2D DP vs 1D Space-Opt DP
    vector<int> largeSizes = {16, 32, 64, 128, 256, 512, 1024, 2048, 4096};
    for (int k = 0; k < (int)largeSizes.size(); k++) {
        int sz = largeSizes[k];
        string a = makePattern(sz, 'A', 13);
        string b = makePattern(sz, 'N', 13);

        EditResult ref = weightedEditDP(a, b, insCost, delCost, subCost);
        ReplayResult rep = replayAndCheck(a, b, ref.steps, insCost, delCost, subCost);
        bool refOk = rep.valid && (rep.totalCost == ref.minCost);

        int trials = 9;
        int batch = 1;
        if (sz <= 32)       { trials = 11; batch = 200; }
        else if (sz <= 128) { trials = 11; batch = 30; }
        else if (sz <= 512) { trials = 9;  batch = 5; }
        else if (sz <= 2048){ trials = 7;  batch = 1; }
        else                { trials = 5;  batch = 1; }

        rows.push_back(measureMethod("large_dissimilar", sz, sz, "disjoint_labels",
                                     "primary_2d_dp", METHOD_2D_DP, a, b,
                                     insCost, delCost, subCost,
                                     trials, batch, ref.minCost, refOk));
        rows.push_back(measureMethod("large_dissimilar", sz, sz, "disjoint_labels",
                                     "space_opt_1d_dp", METHOD_1D_OPT, a, b,
                                     insCost, delCost, subCost,
                                     trials, batch, ref.minCost, refOk));
    }

    // 3. Skewed Size Suite: Verifies O(min(m, n)) memory invariance under asymmetric costs
    int skewedM[2] = {4000, 16};
    int skewedN[2] = {16, 4000};
    for (int k = 0; k < 2; k++) {
        int m = skewedM[k];
        int n = skewedN[k];
        string a = makePattern(m, 'A', 13);
        string b = makePattern(n, 'N', 13);

        EditResult ref = weightedEditDP(a, b, 1, 4, 10);
        ReplayResult rep = replayAndCheck(a, b, ref.steps, 1, 4, 10);
        bool refOk = rep.valid && (rep.totalCost == ref.minCost);

        rows.push_back(measureMethod("skewed", m, n, "asymmetric_skewed",
                                     "primary_2d_dp", METHOD_2D_DP, a, b,
                                     1, 4, 10, 9, 5, ref.minCost, refOk));
        rows.push_back(measureMethod("skewed", m, n, "asymmetric_skewed",
                                     "space_opt_1d_dp", METHOD_1D_OPT, a, b,
                                     1, 4, 10, 9, 5, ref.minCost, refOk));
    }

    // 4. Already-Clean Identical Strings: Baseline O(n) diagonal vs O(n^2) DP
    vector<int> identicalSizes = {16, 128, 512};
    for (int k = 0; k < (int)identicalSizes.size(); k++) {
        int sz = identicalSizes[k];
        string clean = makePattern(sz, 'A', 26);
        int batch = (sz <= 128) ? 50 : 10;

        rows.push_back(measureMethod("identical_clean", sz, sz, "identical_labels",
                                     "baseline_naive", METHOD_NAIVE, clean, clean,
                                     insCost, delCost, subCost, 9, batch, 0, true));
        rows.push_back(measureMethod("identical_clean", sz, sz, "identical_labels",
                                     "primary_2d_dp", METHOD_2D_DP, clean, clean,
                                     insCost, delCost, subCost, 9, batch, 0, true));
        rows.push_back(measureMethod("identical_clean", sz, sz, "identical_labels",
                                     "space_opt_1d_dp", METHOD_1D_OPT, clean, clean,
                                     insCost, delCost, subCost, 9, batch, 0, true));
    }

    // Write full CSV output
    ofstream csv(outCsv);
    if (!csv) {
        cerr << "Error: could not write CSV file: " << outCsv << "\n";
        return 1;
    }

    csv << "suite,m,n,case_type,method,trials,batch_reps,mean_us,median_us,ops_count,memory_bytes,min_cost,correct\n";
    csv << fixed << setprecision(4);
    for (int i = 0; i < (int)rows.size(); i++) {
        BenchRow r = rows[i];
        csv << r.suite << "," << r.m << "," << r.n << "," << r.caseType << ","
            << r.method << "," << r.trials << "," << r.batchReps << ","
            << r.meanUs << "," << r.medianUs << "," << r.opsCount << ","
            << r.memoryBytes << "," << r.minCost << "," << r.status << "\n";
    }
    csv.close();

    // Print concise hardware/software context and clean summary table to stdout
    cout << "=== Weighted String Transformation Benchmarks (Case Study #148) ===\n";
    cout << "Compiler: " << __VERSION__ << " | C++17 (-O2) | Clock: high_resolution_clock\n";
    cout << "Records : " << rows.size() << " runs written to " << outCsv << "\n\n";

    cout << left << setw(17) << "Suite"
         << setw(11) << "Size(m,n)"
         << setw(17) << "Method"
         << right << setw(12) << "Median(us)"
         << setw(13) << "Ops"
         << setw(11) << "Mem(B)"
         << setw(7) << "Status" << "\n";
    cout << string(88, '-') << "\n";

    for (int i = 0; i < (int)rows.size(); i++) {
        BenchRow r = rows[i];
        string szText = to_string(r.m) + "x" + to_string(r.n);
        cout << left << setw(17) << r.suite
             << setw(11) << szText
             << setw(17) << r.method
             << right << setw(12) << fixed << setprecision(2) << r.medianUs
             << setw(13) << r.opsCount
             << setw(11) << r.memoryBytes
             << setw(7) << r.status << "\n";
    }

    return 0;
}
