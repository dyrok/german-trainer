/*
 * ============================================================================
 * File:        test_suite.cpp
 * Case Study:  #148 — Minimum-Cost String Transformation with Operation Weights
 * Course:      Data Structures and Algorithms II (Semester III : Sprint II)
 *
 * Student:     Neel Prabir Singh
 * Roll Number: 150096725058
 * Cohort:      Jeff Bezos
 * Program:     B.Tech CSE (2025-2029) · Semester III
 * Institution: ITM Skills University — School of Future Tech
 *
 * Purpose:     Automated test suite covering normal, boundary, adversarial,
 *              and invalid input cases with independent oracle & replay checks.
 * ============================================================================
 */

#include "edit_distance.hpp"

#include <chrono>
#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;

int passedCount = 0;
int failedCount = 0;

// Prints a single [PASS] or [FAIL] line and updates global test counters
void reportCheck(bool condition, const string& testName, const string& detail) {
    if (condition) {
        passedCount++;
        cout << "[PASS] " << testName;
        if (!detail.empty()) {
            cout << " (" << detail << ")";
        }
        cout << "\n";
    } else {
        failedCount++;
        cout << "[FAIL] " << testName;
        if (!detail.empty()) {
            cout << " -- " << detail;
        }
        cout << "\n";
    }
}

// Runs 2D DP, 1D Space-Opt DP, Replay Verifier, and Naive Oracle (for small strings)
void verifyAllMethods(const string& testName,
                      const string& a, const string& b,
                      int insCost, int delCost, int subCost,
                      int expectedCost) {
    EditResult dpRes = weightedEditDP(a, b, insCost, delCost, subCost);

    long long optMem = 0;
    long long optOps = 0;
    int optCost = spaceOptimizedDP(a, b, insCost, delCost, subCost, optMem, optOps);

    ReplayResult replay = replayAndCheck(a, b, dpRes.steps, insCost, delCost, subCost);

    bool ok = (dpRes.minCost == expectedCost) &&
              (optCost == dpRes.minCost) &&
              replay.valid &&
              (replay.finalString == b) &&
              (replay.totalCost == dpRes.minCost);

    string info = "cost=" + to_string(dpRes.minCost) +
                  ", steps=" + to_string(dpRes.steps.size());

    // Cross-check against the independent naive recursive oracle on small strings
    if (a.size() <= 10 && b.size() <= 10) {
        long long oracleCalls = 0;
        int oracleCost = naiveEditDistance(a, b, insCost, delCost, subCost, oracleCalls);
        if (oracleCost != dpRes.minCost) {
            ok = false;
        }
        info += ", oracleCalls=" + to_string(oracleCalls);
    }

    if (!replay.valid) {
        info += ", replayErr=" + replay.reason;
    }

    reportCheck(ok, testName, info);
}

