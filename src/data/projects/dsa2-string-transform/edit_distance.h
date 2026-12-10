// edit_distance.h : types and functions for weighted edit distance
// DSA II Case Study #148: minimum-cost string transformation with operation weights
// Not compiled on its own: main.cpp, tests.cpp and benchmark.cpp include it.
#ifndef EDIT_DISTANCE_H
#define EDIT_DISTANCE_H
#include <string>
#include <vector>
using namespace std;

const int MAX_COST = 100000;  // biggest cost allowed for one operation
const int MAX_LEN = 10000;    // longest string allowed, so a total cost still fits in an int

// one step of the edit list
struct Edit {
    char type;  // 'M' match, 'S' substitute, 'D' delete, 'I' insert
    char from;  // letter used from A ('-' for an insert)
    char to;    // letter written to the output ('-' for a delete)
};

extern long long opCount;  // naive: number of calls. DP: number of cells filled

// check the input
bool validInput(const string &a, const string &b, int ins, int del, int sub);
bool readCost(const string &text, int &value);
// the three methods, each returns -1 if the input is not valid
int naiveCost(const string &a, const string &b, int ins, int del, int sub);
int fullDP(const string &a, const string &b, int ins, int del, int sub, vector<Edit> &edits);
int twoRowDP(const string &a, const string &b, int ins, int del, int sub);
// work with an edit list
int priceOf(const vector<Edit> &edits, int ins, int del, int sub);
bool replayOk(const string &a, const string &b, const vector<Edit> &edits,
              int ins, int del, int sub, int cost);
string pathOf(const vector<Edit> &edits);

#endif
