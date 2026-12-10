// tests.cpp : normal, boundary, invariant, adversarial and invalid input tests
// DSA II Case Study #148: minimum-cost string transformation with operation weights
// Compile: g++ -std=c++17 -O2 edit_distance.cpp tests.cpp -o tests     Run: ./tests
#include "edit_distance.h"
#include <iostream>

int passed = 0, failed = 0;

// prints one PASS or FAIL line and keeps the count
void check(bool ok, const string &name) {
    cout << (ok ? "[PASS] " : "[FAIL] ") << name << endl;
    if (ok) passed++;
    else failed++;
}

// one pair: DP, two rows, replay and (for short strings) naive must all give the expected cost
void testPair(const string &a, const string &b, int ins, int del, int sub,
              int expected, const string &path) {
    vector<Edit> edits;
    int cost = fullDP(a, b, ins, del, sub, edits);
    bool ok = cost == expected && twoRowDP(a, b, ins, del, sub) == expected
              && replayOk(a, b, edits, ins, del, sub, cost);
    if (a.size() <= 10 && b.size() <= 10) ok = ok && naiveCost(a, b, ins, del, sub) == expected;
    if (path != "") ok = ok && pathOf(edits) == path;  // "" means any path is fine
    check(ok, "\"" + a + "\" -> \"" + b + "\" (" + to_string(ins) + "," + to_string(del) + ","
          + to_string(sub) + ") cost " + to_string(cost) + " " + pathOf(edits));
}

// checks the invariants on every pair of strings over {a, b} with up to 4 letters
void testAllSmallPairs() {
    vector<string> words = {""};
    for (int k = 0; k < (int)words.size(); k++)  // the list grows while we walk over it
        if (words[k].size() < 4) {
            words.push_back(words[k] + "a");
            words.push_back(words[k] + "b");
        }
    int costs[4][3] = {{1, 1, 1}, {1, 1, 5}, {2, 5, 3}, {0, 3, 1}};
    bool sameAsNaive = true, replays = true, swapRule = true;
    int cases = 0;
    for (int c = 0; c < 4; c++) {
        int ins = costs[c][0], del = costs[c][1], sub = costs[c][2];
        for (string a : words) {
            for (string b : words) {
                vector<Edit> edits;
                int cost = fullDP(a, b, ins, del, sub, edits);
                if (cost != naiveCost(a, b, ins, del, sub)) sameAsNaive = false;
                if (cost != twoRowDP(a, b, ins, del, sub)) sameAsNaive = false;
                if (!replayOk(a, b, edits, ins, del, sub, cost)) replays = false;
                if (cost != fullDP(b, a, del, ins, sub, edits)) swapRule = false;
                cases++;
            }
        }
    }
    string n = " on " + to_string(cases) + " small cases";
    check(sameAsNaive, "full DP = two-row DP = naive recursion" + n);
    check(replays, "replaying the edit list gives B at the DP cost" + n);
    check(swapRule, "cost(A->B) = cost(B->A) with insert and delete swapped" + n);
}

// runs all the groups of tests and prints the total
int main() {
    vector<Edit> e;
    cout << "--- normal ---" << endl;
    testPair("cofee", "coffee", 1, 1, 1, 1, "");
    testPair("SKU_0123", "SKU-0123", 1, 1, 1, 1, "MMMSMMMM");
    testPair("apple-pro", "apple pro", 1, 1, 5, 2, "MMMMMDIMMM");
    testPair("kitten", "sitting", 1, 1, 1, 3, "");
    testPair("kitten", "sitting", 2, 2, 3, 8, "");
    testPair("cat", "cut", 1, 1, 1, 1, "MSM");
    testPair("cat", "cut", 1, 1, 5, 2, "MDIM");

    cout << "--- boundary ---" << endl;
    testPair("", "", 2, 3, 4, 0, "");
    testPair("", "abc", 2, 5, 4, 6, "III");
    testPair("abc", "", 2, 5, 4, 15, "DDD");
    testPair("TAG-99A", "TAG-99A", 3, 4, 7, 0, "MMMMMMM");
    testPair("x", "x", 5, 5, 5, 0, "M");
    testPair("a", "b", 2, 1, 5, 3, "DI");
    testPair("a", "b", 1, 1, 2, 2, "S");          // tie: substitute and delete+insert cost 2
    testPair("AB", "ABCD", 1, 4, 10, 2, "MMII");  // insert is cheap
    testPair("ABCD", "AB", 1, 4, 10, 8, "MMDD");  // delete is dear
    testPair("ac", "abcd", 0, 3, 5, 0, "MIMI");   // free inserts

    cout << "--- invariants ---" << endl;
    bool same = true;
    for (string s : {"", "x", "SKU-42", "apple pro"}) {
        if (fullDP(s, s, 7, 8, 9, e) != 0 || pathOf(e) != string(s.size(), 'M')) same = false;
    }
    check(same, "A -> A costs 0 and uses only matches");
    testAllSmallPairs();

    cout << "--- adversarial ---" << endl;
    // bad for the DP: long strings with nothing in common, the whole table is needed
    string big1(3000, 'a'), big2(3000, 'z');
    int cost = fullDP(big1, big2, 2, 3, 4, e);
    check(cost == 12000 && twoRowDP(big1, big2, 2, 3, 4) == 12000
          && replayOk(big1, big2, e, 2, 3, 4, cost), "3000 x 3000, no common letter, cost 12000");
    // good for naive: identical strings, it just walks down the diagonal
    string q(2000, 'q');
    opCount = 0;
    bool zero = naiveCost(q, q, 1, 1, 1) == 0;
    long long calls = opCount;
    opCount = 0;
    zero = zero && fullDP(q, q, 1, 1, 1, e) == 0;
    check(zero && calls == 2001 && opCount == 4000000,
          "identical 2000 letters: naive 2001 calls, DP 4000000 cells");

    cout << "--- invalid ---" << endl;
    check(fullDP("a", "b", -1, 1, 1, e) == -1 && naiveCost("a", "b", 1, -2, 1) == -1
          && twoRowDP("a", "b", 1, 1, -3) == -1, "negative costs are rejected by all three");
    check(fullDP("a", "b", 100001, 1, 1, e) == -1, "cost above 100000 is rejected");
    check(fullDP(string(10001, 'a'), "b", 1, 1, 1, e) == -1, "string over 10000 is rejected");
    int v;
    check(!readCost("abc", v) && !readCost("1.5", v) && !readCost("", v) && !readCost("-", v),
          "cost text abc, 1.5, empty or - is rejected");
    fullDP("cat", "cut", 1, 1, 1, e);
    check(!replayOk("cat", "cut", e, 1, 1, 1, 0), "replay rejects a wrong cost");
    e[1].to = 'x';
    check(!replayOk("cat", "cut", e, 1, 1, 1, 1), "replay rejects a changed edit");
    e.pop_back();
    check(!replayOk("cat", "cut", e, 1, 1, 1, 1), "replay rejects a list that stops early");

    cout << passed << " passed, " << failed << " failed" << endl;
    return failed > 0;
}