int main() {
    cout << "=== Case Study #148: Weighted Edit Distance Test Suite ===\n\n";

    // ------------------------------------------------------------------------
    // 1. NORMAL CASES (realistic catalog label cleaning + weight flip)
    // ------------------------------------------------------------------------
    cout << "--- 1. Normal Cases & Weight Sensitivity ---\n";
    verifyAllMethods("Normal: SKU_0123 -> SKU-0123 (1,1,1)",
                     "SKU_0123", "SKU-0123", 1, 1, 1, 1);
    verifyAllMethods("Normal: cofee -> coffee (4,1,2)",
                     "cofee", "coffee", 4, 1, 2, 4);
    verifyAllMethods("Normal: apple-pro -> apple pro (1,1,5)",
                     "apple-pro", "apple pro", 1, 1, 5, 2);
    verifyAllMethods("Normal: kitten -> sitting (1,1,1)",
                     "kitten", "sitting", 1, 1, 1, 3);
    verifyAllMethods("Normal: kitten -> sitting (2,2,3)",
                     "kitten", "sitting", 2, 2, 3, 8);

    // Explicit comparison: Unit-Cost Levenshtein vs Weighted DP on "cat" -> "cut"
    EditResult unitRes = unitCostLevenshtein("cat", "cut");
    EditResult weightedRes = weightedEditDP("cat", "cut", 1, 1, 5);
    bool unitUsedSub = (unitRes.minCost == 1 && unitRes.steps.size() == 3 &&
                        unitRes.steps[1].op == "SUBSTITUTE");
    bool weightedFlipped = (weightedRes.minCost == 2 && weightedRes.steps.size() == 4 &&
                            weightedRes.steps[1].op == "DELETE" &&
                            weightedRes.steps[2].op == "INSERT");
    reportCheck(unitUsedSub && weightedFlipped,
                "Cost sensitivity flip: cat -> cut",
                "unit=(SUB, cost=1) vs (1,1,5)=(DEL+INS, cost=2)");

    // ------------------------------------------------------------------------
    // 2. BOUNDARY CASES (empty, single char, identical, asymmetric, ties, zero)
    // ------------------------------------------------------------------------
    cout << "\n--- 2. Boundary Cases ---\n";
    verifyAllMethods("Boundary: empty -> empty", "", "", 2, 3, 4, 0);
    verifyAllMethods("Boundary: empty -> ABC", "", "ABC", 2, 5, 4, 6);
    verifyAllMethods("Boundary: ABC -> empty", "ABC", "", 2, 5, 4, 15);
    verifyAllMethods("Boundary: identical TAG-99A", "TAG-99A", "TAG-99A", 3, 4, 7, 0);
    verifyAllMethods("Boundary: single char match X -> X", "X", "X", 5, 5, 5, 0);
    verifyAllMethods("Boundary: single char A -> B (2,1,5)", "A", "B", 2, 1, 5, 3);

    // Asymmetric costs test both growth and shrink directions for 1D string swap
    verifyAllMethods("Boundary: asymmetric grow AB -> ABCD (1,4,10)",
                     "AB", "ABCD", 1, 4, 10, 2);
    verifyAllMethods("Boundary: asymmetric shrink ABCD -> AB (1,4,10)",
                     "ABCD", "AB", 1, 4, 10, 8);
    verifyAllMethods("Boundary: zero insert cost ac -> abcd (0,3,5)",
                     "ac", "abcd", 0, 3, 5, 0);

    // Deterministic tie-breaking: A -> B with (1,1,2) ties SUB(2) vs DEL+INS(2)
    EditResult tieRes = weightedEditDP("A", "B", 1, 1, 2);
    ReplayResult tieReplay = replayAndCheck("A", "B", tieRes.steps, 1, 1, 2);
    reportCheck(tieRes.minCost == 2 && tieReplay.valid &&
                tieRes.steps.size() == 1 && tieRes.steps[0].op == "SUBSTITUTE",
                "Boundary: deterministic tie prefers SUBSTITUTE",
                "A->B under (1,1,2) picks SUB");

    // Invariant check: A -> A uses only MATCH operations even with zero edit costs
    EditResult idRes = weightedEditDP("SKU-42", "SKU-42", 0, 0, 0);
    bool allMatch = (idRes.minCost == 0 && idRes.steps.size() == 6);
    for (int k = 0; k < (int)idRes.steps.size(); k++) {
        if (idRes.steps[k].op != "MATCH") {
            allMatch = false;
        }
    }
    reportCheck(allMatch, "Invariant: A -> A gives cost 0 and all MATCH", "");

    // ------------------------------------------------------------------------
    // 3. ADVERSARIAL CASES
    // ------------------------------------------------------------------------
    cout << "\n--- 3. Adversarial Cases ---\n";

    // Adversarial A: Stresses Primary 2D DP with 2500 x 2500 completely disjoint labels
    string bigA(2500, 'A');
    string bigB(2500, 'Z');
    EditResult bigDP = weightedEditDP(bigA, bigB, 2, 3, 4);
    long long bigOptMem = 0;
    long long bigOptOps = 0;
    int bigOptCost = spaceOptimizedDP(bigA, bigB, 2, 3, 4, bigOptMem, bigOptOps);
    ReplayResult bigReplay = replayAndCheck(bigA, bigB, bigDP.steps, 2, 3, 4);

    reportCheck(bigDP.minCost == 10000 && bigOptCost == 10000 &&
                bigReplay.valid && bigDP.memoryBytes > bigOptMem * 1000,
                "Adversarial A (stresses 2D DP): 2500x2500 disjoint",
                "2D=" + to_string(bigDP.memoryBytes / 1024) + "KB vs 1D=" +
                to_string(bigOptMem / 1024) + "KB");

    // Adversarial B1: Tiny 1-char batch favoring Baseline Naive (0 heap allocs vs vector alloc)
    int tinyIters = 50000;
    long long naiveSum1 = 0;
    long long dpSum1 = 0;
    long long tmpCalls = 0;

    auto t0 = chrono::high_resolution_clock::now();
    for (int k = 0; k < tinyIters; k++) {
        naiveSum1 += naiveEditDistance("A", "B", 2, 3, 4, tmpCalls);
    }
    auto t1 = chrono::high_resolution_clock::now();
    for (int k = 0; k < tinyIters; k++) {
        dpSum1 += weightedEditDP("A", "B", 2, 3, 4).minCost;
    }
    auto t2 = chrono::high_resolution_clock::now();

    double tinyNaiveUs = chrono::duration<double, micro>(t1 - t0).count();
    double tinyDpUs = chrono::duration<double, micro>(t2 - t1).count();
    reportCheck((naiveSum1 == dpSum1) && (tinyNaiveUs < tinyDpUs),
                "Adversarial B1 (favors baseline): 50k tiny 1x1 calls",
                "naive=" + to_string((long long)tinyNaiveUs) + "us vs 2D_DP=" +
                to_string((long long)tinyDpUs) + "us");

    // Adversarial B2: Identical 300-char strings favoring Baseline (O(n) diagonal vs O(n^2) DP)
    string clean300(300, 'X');
    int cleanIters = 200;
    long long naiveSum2 = 0;
    long long dpSum2 = 0;

    auto t3 = chrono::high_resolution_clock::now();
    for (int k = 0; k < cleanIters; k++) {
        naiveSum2 += naiveEditDistance(clean300, clean300, 1, 1, 2, tmpCalls);
    }
    auto t4 = chrono::high_resolution_clock::now();
    for (int k = 0; k < cleanIters; k++) {
        dpSum2 += weightedEditDP(clean300, clean300, 1, 1, 2).minCost;
    }
    auto t5 = chrono::high_resolution_clock::now();

    double cleanNaiveUs = chrono::duration<double, micro>(t4 - t3).count();
    double cleanDpUs = chrono::duration<double, micro>(t5 - t4).count();
    reportCheck((naiveSum2 == 0) && (dpSum2 == 0) && (cleanNaiveUs < cleanDpUs),
                "Adversarial B2 (favors baseline): 300-char identical",
                "naive=" + to_string((long long)cleanNaiveUs) + "us vs 2D_DP=" +
                to_string((long long)cleanDpUs) + "us");

    // ------------------------------------------------------------------------
    // 4. INVALID INPUTS & CORRUPTED REPLAY REJECTION
    // ------------------------------------------------------------------------
    cout << "\n--- 4. Invalid Input Rejection ---\n";

    bool caughtNegIns = false;
    try {
        weightedEditDP("a", "b", -1, 1, 1);
    } catch (const invalid_argument&) {
        caughtNegIns = true;
    }
    reportCheck(caughtNegIns, "Invalid: negative insCost rejected by 2D DP", "");

    bool caughtNegDel = false;
    try {
        long long calls = 0;
        naiveEditDistance("a", "b", 1, -2, 1, calls);
    } catch (const invalid_argument&) {
        caughtNegDel = true;
    }
    reportCheck(caughtNegDel, "Invalid: negative delCost rejected by Naive", "");

    bool caughtNegSub = false;
    try {
        long long mem = 0, ops = 0;
        spaceOptimizedDP("a", "b", 1, 1, -3, mem, ops);
    } catch (const invalid_argument&) {
        caughtNegSub = true;
    }
    reportCheck(caughtNegSub, "Invalid: negative subCost rejected by 1D DP", "");

    bool caughtTooLarge = false;
    try {
        weightedEditDP("a", "b", 500000, 1, 1);
    } catch (const invalid_argument&) {
        caughtTooLarge = true;
    }
    reportCheck(caughtTooLarge, "Invalid: oversized cost > 100000 rejected", "");

    // Corrupted edit step (wrong source char) rejected by replayAndCheck
    EditStep badStep{"SUBSTITUTE", 0, 0, 'Z', 'B', 1};
    vector<EditStep> badScript = {badStep};
    ReplayResult badReplay = replayAndCheck("A", "B", badScript, 1, 1, 1);
    reportCheck(!badReplay.valid, "Invalid: corrupted edit script rejected", badReplay.reason);

    // Incomplete edit script (stops too early) rejected by replayAndCheck
    vector<EditStep> emptyScript;
    ReplayResult shortReplay = replayAndCheck("AB", "AB", emptyScript, 1, 1, 1);
    reportCheck(!shortReplay.valid, "Invalid: incomplete edit script rejected", shortReplay.reason);

    cout << "\n=== Test Summary: " << passedCount << " passed, "
         << failedCount << " failed ===\n";

    return (failedCount == 0) ? EXIT_SUCCESS : EXIT_FAILURE;
}
