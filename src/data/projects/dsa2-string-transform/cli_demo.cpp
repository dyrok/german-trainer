/*
 * ============================================================================
 * File:        cli_demo.cpp
 * Case Study:  #148 — Minimum-Cost String Transformation with Operation Weights
 * Course:      Data Structures and Algorithms II (Semester III : Sprint II)
 *
 * Student:     Neel Prabir Singh
 * Roll Number: 150096725058
 * Cohort:      Jeff Bezos
 * Program:     B.Tech CSE (2025-2029) · Semester III
 * Institution: ITM Skills University — School of Future Tech
 *
 * Purpose:     Small command-line demo comparing Unit-Cost Levenshtein (1,1,1)
 *              against Weighted 2D DP, 1D Space-Optimized DP, and Replay Check.
 * ============================================================================
 */

#include "edit_distance.hpp"

#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <string>

using namespace std;

// Helper to print the step-by-step edit script in a clean readable table
void printEditSteps(const string& title, const EditResult& res) {
    cout << title << " -> minCost=" << res.minCost
         << ", steps=" << res.steps.size()
         << ", memory=" << res.memoryBytes << " B\n";

    for (int k = 0; k < (int)res.steps.size(); k++) {
        EditStep step = res.steps[k];
        cout << "  " << right << setw(2) << (k + 1) << ". "
             << left << setw(11) << step.op;

        if (step.op == "MATCH" || step.op == "SUBSTITUTE") {
            cout << "'" << step.fromChar << "' -> '" << step.toChar << "'";
        } else if (step.op == "DELETE") {
            cout << "'" << step.fromChar << "' (drop)";
        } else {
            cout << "'" << step.toChar << "' (add)";
        }

        cout << "  [cost=" << step.cost << "]\n";
    }
}

int main(int argc, char* argv[]) {
    if (argc != 6) {
        cerr << "Usage: " << argv[0]
             << " <source> <target> <insCost> <delCost> <subCost>\n";
        cerr << "Example: " << argv[0] << " cat cut 1 1 5\n";
        return EXIT_FAILURE;
    }

    try {
        string source = argv[1];
        string target = argv[2];
        int insCost = stoi(argv[3]);
        int delCost = stoi(argv[4]);
        int subCost = stoi(argv[5]);

        EditResult unitRes = unitCostLevenshtein(source, target);
        EditResult weightedRes = weightedEditDP(source, target, insCost, delCost, subCost);

        long long optMem = 0;
        long long optOps = 0;
        int optCost = spaceOptimizedDP(source, target, insCost, delCost, subCost, optMem, optOps);

        ReplayResult replay = replayAndCheck(source, target, weightedRes.steps,
                                             insCost, delCost, subCost);

        cout << "Source: \"" << source << "\"  ->  Target: \"" << target << "\"\n";
        cout << "Weights: insCost=" << insCost
             << ", delCost=" << delCost
             << ", subCost=" << subCost << "\n\n";

        printEditSteps("Unit-Cost Levenshtein (1,1,1)", unitRes);
        cout << "\n";
        printEditSteps("Weighted 2D DP", weightedRes);

        cout << "\nScore-Only 1D DP: minCost=" << optCost
             << ", memory=" << optMem << " B\n";
        cout << "Replay Verification: " << (replay.valid ? "PASS" : "FAIL")
             << " (\"" << replay.finalString << "\", cost=" << replay.totalCost << ")\n";
    } catch (const exception& ex) {
        cerr << "Input Error: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
