/*
 * ============================================================================
 * File:        edit_distance.cpp
 * Case Study:  #148 — Minimum-Cost String Transformation with Operation Weights
 * Course:      Data Structures and Algorithms II (Semester III : Sprint II)
 *
 * Student:     Neel Prabir Singh
 * Roll Number: 150096725058
 * Cohort:      Jeff Bezos
 * Program:     B.Tech CSE (2025-2029) · Semester III
 * Institution: ITM Skills University — School of Future Tech
 *
 * Purpose:     Implements all core weighted edit distance algorithms and the
 *              independent replay verifier with zero console or file I/O.
 * ============================================================================
 */

#include "edit_distance.hpp"

#include <algorithm>
#include <stdexcept>

using namespace std;

// Maximum allowed single operation weight so (m + n) * maxWeight stays well
// inside 32-bit signed int range without needing overflow tricks.
const int MAX_SAFE_COST = 100000;

// ----------------------------------------------------------------------------
// Input Validation Helper
// ----------------------------------------------------------------------------
void validateCosts(int insCost, int delCost, int subCost, int lenA, int lenB) {
    // Negative costs make "free cycle" bugs possible and violate edit semantics
    if (insCost < 0 || delCost < 0 || subCost < 0) {
        throw invalid_argument("Operation costs cannot be negative.");
    }

    // Reject weights above MAX_SAFE_COST to keep DP sums safely within 32-bit int
    if (insCost > MAX_SAFE_COST || delCost > MAX_SAFE_COST || subCost > MAX_SAFE_COST) {
        throw invalid_argument("Operation cost exceeds safe limit (100000).");
    }

    // Check worst-case total cost using 64-bit multiplication before allocating DP
    int maxWeight = max(insCost, max(delCost, subCost));
    long long worstCaseTotal = (long long)(lenA + lenB) * (long long)maxWeight;
    if (worstCaseTotal > 2000000000LL) {
        throw invalid_argument("Combined string length and weights risk integer overflow.");
    }
}

// ----------------------------------------------------------------------------
// Recursive Helper for Method 1 (Naive Recursion)
// ----------------------------------------------------------------------------
int naiveHelper(const string& a, const string& b, int i, int j,
                int insCost, int delCost, int subCost,
                long long& recursiveCalls) {
    recursiveCalls++;

    // Base case 1: first i=0 characters of A -> must insert all j characters of B
    if (i == 0) {
        return j * insCost;
    }

    // Base case 2: first j=0 characters of B -> must delete all i characters of A
    if (j == 0) {
        return i * delCost;
    }

    // If the ending characters match, matching them costs 0 (optimal for weights >= 0)
    if (a[i - 1] == b[j - 1]) {
        return naiveHelper(a, b, i - 1, j - 1, insCost, delCost, subCost, recursiveCalls);
    }

    // Otherwise, recursively evaluate all three edit options and pick the cheapest
    int costSub = naiveHelper(a, b, i - 1, j - 1, insCost, delCost, subCost, recursiveCalls) + subCost;
    int costDel = naiveHelper(a, b, i - 1, j,     insCost, delCost, subCost, recursiveCalls) + delCost;
    int costIns = naiveHelper(a, b, i,     j - 1, insCost, delCost, subCost, recursiveCalls) + insCost;

    return min(costSub, min(costDel, costIns));
}

// ----------------------------------------------------------------------------
// 1. Baseline / Direct Method: Naive Recursion
// ----------------------------------------------------------------------------
int naiveEditDistance(const string& a, const string& b,
                      int insCost, int delCost, int subCost,
                      long long& recursiveCalls) {
    int m = (int)a.size();
    int n = (int)b.size();
    validateCosts(insCost, delCost, subCost, m, n);

    recursiveCalls = 0;
    return naiveHelper(a, b, m, n, insCost, delCost, subCost, recursiveCalls);
}

