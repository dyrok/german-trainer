// main.cpp : small demo that compares unit costs (Levenshtein) with your own costs
// DSA II Case Study #148: minimum-cost string transformation with operation weights
// Compile: g++ -std=c++17 -O2 edit_distance.cpp main.cpp -o main
// Run:     ./main cat cut 1 1 5     (A, B, insert cost, delete cost, substitute cost)
#include "edit_distance.h"
#include <iostream>

// prints the edit list, one step per line
void printEdits(const vector<Edit> &edits) {
    for (int k = 0; k < (int)edits.size(); k++) {
        Edit e = edits[k];
        // quotes, so that a space in a label can still be seen
        if (e.type == 'M') cout << "  match      '" << e.from << "'" << endl;
        if (e.type == 'S') cout << "  substitute '" << e.from << "' -> '" << e.to << "'" << endl;
        if (e.type == 'D') cout << "  delete     '" << e.from << "'" << endl;
        if (e.type == 'I') cout << "  insert     '" << e.to << "'" << endl;
    }
}

// reads the five arguments, runs the methods and prints the answers
int main(int argc, char *argv[]) {
    if (argc != 6) {
        cout << "Usage: ./main A B insertCost deleteCost substituteCost" << endl;
        return 1;
    }
    string a = argv[1], b = argv[2];
    int ins, del, sub;
    if (!readCost(argv[3], ins) || !readCost(argv[4], del) || !readCost(argv[5], sub)
        || !validInput(a, b, ins, del, sub)) {
        cout << "Error: costs must be whole numbers from 0 to 100000, "
             << "strings at most 10000 letters" << endl;
        return 1;
    }
    vector<Edit> unit, weighted;
    int unitCost = fullDP(a, b, 1, 1, 1, unit);  // every cost 1 = Levenshtein
    int cost = fullDP(a, b, ins, del, sub, weighted);

    cout << "Unit costs (1,1,1): cost " << unitCost << endl;
    printEdits(unit);
    cout << "Your costs (" << ins << "," << del << "," << sub << "): cost " << cost << endl;
    printEdits(weighted);
    cout << "Unit-cost path priced with your costs: " << priceOf(unit, ins, del, sub) << endl;
    cout << "Two-row DP score: " << twoRowDP(a, b, ins, del, sub) << endl;
    bool ok = replayOk(a, b, weighted, ins, del, sub, cost);
    cout << "Replay check: " << (ok ? "PASS" : "FAIL") << endl;
    return 0;
}
