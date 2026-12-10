// benchmark.cpp : times the three methods and writes results.csv
// DSA II Case Study #148: minimum-cost string transformation with operation weights
// Compile: g++ -std=c++17 -O2 edit_distance.cpp benchmark.cpp -o benchmark
// Run:     ./benchmark     (under a minute, most of it is naive recursion)
// My results.csv is from an Apple M4 (16 GB), macOS 27.2.1, Apple clang 21.0.0.
#include "edit_distance.h"
#include <algorithm>
#include <chrono>
#include <cstdlib>
#include <fstream>
#include <iostream>

ofstream out;  // results.csv

// one run of one method: 0 = naive, 1 = full DP, 2 = two rows
int runOnce(int method, const string &a, const string &b, int ins, int del, int sub) {
    vector<Edit> edits;
    if (method == 0) return naiveCost(a, b, ins, del, sub);
    if (method == 1) return fullDP(a, b, ins, del, sub, edits);
    return twoRowDP(a, b, ins, del, sub);
}

// times one method on one input (7 samples) and writes one row of the file
void bench(const string &suite, int method, const string &a, const string &b,
           int ins = 2, int del = 3, int sub = 4) {
    vector<Edit> edits;
    int expected = fullDP(a, b, ins, del, sub, edits);  // answer key, checked by replay
    bool ok = replayOk(a, b, edits, ins, del, sub, expected);
    int reps = 1;
    vector<double> times;  // microseconds for one call
    while (times.size() < 7) {
        opCount = 0;
        auto start = chrono::steady_clock::now();
        for (int r = 0; r < reps; r++)
            if (runOnce(method, a, b, ins, del, sub) != expected) ok = false;
        auto stop = chrono::steady_clock::now();
        double us = chrono::duration<double, micro>(stop - start).count();
        if (us < 5000 && times.empty()) reps *= 2;  // too short to time well, use more calls
        else times.push_back(us / reps);
    }
    sort(times.begin(), times.end());

    // bytes for the table or the two rows only, not the strings or the edit list
    long long m = a.size(), n = b.size(), bytes = 0;
    if (method == 1) bytes = (m + 1) * (n + 1) * sizeof(int) + (m + 1) * sizeof(vector<int>);
    if (method == 2) bytes = 2 * (min(m, n) + 1) * sizeof(int);

    string names[3] = {"naive", "full_dp", "two_row"};
    out << suite << "," << m << "," << n << "," << ins << "," << del << "," << sub << ","
        << names[method] << "," << times[3];  // times[3] is the median of the 7
    for (int k = 0; k < 7; k++) out << "," << times[k];  // all 7 samples, fastest first
    out << "," << opCount / reps << "," << bytes << "," << expected << ","
        << (ok ? "PASS" : "FAIL") << endl;
}

// n letters taken from 13 letters starting at first, so 'A' and 'N' texts share nothing
string makeText(int n, char first) {
    string s = "";
    for (int i = 0; i < n; i++) s += char(first + i % 13);
    return s;
}

// n random capital letters and digits, like a messy product code
string randomText(int n) {
    string letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", s = "";
    for (int i = 0; i < n; i++) s += letters[rand() % letters.size()];
    return s;
}

// runs every group of inputs
int main() {
    out.open("results.csv");
    out << "suite,m,n,ins,del,sub,method,median_us,s1_us,s2_us,s3_us,s4_us,s5_us,s6_us,s7_us,"
        << "ops,memory_bytes,cost,correct" << endl;
    cout << "compiler: " << __VERSION__ << endl;

    // nothing in common: the worst case for naive, which stops at n = 13
    for (int n : {1, 2, 3, 4, 6, 8, 10, 12, 13})
        for (int method = 0; method < 3; method++)
            bench("disjoint", method, makeText(n, 'A'), makeText(n, 'N'));
    for (int n = 16; n <= 8192; n *= 2)
        for (int method = 1; method < 3; method++)
            bench("disjoint", method, makeText(n, 'A'), makeText(n, 'N'));

    // random strings (the average case), then the long ones again with unit costs
    srand(148);  // fixed seed, so every run gets the same strings
    for (int n : {4, 8, 12, 256, 1024, 4096}) {
        string a = randomText(n), b = randomText(n);
        for (int method = (n <= 12 ? 0 : 1); method < 3; method++) {
            bench("random", method, a, b);
            if (n > 12) bench("random_unit", method, a, b, 1, 1, 1);
        }
    }

    // identical strings, and strings with one wrong letter in the middle
    for (int method = 0; method < 3; method++) {
        for (int n : {16, 2048}) bench("identical", method, makeText(n, 'A'), makeText(n, 'A'));
        for (int n : {8, 12, 16}) {
            string a = makeText(n, 'A'), typo = a;
            typo[n / 2] = '#';
            bench("one_typo", method, a, typo);
        }
    }

    // one long and one short string, with very uneven costs
    for (int method = 1; method < 3; method++) {
        bench("skewed", method, makeText(4000, 'A'), makeText(16, 'N'), 1, 4, 10);
        bench("skewed", method, makeText(16, 'A'), makeText(4000, 'N'), 1, 4, 10);
    }
    cout << "wrote results.csv" << endl;
    return 0;
}