// ----------------------------------------------------------------------------
// 2. Primary Algorithm: 2D Weighted DP + Backtracking
// ----------------------------------------------------------------------------
EditResult weightedEditDP(const string& a, const string& b,
                          int insCost, int delCost, int subCost) {
    int m = (int)a.size();
    int n = (int)b.size();
    validateCosts(insCost, delCost, subCost, m, n);

    // dp[i][j] stores the minimum cost to convert first i chars of A into first j chars of B
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));

    // Base cases: first column (delete i chars from A) and first row (insert j chars into A)
    for (int i = 1; i <= m; i++) {
        dp[i][0] = i * delCost;
    }
    for (int j = 1; j <= n; j++) {
        dp[0][j] = j * insCost;
    }

    long long opsCount = m + n; // Count base-case cells filled

    // Fill the DP table bottom-up from smaller prefixes to full strings
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            // Diagonal move costs 0 if chars match, or subCost if they differ
            int diagStep = (a[i - 1] == b[j - 1]) ? 0 : subCost;

            int costDiag = dp[i - 1][j - 1] + diagStep; // MATCH or SUBSTITUTE
            int costDel  = dp[i - 1][j]     + delCost;  // DELETE a[i - 1]
            int costIns  = dp[i][j - 1]     + insCost;  // INSERT b[j - 1]

            dp[i][j] = min(costDiag, min(costDel, costIns));
            opsCount++;
        }
    }

    // Backtrack from bottom-right dp[m][n] to top-left dp[0][0] to recover the edit steps.
    // Note: Checking INSERT before DELETE in reverse order makes forward order prefer:
    //       MATCH / SUBSTITUTE -> DELETE -> INSERT
    vector<EditStep> steps;
    steps.reserve(m + n);
    int i = m;
    int j = n;

    while (i > 0 || j > 0) {
        opsCount++;

        // First check diagonal (MATCH or SUBSTITUTE)
        if (i > 0 && j > 0) {
            bool isMatch = (a[i - 1] == b[j - 1]);
            int stepCost = isMatch ? 0 : subCost;

            if (dp[i][j] == dp[i - 1][j - 1] + stepCost) {
                EditStep step;
                step.op = isMatch ? "MATCH" : "SUBSTITUTE";
                step.posA = i - 1;
                step.posB = j - 1;
                step.fromChar = a[i - 1];
                step.toChar = b[j - 1];
                step.cost = stepCost;
                steps.push_back(step);

                i--;
                j--;
                continue;
            }
        }

        // Next check left cell (INSERT b[j - 1])
        if (j > 0 && dp[i][j] == dp[i][j - 1] + insCost) {
            EditStep step;
            step.op = "INSERT";
            step.posA = i;
            step.posB = j - 1;
            step.fromChar = '-';
            step.toChar = b[j - 1];
            step.cost = insCost;
            steps.push_back(step);

            j--;
        } else {
            // Otherwise we came from top cell (DELETE a[i - 1])
            EditStep step;
            step.op = "DELETE";
            step.posA = i - 1;
            step.posB = j;
            step.fromChar = a[i - 1];
            step.toChar = '-';
            step.cost = delCost;
            steps.push_back(step);

            i--;
        }
    }

    // Steps were pushed from end to start, so reverse them into left-to-right order
    reverse(steps.begin(), steps.end());

    // Measure approximate heap memory used by the 2D vector and the step vector
    long long memoryBytes = (long long)dp.capacity() * (long long)sizeof(vector<int>);
    for (int row = 0; row <= m; row++) {
        memoryBytes += (long long)dp[row].capacity() * (long long)sizeof(int);
    }
    memoryBytes += (long long)steps.capacity() * (long long)sizeof(EditStep);

    EditResult result;
    result.minCost = dp[m][n];
    result.steps = steps;
    result.opsCount = opsCount;
    result.memoryBytes = memoryBytes;
    return result;
}

// ----------------------------------------------------------------------------
// 3. Standard Unit-Cost Levenshtein (ins = 1, del = 1, sub = 1)
// ----------------------------------------------------------------------------
EditResult unitCostLevenshtein(const string& a, const string& b) {
    return weightedEditDP(a, b, 1, 1, 1);
}

