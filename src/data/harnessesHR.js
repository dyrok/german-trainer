/**
 * Hands-on C++17 harnesses, starter templates, and visible+hidden test suites
 * for HackerRank #1 – #50 (hr-1 .. hr-50).
 */

function freq100(arr) {
  const f = Array(100).fill(0);
  for (const x of arr) f[x]++;
  return f;
}

export const HARNESSES_HR = {
  "hr-1": {
    starterCode: `int solveMeFirst(int a, int b) {\n    // Return a + b\n    return 0;\n}`,
    harness: { mode: "function", fnName: "solveMeFirst", params: [{ name: "a", type: "int" }, { name: "b", type: "int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "2 + 3", args: [2, 3], expected: 5, hidden: false },
      { id: "t2", label: "100 + 1000", args: [100, 1000], expected: 1100, hidden: false },
      { id: "t3", label: "Negatives", args: [-5, 12], expected: 7, hidden: true },
    ],
  },
  "hr-2": {
    starterCode: `int simpleArraySum(vector<int> ar) {\n    // Sum all integers in ar\n    return 0;\n}`,
    harness: { mode: "function", fnName: "simpleArraySum", params: [{ name: "ar", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample", args: [[1, 2, 3, 4, 10, 11]], expected: 31, hidden: false },
      { id: "t2", label: "Small", args: [[1, 2, 3, 4]], expected: 10, hidden: false },
      { id: "t3", label: "Empty", args: [[]], expected: 0, hidden: true },
    ],
  },
  "hr-3": {
    starterCode: `vector<int> compareTriplets(vector<int> a, vector<int> b) {\n    // Compare a[i] vs b[i] for i = 0..2 and return {alice, bob}\n    return {0, 0};\n}`,
    harness: { mode: "function", fnName: "compareTriplets", params: [{ name: "a", type: "vec_int" }, { name: "b", type: "vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample 1", args: [[5, 6, 7], [3, 6, 10]], expected: [1, 1], hidden: false },
      { id: "t2", label: "Sample 2", args: [[17, 28, 30], [99, 16, 8]], expected: [2, 1], hidden: false },
      { id: "t3", label: "All tie", args: [[5, 5, 5], [5, 5, 5]], expected: [0, 0], hidden: true },
    ],
  },
  "hr-4": {
    starterCode: `long aVeryBigSum(vector<long> ar) {\n    // Accumulate 64-bit integers safely\n    return 0;\n}`,
    harness: { mode: "function", fnName: "aVeryBigSum", params: [{ name: "ar", type: "vec_long" }], returnType: "long_32", compare: "exact" },
    tests: [
      { id: "t1", label: "5 large ints", args: [[1000000001, 1000000002, 1000000003, 1000000004, 1000000005]], expected: 5000000015, hidden: false },
      { id: "t2", label: "Pair", args: [[2000000000, 2000000000]], expected: 4000000000, hidden: true },
    ],
  },
  "hr-5": {
    starterCode: `int diagonalDifference(vector<vector<int>> arr) {\n    // Return absolute difference between primary and secondary diagonals\n    return 0;\n}`,
    harness: { mode: "function", fnName: "diagonalDifference", params: [{ name: "arr", type: "vec_vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "3x3 matrix", args: [[[11, 2, 4], [4, 5, 6], [10, 8, -12]]], expected: 15, hidden: false },
      { id: "t2", label: "2x2 matrix", args: [[[1, 2], [3, 4]]], expected: 0, hidden: true },
    ],
  },
  "hr-6": {
    starterCode: `void plusMinus(vector<int> arr) {\n    // Print positive, negative, and zero ratios with 6 decimals on separate lines\n}`,
    harness: { mode: "function", fnName: "plusMinus", params: [{ name: "arr", type: "vec_int" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample", args: [[-4, 3, -9, 0, 4, 1]], expected: "0.500000\n0.333333\n0.166667", hidden: false },
      { id: "t2", label: "5 items", args: [[1, 1, 0, -1, -1]], expected: "0.400000\n0.400000\n0.200000", hidden: true },
    ],
  },
  "hr-7": {
    starterCode: `void miniMaxSum(vector<int> arr) {\n    // Print "<minSum> <maxSum>" using 64-bit long long\n}`,
    harness: { mode: "function", fnName: "miniMaxSum", params: [{ name: "arr", type: "vec_int" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "[1..5]", args: [[1, 2, 3, 4, 5]], expected: "10 14", hidden: false },
      { id: "t2", label: "Large 32-bit", args: [[256741038, 623958417, 467905213, 714532089, 938071625]], expected: "2063136757 2744467344", hidden: true },
    ],
  },
  "hr-8": {
    starterCode: `int birthdayCakeCandles(vector<int> candles) {\n    // Count occurrences of the tallest candle height\n    return 0;\n}`,
    harness: { mode: "function", fnName: "birthdayCakeCandles", params: [{ name: "candles", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "[3,2,1,3]", args: [[3, 2, 1, 3]], expected: 2, hidden: false },
      { id: "t2", label: "[4,4,1,3]", args: [[4, 4, 1, 3]], expected: 2, hidden: false },
      { id: "t3", label: "All equal", args: [[9, 9, 9]], expected: 3, hidden: true },
    ],
  },
  "hr-9": {
    starterCode: `vector<int> reverseArray(vector<int> a) {\n    // Return reversed array\n    return a;\n}`,
    harness: { mode: "function", fnName: "reverseArray", params: [{ name: "a", type: "vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "[1,4,3,2]", args: [[1, 4, 3, 2]], expected: [2, 3, 4, 1], hidden: false },
      { id: "t2", label: "[5]", args: [[5]], expected: [5], hidden: true },
    ],
  },
  "hr-10": {
    starterCode: `int main() {\n    // Read n then n integers from cin, print reversed space-separated\n    return 0;\n}`,
    harness: { mode: "stdin_stdout", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample", stdin: "4\n1 4 3 2\n", expected: "2 3 4 1", hidden: false },
      { id: "t2", label: "5 elements", stdin: "5\n10 20 30 40 50\n", expected: "50 40 30 20 10", hidden: true },
    ],
  },
  "hr-11": {
    starterCode: `int hourglassSum(vector<vector<int>> a) {\n    // Find maximum 7-cell hourglass sum inside 6x6 grid\n    return 0;\n}`,
    harness: { mode: "function", fnName: "hourglassSum", params: [{ name: "a", type: "vec_vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      {
        id: "t1",
        label: "Sample 6x6",
        args: [[[1, 1, 1, 0, 0, 0], [0, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0], [0, 0, 2, 4, 4, 0], [0, 0, 0, 2, 0, 0], [0, 0, 1, 2, 4, 0]]],
        expected: 19,
        hidden: false,
      },
      {
        id: "t2",
        label: "All negative",
        args: [[[-9, -9, -9, 1, 1, 1], [0, -9, 0, 4, 3, 2], [-9, -9, -9, 1, 2, 3], [0, 0, 8, 6, 6, 0], [0, 0, 0, -2, 0, 0], [0, 0, 1, 2, 4, 0]]],
        expected: 28,
        hidden: true,
      },
    ],
  },
  "hr-12": {
    starterCode: `vector<int> rotateLeft(int d, vector<int> arr) {\n    // Rotate arr left by d positions using O(1) extra space\n    return arr;\n}`,
    harness: { mode: "function", fnName: "rotateLeft", params: [{ name: "d", type: "int" }, { name: "arr", type: "vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "d=4", args: [4, [1, 2, 3, 4, 5]], expected: [5, 1, 2, 3, 4], hidden: false },
      { id: "t2", label: "d=2", args: [2, [1, 2, 3, 4, 5]], expected: [3, 4, 5, 1, 2], hidden: true },
    ],
  },
  "hr-13": {
    starterCode: `vector<int> dynamicArray(int n, vector<vector<int>> queries) {\n    // Process type 1 & 2 XOR-indexed dynamic sequence queries\n    return {};\n}`,
    harness: { mode: "function", fnName: "dynamicArray", params: [{ name: "n", type: "int" }, { name: "queries", type: "vec_vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      {
        id: "t1",
        label: "Sample",
        args: [2, [[1, 0, 5], [1, 1, 7], [1, 0, 3], [2, 1, 0], [2, 1, 1]]],
        expected: [7, 3],
        hidden: false,
      },
    ],
  },
  "hr-14": {
    starterCode: `vector<int> matchingStrings(vector<string> stringList, vector<string> queries) {\n    // Count occurrences of each query string in stringList\n    return {};\n}`,
    harness: { mode: "function", fnName: "matchingStrings", params: [{ name: "stringList", type: "vec_string" }, { name: "queries", type: "vec_string" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample", args: [["aba", "baba", "aba", "xzxb"], ["aba", "xzxb", "ab"]], expected: [2, 1, 0], hidden: false },
      { id: "t2", label: "Sample 2", args: [["def", "de", "fgh"], ["de", "lmn", "fgh"]], expected: [1, 0, 1], hidden: true },
    ],
  },
  "hr-15": {
    starterCode: `int introTutorial(int V, vector<int> arr) {\n    // Return 0-based index of V in arr\n    return -1;\n}`,
    harness: { mode: "function", fnName: "introTutorial", params: [{ name: "V", type: "int" }, { name: "arr", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "V=4", args: [4, [1, 4, 5, 7, 9, 12]], expected: 1, hidden: false },
      { id: "t2", label: "V=9", args: [9, [1, 4, 5, 7, 9, 12]], expected: 4, hidden: true },
    ],
  },
  "hr-16": {
    starterCode: `string superReducedString(string s) {\n    // Repeatedly drop adjacent matching pairs; return "Empty String" if empty\n    return "";\n}`,
    harness: { mode: "function", fnName: "superReducedString", params: [{ name: "s", type: "string" }], returnType: "string", compare: "exact" },
    tests: [
      { id: "t1", label: "aaabccddd", args: ["aaabccddd"], expected: "abd", hidden: false },
      { id: "t2", label: "baab", args: ["baab"], expected: "Empty String", hidden: false },
      { id: "t3", label: "aa", args: ["aa"], expected: "Empty String", hidden: true },
    ],
  },
  "hr-17": {
    starterCode: `int camelcase(string s) {\n    // Count words in camelCase string s\n    return 0;\n}`,
    harness: { mode: "function", fnName: "camelcase", params: [{ name: "s", type: "string" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "saveChangesInTheEditor", args: ["saveChangesInTheEditor"], expected: 5, hidden: false },
      { id: "t2", label: "oneWord", args: ["one"], expected: 1, hidden: true },
    ],
  },
  "hr-18": {
    starterCode: `int marsExploration(string s) {\n    // Count characters altered from repeating "SOS" signal\n    return 0;\n}`,
    harness: { mode: "function", fnName: "marsExploration", params: [{ name: "s", type: "string" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "SOSSPSSQSSOR", args: ["SOSSPSSQSSOR"], expected: 3, hidden: false },
      { id: "t2", label: "SOSSOT", args: ["SOSSOT"], expected: 1, hidden: false },
      { id: "t3", label: "SOSSOSSOS", args: ["SOSSOSSOS"], expected: 0, hidden: true },
    ],
  },
  "hr-19": {
    starterCode: `int makingAnagrams(string s1, string s2) {\n    // Minimum character deletions to make s1 and s2 anagrams\n    return 0;\n}`,
    harness: { mode: "function", fnName: "makingAnagrams", params: [{ name: "s1", type: "string" }, { name: "s2", type: "string" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "cde / abc", args: ["cde", "abc"], expected: 4, hidden: false },
      { id: "t2", label: "absdjk / djfk", args: ["abc", "amnop"], expected: 6, hidden: true },
    ],
  },
  "hr-20": {
    starterCode: `string twoStrings(string s1, string s2) {\n    // Return "YES" if s1 and s2 share at least one character, else "NO"\n    return "NO";\n}`,
    harness: { mode: "function", fnName: "twoStrings", params: [{ name: "s1", type: "string" }, { name: "s2", type: "string" }], returnType: "string", compare: "exact" },
    tests: [
      { id: "t1", label: "hello / world", args: ["hello", "world"], expected: "YES", hidden: false },
      { id: "t2", label: "hi / world", args: ["hi", "world"], expected: "NO", hidden: false },
    ],
  },
  "hr-21": {
    starterCode: `int gemstones(vector<string> arr) {\n    // Count letters present in EVERY rock string\n    return 0;\n}`,
    harness: { mode: "function", fnName: "gemstones", params: [{ name: "arr", type: "vec_string" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "3 rocks", args: [["abcdde", "baccd", "eeabg"]], expected: 2, hidden: false },
      { id: "t2", label: "Disjoint", args: [["abc", "def"]], expected: 0, hidden: true },
    ],
  },
  "hr-22": {
    starterCode: `string funnyString(string s) {\n    // Return "Funny" if adjacent ASCII differences match forward and reverse\n    return "Funny";\n}`,
    harness: { mode: "function", fnName: "funnyString", params: [{ name: "s", type: "string" }], returnType: "string", compare: "exact" },
    tests: [
      { id: "t1", label: "acxz", args: ["acxz"], expected: "Funny", hidden: false },
      { id: "t2", label: "bcxz", args: ["bcxz"], expected: "Not Funny", hidden: false },
    ],
  },
  "hr-23": {
    starterCode: `string pangrams(string s) {\n    // Return "pangram" if all 26 letters a-z appear (case-insensitive), else "not pangram"\n    return "not pangram";\n}`,
    harness: { mode: "function", fnName: "pangrams", params: [{ name: "s", type: "string" }], returnType: "string", compare: "exact" },
    tests: [
      { id: "t1", label: "Pangram", args: ["We promptly judged antique ivory buckles for the next prize"], expected: "pangram", hidden: false },
      { id: "t2", label: "Missing x", args: ["We promptly judged antique ivory buckles for the prize"], expected: "not pangram", hidden: false },
    ],
  },
  "hr-24": {
    starterCode: `int anagram(string s) {\n    // Min changes in first half to match second half, or -1 if odd length\n    return -1;\n}`,
    harness: { mode: "function", fnName: "anagram", params: [{ name: "s", type: "string" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "aaabbb", args: ["aaabbb"], expected: 3, hidden: false },
      { id: "t2", label: "abc", args: ["abc"], expected: -1, hidden: false },
      { id: "t3", label: "xaxbbbxx", args: ["xaxbbbxx"], expected: 1, hidden: true },
    ],
  },
  "hr-25": {
    starterCode: `void checkMagazine(vector<string> magazine, vector<string> note) {\n    // Print "Yes" or "No" on cout (exact case)\n}`,
    harness: { mode: "function", fnName: "checkMagazine", params: [{ name: "magazine", type: "vec_string" }, { name: "note", type: "vec_string" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Valid note", args: [["give", "me", "one", "grand", "today", "night"], ["give", "one", "grand", "today"]], expected: "Yes", hidden: false },
      { id: "t2", label: "Repeated word", args: [["two", "times", "three", "is", "not", "four"], ["two", "times", "two", "is", "four"]], expected: "No", hidden: false },
    ],
  },
  "hr-26": {
    starterCode: `void insertionSort1(int n, vector<int> arr) {\n    // Shift unsorted rightmost element leftward, printing array after each shift\n}`,
    harness: { mode: "function", fnName: "insertionSort1", params: [{ name: "n", type: "int" }, { name: "arr", type: "vec_int" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      {
        id: "t1",
        label: "[2,4,6,8,3]",
        args: [5, [2, 4, 6, 8, 3]],
        expected: "2 4 6 8 8\n2 4 6 6 8\n2 4 4 6 8\n2 3 4 6 8",
        hidden: false,
      },
    ],
  },
  "hr-27": {
    starterCode: `void insertionSort2(int n, vector<int> arr) {\n    // Print array after placing each arr[i] (i = 1..n-1)\n}`,
    harness: { mode: "function", fnName: "insertionSort2", params: [{ name: "n", type: "int" }, { name: "arr", type: "vec_int" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      {
        id: "t1",
        label: "[1,4,3,5,6,2]",
        args: [6, [1, 4, 3, 5, 6, 2]],
        expected: "1 4 3 5 6 2\n1 3 4 5 6 2\n1 3 4 5 6 2\n1 3 4 5 6 2\n1 2 3 4 5 6",
        hidden: false,
      },
    ],
  },
  "hr-28": {
    starterCode: `vector<int> countingSort(vector<int> arr) {\n    // Return 100-element frequency vector (values 0..99)\n    return vector<int>(100, 0);\n}`,
    harness: { mode: "function", fnName: "countingSort", params: [{ name: "arr", type: "vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample", args: [[1, 1, 3, 2, 1]], expected: freq100([1, 1, 3, 2, 1]), hidden: false },
      { id: "t2", label: "Zero & 99", args: [[0, 99, 0, 5]], expected: freq100([0, 99, 0, 5]), hidden: true },
    ],
  },
  "hr-29": {
    starterCode: `vector<int> countingSort(vector<int> arr) {\n    // Return sorted array using counting sort (values 0..99)\n    return {};\n}`,
    harness: { mode: "function", fnName: "countingSort", params: [{ name: "arr", type: "vec_int" }], returnType: "vec_int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample", args: [[19, 10, 12, 10, 24, 25, 22]], expected: [10, 10, 12, 19, 22, 24, 25], hidden: false },
      { id: "t2", label: "Single", args: [[3]], expected: [3], hidden: true },
    ],
  },
  "hr-30": {
    starterCode: `int runningTime(vector<int> arr) {\n    // Count total shifts made by Insertion Sort\n    return 0;\n}`,
    harness: { mode: "function", fnName: "runningTime", params: [{ name: "arr", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "[2,1,3,1,2]", args: [[2, 1, 3, 1, 2]], expected: 4, hidden: false },
      { id: "t2", label: "Already sorted", args: [[1, 2, 3, 4]], expected: 0, hidden: true },
    ],
  },
  "hr-31": {
    starterCode: `int findMedian(vector<int> arr) {\n    // Find median element of odd-length array\n    return 0;\n}`,
    harness: { mode: "function", fnName: "findMedian", params: [{ name: "arr", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "Sample", args: [[0, 1, 2, 4, 6, 5, 3]], expected: 3, hidden: false },
      { id: "t2", label: "Unsorted", args: [[5, 3, 1, 2, 4]], expected: 3, hidden: true },
    ],
  },
  "hr-32": {
    starterCode: `int introTutorial(int V, vector<int> arr) {\n    // Binary search sorted array arr for V\n    return -1;\n}`,
    harness: { mode: "function", fnName: "introTutorial", params: [{ name: "V", type: "int" }, { name: "arr", type: "vec_int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "V=4", args: [4, [1, 4, 5, 7, 9, 12]], expected: 1, hidden: false },
      { id: "t2", label: "V=12", args: [12, [1, 4, 5, 7, 9, 12]], expected: 5, hidden: true },
    ],
  },
  "hr-33": {
    starterCode: `vector<string> bigSorting(vector<string> unsorted) {\n    // Sort arbitrary-length numeric strings in ascending order\n    return unsorted;\n}`,
    harness: { mode: "function", fnName: "bigSorting", params: [{ name: "unsorted", type: "vec_string" }], returnType: "vec_string", compare: "exact" },
    tests: [
      {
        id: "t1",
        label: "Sample",
        args: [["31415926535897932384626433832795", "1", "3", "10", "3", "5"]],
        expected: ["1", "3", "3", "5", "10", "31415926535897932384626433832795"],
        hidden: false,
      },
    ],
  },
  "hr-34": {
    starterCode: `void printLinkedList(SinglyLinkedListNode* head) {\n    // Print each node->data on a new line\n}`,
    harness: { mode: "function", fnName: "printLinkedList", structKind: "singly_ll", params: [{ name: "head", type: "singly_ll" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "[16,13]", args: [[16, 13]], expected: "16\n13", hidden: false },
      { id: "t2", label: "[1,2,3]", args: [[1, 2, 3]], expected: "1\n2\n3", hidden: true },
    ],
  },
  "hr-35": {
    starterCode: `SinglyLinkedListNode* insertNodeAtHead(SinglyLinkedListNode* llist, int data) {\n    // Insert new node before llist and return new head\n    return llist;\n}`,
    harness: { mode: "function", fnName: "insertNodeAtHead", structKind: "singly_ll", params: [{ name: "llist", type: "singly_ll" }, { name: "data", type: "int" }], returnType: "singly_ll", compare: "exact" },
    tests: [
      { id: "t1", label: "Empty + 383", args: [[], 383], expected: [383], hidden: false },
      { id: "t2", label: "[383] + 484", args: [[383], 484], expected: [484, 383], hidden: false },
    ],
  },
  "hr-36": {
    starterCode: `SinglyLinkedListNode* insertNodeAtTail(SinglyLinkedListNode* head, int data) {\n    // Append new node at end and return head\n    return head;\n}`,
    harness: { mode: "function", fnName: "insertNodeAtTail", structKind: "singly_ll", params: [{ name: "head", type: "singly_ll" }, { name: "data", type: "int" }], returnType: "singly_ll", compare: "exact" },
    tests: [
      { id: "t1", label: "Append 302", args: [[141], 302], expected: [141, 302], hidden: false },
      { id: "t2", label: "Empty", args: [[], 141], expected: [141], hidden: true },
    ],
  },
  "hr-37": {
    starterCode: `SinglyLinkedListNode* insertNodeAtPosition(SinglyLinkedListNode* llist, int data, int position) {\n    // Insert new node at 0-based position\n    return llist;\n}`,
    harness: { mode: "function", fnName: "insertNodeAtPosition", structKind: "singly_ll", params: [{ name: "llist", type: "singly_ll" }, { name: "data", type: "int" }, { name: "position", type: "int" }], returnType: "singly_ll", compare: "exact" },
    tests: [
      { id: "t1", label: "pos=2", args: [[16, 13, 7], 1, 2], expected: [16, 13, 1, 7], hidden: false },
      { id: "t2", label: "pos=0", args: [[16, 13], 9, 0], expected: [9, 16, 13], hidden: true },
    ],
  },
  "hr-38": {
    starterCode: `SinglyLinkedListNode* deleteNode(SinglyLinkedListNode* llist, int position) {\n    // Delete node at 0-based position and return head\n    return llist;\n}`,
    harness: { mode: "function", fnName: "deleteNode", structKind: "singly_ll", params: [{ name: "llist", type: "singly_ll" }, { name: "position", type: "int" }], returnType: "singly_ll", compare: "exact" },
    tests: [
      { id: "t1", label: "pos=3", args: [[20, 6, 2, 19, 7, 4, 15, 9], 3], expected: [20, 6, 2, 7, 4, 15, 9], hidden: false },
      { id: "t2", label: "pos=0", args: [[11, 9, 2], 0], expected: [9, 2], hidden: true },
    ],
  },
  "hr-39": {
    starterCode: `bool compare_lists(SinglyLinkedListNode* h1, SinglyLinkedListNode* h2) {\n    // Return true iff h1 and h2 have identical length and data\n    return false;\n}`,
    harness: { mode: "function", fnName: "compare_lists", structKind: "singly_ll", params: [{ name: "h1", type: "singly_ll" }, { name: "h2", type: "singly_ll" }], returnType: "bool", compare: "exact" },
    tests: [
      { id: "t1", label: "Equal", args: [[1, 2, 3], [1, 2, 3]], expected: true, hidden: false },
      { id: "t2", label: "Diff len", args: [[1, 2], [1]], expected: false, hidden: false },
    ],
  },
  "hr-40": {
    starterCode: `SinglyLinkedListNode* reverse(SinglyLinkedListNode* head) {\n    // Reverse singly linked list and return new head\n    return head;\n}`,
    harness: { mode: "function", fnName: "reverse", structKind: "singly_ll", params: [{ name: "head", type: "singly_ll" }], returnType: "singly_ll", compare: "exact" },
    tests: [
      { id: "t1", label: "[1,2,3,4,5]", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], hidden: false },
      { id: "t2", label: "Empty", args: [[]], expected: [], hidden: true },
    ],
  },
  "hr-41": {
    starterCode: `string isBalanced(string s) {\n    // Return "YES" if brackets are balanced, else "NO"\n    return "NO";\n}`,
    harness: { mode: "function", fnName: "isBalanced", params: [{ name: "s", type: "string" }], returnType: "string", compare: "exact" },
    tests: [
      { id: "t1", label: "{[()]}", args: ["{[()]}"], expected: "YES", hidden: false },
      { id: "t2", label: "{[(])}", args: ["{[(])}"], expected: "NO", hidden: false },
      { id: "t3", label: "{{[[(())]]}}", args: ["{{[[(())]]}}"], expected: "YES", hidden: true },
    ],
  },
  "hr-42": {
    starterCode: `vector<int> getMax(vector<string> operations) {\n    // "1 x" push, "2" pop, "3" push max to answer vector\n    return {};\n}`,
    harness: { mode: "function", fnName: "getMax", params: [{ name: "operations", type: "vec_string" }], returnType: "vec_int", compare: "exact" },
    tests: [
      {
        id: "t1",
        label: "Sample",
        args: [["1 97", "2", "1 20", "2", "1 26", "1 20", "2", "3", "1 91", "3"]],
        expected: [26, 91],
        hidden: false,
      },
    ],
  },
  "hr-43": {
    starterCode: `int main() {\n    // Read q queries: "1 x" enqueue, "2" dequeue, "3" print front\n    return 0;\n}`,
    solutionCode: `int main() {\n    int q; cin >> q;\n    stack<int> inSt, outSt;\n    auto shift = [&]() { if (outSt.empty()) while (!inSt.empty()) { outSt.push(inSt.top()); inSt.pop(); } };\n    while (q--) {\n        int t; cin >> t;\n        if (t == 1) { int x; cin >> x; inSt.push(x); }\n        else if (t == 2) { shift(); outSt.pop(); }\n        else { shift(); cout << outSt.top() << "\\n"; }\n    }\n    return 0;\n}`,
    harness: { mode: "stdin_stdout", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample", stdin: "10\n1 42\n2\n1 14\n3\n1 28\n3\n1 60\n1 78\n2\n2\n", expected: "14\n14", hidden: false },
    ],
  },
  "hr-44": {
    starterCode: `void preOrder(Node *root) {\n    // Print space-separated root->data in preorder\n}`,
    harness: { mode: "function", fnName: "preOrder", structKind: "hr_tree_node", params: [{ name: "root", type: "hr_tree_node" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample BST", args: [[1, null, 2, null, 5, 3, 6, null, 4]], expected: "1 2 5 3 4 6", hidden: false },
    ],
  },
  "hr-45": {
    starterCode: `void inOrder(Node *root) {\n    // Print space-separated root->data in inorder\n}`,
    harness: { mode: "function", fnName: "inOrder", structKind: "hr_tree_node", params: [{ name: "root", type: "hr_tree_node" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample BST", args: [[1, null, 2, null, 5, 3, 6, null, 4]], expected: "1 2 3 4 5 6", hidden: false },
    ],
  },
  "hr-46": {
    starterCode: `void postOrder(Node *root) {\n    // Print space-separated root->data in postorder\n}`,
    harness: { mode: "function", fnName: "postOrder", structKind: "hr_tree_node", params: [{ name: "root", type: "hr_tree_node" }], returnType: "void", compare: "stdout_trim" },
    tests: [
      { id: "t1", label: "Sample BST", args: [[1, null, 2, null, 5, 3, 6, null, 4]], expected: "4 3 6 5 2 1", hidden: false },
    ],
  },
  "hr-47": {
    starterCode: `int height(Node* root) {\n    // Edge height of tree (empty = -1, single node = 0)\n    return -1;\n}`,
    harness: { mode: "function", fnName: "height", structKind: "hr_tree_node", params: [{ name: "root", type: "hr_tree_node" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "Height 3", args: [[3, 2, 5, 1, null, 4, 6, null, null, null, null, null, 7]], expected: 3, hidden: false },
      { id: "t2", label: "Single node", args: [[15]], expected: 0, hidden: true },
    ],
  },
  "hr-48": {
    starterCode: `Node* insert(Node* root, int data) {\n    // Insert data into BST and return root\n    return root;\n}`,
    harness: { mode: "function", fnName: "insert", structKind: "hr_tree_node", params: [{ name: "root", type: "hr_tree_node" }, { name: "data", type: "int" }], returnType: "hr_tree_node", compare: "exact" },
    tests: [
      { id: "t1", label: "Insert 6", args: [[4, 2, 7, 1, 3], 6], expected: [4, 2, 7, 1, 3, 6], hidden: false },
      { id: "t2", label: "Empty", args: [[], 5], expected: [5], hidden: true },
    ],
  },
  "hr-49": {
    starterCode: `int superDigit(string n, int k) {\n    // Recursive single-digit sum of n repeated k times\n    return 0;\n}`,
    harness: { mode: "function", fnName: "superDigit", params: [{ name: "n", type: "string" }, { name: "k", type: "int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "148, k=3", args: ["148", 3], expected: 3, hidden: false },
      { id: "t2", label: "9875, k=4", args: ["9875", 4], expected: 8, hidden: false },
      { id: "t3", label: "123, k=3", args: ["123", 3], expected: 9, hidden: true },
    ],
  },
  "hr-50": {
    starterCode: `int powerSum(int X, int N) {\n    // Count ways to write X as sum of unique N-th powers\n    return 0;\n}`,
    harness: { mode: "function", fnName: "powerSum", params: [{ name: "X", type: "int" }, { name: "N", type: "int" }], returnType: "int", compare: "exact" },
    tests: [
      { id: "t1", label: "10, 2", args: [10, 2], expected: 1, hidden: false },
      { id: "t2", label: "100, 2", args: [100, 2], expected: 3, hidden: false },
      { id: "t3", label: "100, 3", args: [100, 3], expected: 1, hidden: true },
    ],
  },
};
