// edit_distance.cpp : the algorithms only, nothing is printed from this file
// DSA II Case Study #148: minimum-cost string transformation with operation weights
// Compile it together with one of the other .cpp files, for example:
//   g++ -std=c++17 -O2 edit_distance.cpp main.cpp -o main
#include "edit_distance.h"
#include <algorithm>
#include <cctype>

long long opCount = 0;

// true if both strings are short enough and every cost is from 0 to MAX_COST
bool validInput(const string &a, const string &b, int ins, int del, int sub) {
    if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;
    if (ins < 0 || del < 0 || sub < 0) return false;
    return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;
}

// turns text like "5" or "-2" into a number, false for things like "abc" or "1.5"
bool readCost(const string &text, int &value) {
    if (text.empty() || text.size() > 7) return false;  // 7 letters can never overflow an int
    int start = (text.size() > 1 && text[0] == '-') ? 1 : 0;
    for (int i = start; i < (int)text.size(); i++)
        if (!isdigit(text[i])) return false;
    value = stoi(text);
    return true;
}

// cost of turning the first i letters of a into the first j letters of b.
// Plain recursion: it never stores an answer, so the same (i, j) is solved again and again
int solve(const string &a, const string &b, int i, int j, int ins, int del, int sub) {
    opCount++;
    if (i == 0) return j * ins;  // a is used up, insert what is left of b
    if (j == 0) return i * del;  // b is used up, delete what is left of a
    if (a[i - 1] == b[j - 1])    // same letter: keeping it is free and never worse
        return solve(a, b, i - 1, j - 1, ins, del, sub);
    int change = solve(a, b, i - 1, j - 1, ins, del, sub) + sub;
    int drop = solve(a, b, i - 1, j, ins, del, sub) + del;
    int add = solve(a, b, i, j - 1, ins, del, sub) + ins;
    return min(change, min(drop, add));
}

// baseline: only usable on small strings, used as the answer key for the DP
int naiveCost(const string &a, const string &b, int ins, int del, int sub) {
    if (!validInput(a, b, ins, del, sub)) return -1;
    return solve(a, b, a.size(), b.size(), ins, del, sub);
}

// main method: fill the whole table, then walk back from the last cell to get the edits
int fullDP(const string &a, const string &b, int ins, int del, int sub, vector<Edit> &edits) {
    edits.clear();
    if (!validInput(a, b, ins, del, sub)) return -1;
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));  // dp[i][j] = best cost for prefixes
    for (int i = 1; i <= m; i++) dp[i][0] = i * del;
    for (int j = 1; j <= n; j++) dp[0][j] = j * ins;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);
            // the left cell was only just filled, comparing it last ran faster on my Mac
            dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);
        }
        opCount += n;
    }
    // walk back. On a tie: keep or substitute first, then insert, then delete.
    // The list is built backwards, so after reversing, a delete comes before its insert.
    int i = m, j = n;
    while (i > 0 || j > 0) {
        char type = 'D';
        if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) type = 'M';  // same letter: always keep it
        else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + sub) type = 'S';
        else if (j > 0 && dp[i][j] == dp[i][j - 1] + ins) type = 'I';
        edits.push_back({type, type == 'I' ? '-' : a[i - 1], type == 'D' ? '-' : b[j - 1]});
        if (type != 'I') i--;  // every step except insert used a letter of a
        if (type != 'D') j--;  // every step except delete produced a letter of b
    }
    reverse(edits.begin(), edits.end());
    return dp[m][n];
}

// score only: keep two rows of the table, so there is no edit list
int twoRowDP(const string &a, const string &b, int ins, int del, int sub) {
    if (!validInput(a, b, ins, del, sub)) return -1;
    // keep the shorter string along the row. Turning b into a is the reverse job,
    // so the insert and delete costs must change places as well.
    if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);
    int m = a.size(), n = b.size();
    vector<int> prev(n + 1, 0), cur(n + 1, 0);
    for (int j = 0; j <= n; j++) prev[j] = j * ins;
    for (int i = 1; i <= m; i++) {
        cur[0] = i * del;
        for (int j = 1; j <= n; j++) {
            int diag = prev[j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);
            cur[j] = min(min(diag, prev[j] + del), cur[j - 1] + ins);
        }
        opCount += n;
        swap(prev, cur);  // this row becomes the old row, nothing is copied
    }
    return prev[n];
}

// what an edit list costs under the given weights (a match is free)
int priceOf(const vector<Edit> &edits, int ins, int del, int sub) {
    int total = 0;
    for (int k = 0; k < (int)edits.size(); k++) {
        if (edits[k].type == 'I') total += ins;
        if (edits[k].type == 'D') total += del;
        if (edits[k].type == 'S') total += sub;
    }
    return total;
}

// separate checker: apply the edits to a, and see that we get b at the claimed cost
bool replayOk(const string &a, const string &b, const vector<Edit> &edits,
              int ins, int del, int sub, int cost) {
    string result = "";
    int pos = 0;  // next unused letter of a
    for (int k = 0; k < (int)edits.size(); k++) {
        Edit e = edits[k];
        if (e.type != 'M' && e.type != 'S' && e.type != 'D' && e.type != 'I') return false;
        if (e.type != 'I') {  // match, substitute and delete each use one letter of a
            if (pos >= (int)a.size() || a[pos] != e.from) return false;
            pos++;
        }
        if (e.type == 'M' && e.from != e.to) return false;
        if (e.type != 'D') result += e.to;
    }
    return pos == (int)a.size() && result == b && priceOf(edits, ins, del, sub) == cost;
}

// short form of an edit list, for example "MDIM"
string pathOf(const vector<Edit> &edits) {
    string path = "";
    for (int k = 0; k < (int)edits.size(); k++) path += edits[k].type;
    return path;
}
