pub const BITS_STDCXX_SHIM: &str = r#"#pragma once
#include <algorithm>
#include <array>
#include <bitset>
#include <cassert>
#include <cctype>
#include <cfloat>
#include <chrono>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <queue>
#include <random>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
"#;

pub const LAB_TRACE_HPP: &str = r##"#pragma once
#include <bits/stdc++.h>

#ifndef LAB_TRACE_NONCE
#define LAB_TRACE_NONCE "dev"
#endif

#ifndef LAB_MAX_TRACE_EVENTS
#define LAB_MAX_TRACE_EVENTS 400
#endif

namespace _lab {

inline int& _event_counter() {
    static int c = 0;
    return c;
}

inline bool _can_emit() {
    if (_event_counter() >= LAB_MAX_TRACE_EVENTS) return false;
    _event_counter()++;
    return true;
}

inline std::string _esc(const std::string& s) {
    std::string out;
    out.reserve(s.size() + 4);
    for (unsigned char c : s) {
        switch (c) {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\b': out += "\\b"; break;
            case '\f': out += "\\f"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default:
                if (c < 0x20) {
                    char buf[8];
                    std::snprintf(buf, sizeof(buf), "\\u%04x", c);
                    out += buf;
                } else {
                    out += static_cast<char>(c);
                }
        }
    }
    return out;
}

inline std::string _json_str(const std::string& s) {
    return "\"" + _esc(s) + "\"";
}

template <typename T>
inline std::string _to_json(const T& v);

inline std::string _to_json(bool v) { return v ? "true" : "false"; }
inline std::string _to_json(int v) { return std::to_string(v); }
inline std::string _to_json(long v) { return std::to_string(v); }
inline std::string _to_json(long long v) { return std::to_string(v); }
inline std::string _to_json(unsigned int v) { return std::to_string(v); }
inline std::string _to_json(unsigned long v) { return std::to_string(v); }
inline std::string _to_json(unsigned long long v) { return std::to_string(v); }
inline std::string _to_json(char c) { return _json_str(std::string(1, c)); }
inline std::string _to_json(const std::string& s) { return _json_str(s); }
inline std::string _to_json(const char* s) { return s ? _json_str(std::string(s)) : "null"; }

inline std::string _to_json(double v) {
    if (std::isnan(v) || std::isinf(v)) return "null";
    std::ostringstream oss;
    oss << std::setprecision(10) << v;
    return oss.str();
}

inline std::string _to_json(float v) { return _to_json(static_cast<double>(v)); }

template <typename A, typename B>
inline std::string _to_json(const std::pair<A, B>& p) {
    return "[" + _to_json(p.first) + "," + _to_json(p.second) + "]";
}

template <typename T>
inline std::string _to_json(const std::vector<T>& vec) {
    std::string out = "[";
    for (size_t i = 0; i < vec.size(); ++i) {
        if (i) out += ",";
        out += _to_json(vec[i]);
    }
    out += "]";
    return out;
}

template <typename T>
inline std::string _to_json(const T& v) {
    std::ostringstream oss;
    oss << v;
    return _json_str(oss.str());
}

inline std::string _hl_json(const std::vector<int>& hl) {
    return _to_json(hl);
}

inline void _emit(const std::string& json_body) {
    if (!_can_emit()) return;
    std::cerr << "@@LAB_TRACE_" << LAB_TRACE_NONCE << "@@" << json_body << "\n";
}

template <typename T, typename = void>
struct _has_val : std::false_type {};
template <typename T>
struct _has_val<T, std::void_t<decltype(std::declval<T>().val)>> : std::true_type {};

template <typename T>
inline int _node_val(const T* p) {
    if constexpr (_has_val<T>::value) return p->val;
    else return p->data;
}

template <typename T>
inline std::string _vec_labels(const std::vector<T>& arr) {
    std::string out = "[";
    for (size_t i = 0; i < arr.size(); ++i) {
        if (i) out += ",";
        if constexpr (std::is_same_v<T, char>) {
            out += _json_str(std::string(1, arr[i]));
        } else if constexpr (std::is_same_v<T, std::string>) {
            out += _json_str(arr[i]);
        } else {
            out += _to_json(arr[i]);
        }
    }
    out += "]";
    return out;
}

} // namespace _lab

