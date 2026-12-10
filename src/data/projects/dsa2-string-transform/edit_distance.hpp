/*
 * ============================================================================
 * File:        edit_distance.hpp
 * Case Study:  #148 — Minimum-Cost String Transformation with Operation Weights
 * Course:      Data Structures and Algorithms II (Semester III : Sprint II)
 *
 * Student:     Neel Prabir Singh
 * Roll Number: 150096725058
 * Cohort:      Jeff Bezos
 * Program:     B.Tech CSE (2025-2029) · Semester III
 * Institution: ITM Skills University — School of Future Tech
 *
 * Purpose:     Declares the data structures and core algorithmic functions.
 *              Strictly keeps algorithm logic separate from console/file I/O.
 * ============================================================================
 */

#ifndef EDIT_DISTANCE_HPP
#define EDIT_DISTANCE_HPP

#include <string>
#include <vector>

using namespace std;

// Stores one individual edit step in the forward transformation from A to B.
struct EditStep {
    string op;       // "MATCH", "SUBSTITUTE", "DELETE", or "INSERT"
    int posA;        // 0-based index in source string A
    int posB;        // 0-based index in target string B
    char fromChar;   // character in A (or '-' when inserting)
    char toChar;     // character in B (or '-' when deleting)
    int cost;        // weight paid for this single step
};

// Stores the complete output of 2D Dynamic Programming + edit sequence backtracking.
struct EditResult {
    int minCost;             // minimum total cost to transform A into B
    vector<EditStep> steps;  // ordered sequence of edits turning A into B
    long long opsCount;      // number of DP table & backtracking steps executed
    long long memoryBytes;   // estimated heap memory used (DP table + steps vector)
};

// Stores the verification output from replaying a list of edit steps on string A.
struct ReplayResult {
    bool valid;          // true if all preconditions pass and output matches B
    string finalString;  // string produced after applying every step to A
    int totalCost;       // sum of step costs observed during replay
    string reason;       // clear error message if valid == false
};

// Checks that operation costs are non-negative and won't cause integer overflow.
// Throws invalid_argument if any cost is negative or exceeds safe bounds.
void validateCosts(int insCost, int delCost, int subCost, int lenA, int lenB);

// 1. Baseline / Direct Method:
//    Pure naive recursion without memoization (oracle for small strings).
//    Sets `recursiveCalls` to the total number of recursive function calls made.
int naiveEditDistance(const string& a, const string& b,
                      int insCost, int delCost, int subCost,
                      long long& recursiveCalls);

// 2. Primary Algorithm:
//    Bottom-up 2D Weighted DP table + backtracking to reconstruct edit steps.
//    Deterministic tie-breaking priority: MATCH/SUBSTITUTE -> DELETE -> INSERT.
EditResult weightedEditDP(const string& a, const string& b,
                          int insCost, int delCost, int subCost);

// 3. Standard Unit-Cost Levenshtein Distance (ins=1, del=1, sub=1):
//    Calls weightedEditDP(a, b, 1, 1, 1) for side-by-side weight comparison.
EditResult unitCostLevenshtein(const string& a, const string& b);

// 4. Alternative / Space-Optimized Method:
//    Two-row DP computing ONLY the minimum cost in O(min(m, n)) heap space.
//    Swaps string roles AND insCost/delCost when a.size() < b.size().
int spaceOptimizedDP(const string& a, const string& b,
                     int insCost, int delCost, int subCost,
                     long long& memoryBytes, long long& opsCount);

// 5. Independent Edit-Script Verifier:
//    Replays `steps` character by character on a copy of `a` and checks that
//    the resulting string equals `b` and every step cost matches the given weights.
ReplayResult replayAndCheck(const string& a, const string& b,
                            const vector<EditStep>& steps,
                            int insCost, int delCost, int subCost);

#endif // EDIT_DISTANCE_HPP