// ----------------------------------------------------------------------------
// 4. Space-Optimized Two-Row DP (Score Only, O(min(m, n)) Space)
// ----------------------------------------------------------------------------
int spaceOptimizedDP(const string& a, const string& b,
                     int insCost, int delCost, int subCost,
                     long long& memoryBytes, long long& opsCount) {
    int m = (int)a.size();
    int n = (int)b.size();
    validateCosts(insCost, delCost, subCost, m, n);

    // Always make the second string shorter so row size is min(m, n).
    // Important: Turning A -> B with (ins, del) costs the exact same as
    // turning B -> A with (del, ins), so we swap BOTH strings and ins/del weights!
    if (m < n) {
        return spaceOptimizedDP(b, a, delCost, insCost, subCost, memoryBytes, opsCount);
    }

    // Keep only two rows of length (n + 1): previous row and current row
    vector<int> prevRow(n + 1, 0);
    vector<int> currRow(n + 1, 0);

    // Initialize row 0 (transforming "" into first j chars of B)
    for (int j = 0; j <= n; j++) {
        prevRow[j] = j * insCost;
    }

    opsCount = n;

    // Compute row i using only prevRow and currRow
    for (int i = 1; i <= m; i++) {
        currRow[0] = i * delCost;
        opsCount++;

        for (int j = 1; j <= n; j++) {
            int diagStep = (a[i - 1] == b[j - 1]) ? 0 : subCost;

            int costDiag = prevRow[j - 1] + diagStep; // MATCH or SUBSTITUTE
            int costDel  = prevRow[j]     + delCost;  // DELETE a[i - 1]
            int costIns  = currRow[j - 1] + insCost;  // INSERT b[j - 1]

            currRow[j] = min(costDiag, min(costDel, costIns));
            opsCount++;
        }

        // Swap vector internals in O(1) so currRow becomes prevRow for the next i
        prevRow.swap(currRow);
    }

    memoryBytes = (long long)(prevRow.capacity() + currRow.capacity()) * (long long)sizeof(int);
    return prevRow[n];
}

// ----------------------------------------------------------------------------
// 5. Independent Edit-Script Replay Verifier
// ----------------------------------------------------------------------------
ReplayResult replayAndCheck(const string& a, const string& b,
                            const vector<EditStep>& steps,
                            int insCost, int delCost, int subCost) {
    validateCosts(insCost, delCost, subCost, (int)a.size(), (int)b.size());

    // Start with a fresh copy of source string A and edit it step by step
    string working = a;
    int cursor = 0;
    int totalCost = 0;

    for (int k = 0; k < (int)steps.size(); k++) {
        EditStep step = steps[k];

        if (step.op == "MATCH") {
            if (cursor >= (int)working.size() || working[cursor] != step.fromChar ||
                step.fromChar != step.toChar || step.cost != 0) {
                return ReplayResult{false, working, totalCost, "Invalid MATCH step or cost."};
            }
            cursor++;
        } else if (step.op == "SUBSTITUTE") {
            if (cursor >= (int)working.size() || working[cursor] != step.fromChar ||
                step.cost != subCost) {
                return ReplayResult{false, working, totalCost, "Invalid SUBSTITUTE step or cost."};
            }
            working[cursor] = step.toChar;
            totalCost += step.cost;
            cursor++;
        } else if (step.op == "DELETE") {
            if (cursor >= (int)working.size() || working[cursor] != step.fromChar ||
                step.cost != delCost) {
                return ReplayResult{false, working, totalCost, "Invalid DELETE step or cost."};
            }
            working.erase(cursor, 1);
            totalCost += step.cost;
            // Cursor stays at the same position because remaining chars shift left
        } else if (step.op == "INSERT") {
            if (cursor > (int)working.size() || step.cost != insCost) {
                return ReplayResult{false, working, totalCost, "Invalid INSERT step position or cost."};
            }
            working.insert(cursor, 1, step.toChar);
            totalCost += step.cost;
            cursor++;
        } else {
            return ReplayResult{false, working, totalCost, "Unknown edit operation."};
        }
    }

    // Confirm we consumed all of working string and produced exact target B
    if (cursor != (int)working.size()) {
        return ReplayResult{false, working, totalCost, "Edit steps stopped before end of string."};
    }
    if (working != b) {
        return ReplayResult{false, working, totalCost, "Final string does not match target B."};
    }

    return ReplayResult{true, working, totalCost, ""};
}