inline void SIM_STEP(const std::string& note, int line = __builtin_LINE()) {
    _lab::_emit("{\"kind\":\"step\",\"line\":" + std::to_string(line) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_VAR(const std::string& name, const T& val, int line = __builtin_LINE()) {
    _lab::_emit("{\"kind\":\"vars\",\"line\":" + std::to_string(line) +
                ",\"vars\":{" + _lab::_json_str(name) + ":" + _lab::_to_json(val) +
                "},\"note\":" + _lab::_json_str(name + " updated") + "}");
}

template <typename T>
inline void SIM_ARRAY(
    const std::string& name,
    const std::vector<T>& arr,
    const std::vector<int>& hl = {},
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    _lab::_emit("{\"kind\":\"array\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(arr) +
                ",\"hl\":" + _lab::_hl_json(hl) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_PTRS(
    const std::string& name,
    const std::vector<T>& arr,
    const std::vector<std::pair<std::string, int>>& ptrs,
    const std::vector<int>& hl = {},
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::string pjson = "{";
    for (size_t i = 0; i < ptrs.size(); ++i) {
        if (i) pjson += ",";
        pjson += _lab::_json_str(ptrs[i].first) + ":" + std::to_string(ptrs[i].second);
    }
    pjson += "}";
    _lab::_emit("{\"kind\":\"ptrs\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(arr) +
                ",\"ptrs\":" + pjson +
                ",\"hl\":" + _lab::_hl_json(hl) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename M>
inline void SIM_MAP(
    const std::string& name,
    const M& mp,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::string mjson = "[";
    bool first = true;
    size_t count = 0;
    for (const auto& kv : mp) {
        if (count++ >= 32) break;
        if (!first) mjson += ",";
        first = false;
        std::ostringstream ks;
        ks << kv.first;
        mjson += "[" + _lab::_json_str(ks.str()) + "," + _lab::_to_json(kv.second) + "]";
    }
    mjson += "]";
    _lab::_emit("{\"kind\":\"map\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"entries\":" + mjson +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_STACK(
    const std::string& name,
    std::stack<T> st,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::vector<T> items;
    while (!st.empty()) {
        items.push_back(st.top());
        st.pop();
    }
    std::reverse(items.begin(), items.end());
    _lab::_emit("{\"kind\":\"stack\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(items) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_STACK(
    const std::string& name,
    const std::vector<T>& items,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    _lab::_emit("{\"kind\":\"stack\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(items) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_QUEUE(
    const std::string& name,
    std::queue<T> q,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::vector<T> items;
    while (!q.empty()) {
        items.push_back(q.front());
        q.pop();
    }
    _lab::_emit("{\"kind\":\"queue\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(items) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename T>
inline void SIM_QUEUE(
    const std::string& name,
    const std::vector<T>& items,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    _lab::_emit("{\"kind\":\"queue\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"items\":" + _lab::_vec_labels(items) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename NodePtr>
inline void SIM_LIST(
    const std::string& name,
    NodePtr head,
    int hl_idx = -1,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::unordered_map<const void*, int> seen;
    std::vector<int> vals;
    int cycle_to = -1;
    auto cur = head;
    while (cur != nullptr && vals.size() < 48) {
        auto it = seen.find(static_cast<const void*>(cur));
        if (it != seen.end()) {
            cycle_to = it->second;
            break;
        }
        seen[static_cast<const void*>(cur)] = static_cast<int>(vals.size());
        vals.push_back(_lab::_node_val(cur));
        cur = cur->next;
    }
    _lab::_emit("{\"kind\":\"list\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"nodes\":" + _lab::_to_json(vals) +
                ",\"hl\":" + (hl_idx >= 0 ? ("[" + std::to_string(hl_idx) + "]") : "[]") +
                ",\"cycleTo\":" + std::to_string(cycle_to) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

template <typename NodePtr>
inline void SIM_TREE(
    const std::string& name,
    NodePtr root,
    int hl_val = INT_MIN,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::string arr = "[";
    if (root != nullptr) {
        std::queue<NodePtr> q;
        q.push(root);
        std::vector<std::string> tokens;
        while (!q.empty() && tokens.size() < 31) {
            NodePtr cur = q.front();
            q.pop();
            if (!cur) {
                tokens.push_back("null");
            } else {
                tokens.push_back(std::to_string(_lab::_node_val(cur)));
                q.push(cur->left);
                q.push(cur->right);
            }
        }
        while (!tokens.empty() && tokens.back() == "null") tokens.pop_back();
        for (size_t i = 0; i < tokens.size(); ++i) {
            if (i) arr += ",";
            arr += tokens[i];
        }
    }
    arr += "]";
    _lab::_emit("{\"kind\":\"tree\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"nodes\":" + arr +
                ",\"hlVal\":" + (hl_val == INT_MIN ? "null" : std::to_string(hl_val)) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

inline void SIM_GRAPH(
    const std::string& name,
    const std::vector<std::vector<int>>& adj,
    const std::vector<int>& visited,
    int active = -1,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    _lab::_emit("{\"kind\":\"graph\",\"name\":" + _lab::_json_str(name) +
                ",\"line\":" + std::to_string(line) +
                ",\"adj\":" + _lab::_to_json(adj) +
                ",\"visited\":" + _lab::_to_json(visited) +
                ",\"active\":" + std::to_string(active) +
                ",\"note\":" + _lab::_json_str(note) + "}");
}

inline void SIM_GRAPH(
    const std::string& name,
    const std::vector<std::vector<std::pair<int, int>>>& adj,
    const std::vector<int>& visited,
    int active = -1,
    const std::string& note = "",
    int line = __builtin_LINE()
) {
    std::vector<std::vector<int>> plain(adj.size());
    for (size_t i = 0; i < adj.size(); ++i) {
        for (const auto& e : adj[i]) plain[i].push_back(e.first);
    }
    SIM_GRAPH(name, plain, visited, active, note, line);
}

#define _LAB_TRACE_1(ln, n1, v1) \
    _lab::_emit("{\"kind\":\"vars\",\"line\":" + std::to_string(ln) + \
                ",\"vars\":{" + _lab::_json_str(n1) + ":" + _lab::_to_json(v1) + "}}")
#define _LAB_TRACE_2(ln, n1, v1, n2, v2) \
    _lab::_emit("{\"kind\":\"vars\",\"line\":" + std::to_string(ln) + \
                ",\"vars\":{" + _lab::_json_str(n1) + ":" + _lab::_to_json(v1) + "," + \
                               _lab::_json_str(n2) + ":" + _lab::_to_json(v2) + "}}")
#define _LAB_TRACE_3(ln, n1, v1, n2, v2, n3, v3) \
    _lab::_emit("{\"kind\":\"vars\",\"line\":" + std::to_string(ln) + \
                ",\"vars\":{" + _lab::_json_str(n1) + ":" + _lab::_to_json(v1) + "," + \
                               _lab::_json_str(n2) + ":" + _lab::_to_json(v2) + "," + \
                               _lab::_json_str(n3) + ":" + _lab::_to_json(v3) + "}}")
#define _LAB_TRACE_4(ln, n1, v1, n2, v2, n3, v3, n4, v4) \
    _lab::_emit("{\"kind\":\"vars\",\"line\":" + std::to_string(ln) + \
                ",\"vars\":{" + _lab::_json_str(n1) + ":" + _lab::_to_json(v1) + "," + \
                               _lab::_json_str(n2) + ":" + _lab::_to_json(v2) + "," + \
                               _lab::_json_str(n3) + ":" + _lab::_to_json(v3) + "," + \
                               _lab::_json_str(n4) + ":" + _lab::_to_json(v4) + "}}")

#define _LAB_GET_5TH(_1, _2, _3, _4, NAME, ...) NAME
#define _LAB_T1(a) _LAB_TRACE_1(__LINE__, #a, (a))
#define _LAB_T2(a, b) _LAB_TRACE_2(__LINE__, #a, (a), #b, (b))
#define _LAB_T3(a, b, c) _LAB_TRACE_3(__LINE__, #a, (a), #b, (b), #c, (c))
#define _LAB_T4(a, b, c, d) _LAB_TRACE_4(__LINE__, #a, (a), #b, (b), #c, (c), #d, (d))
#define TRACE(...) _LAB_GET_5TH(__VA_ARGS__, _LAB_T4, _LAB_T3, _LAB_T2, _LAB_T1)(__VA_ARGS__)
"##;
