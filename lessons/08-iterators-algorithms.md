# Iterators and algorithms

:::idea
An iterator is a bookmark that points at one element inside a container, and the `<algorithm>` library uses pairs of them to sort, search, count and reverse for you. Knowing `std::sort` with a custom rule turns the "rank these by count" exam question into ten lines.
:::

:::analogy
An iterator is your finger running down a list. `begin()` puts your finger on the first line. `end()` is the blank space just after the last line: you know you are finished when your finger gets there, but there is nothing to read. The algorithms are helpers you hand a start finger and an end finger: "sort everything between these two".
:::

## Step 1: begin, end and *it

Every container has `begin()`, which gives an iterator to the **first** element, and `end()`, which gives an iterator **one past the last** element. You move an iterator forward with `++it` and read the element it points at with `*it` (exactly like dereferencing a pointer).

```cpp run
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values{11, 55, 44};

    auto it = values.begin();         // points at 11
    std::cout << *it << '\n';
    ++it;                             // now points at 55
    std::cout << *it << '\n';

    for (auto walker = values.begin(); walker != values.end();
         ++walker) {
        std::cout << *walker << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
11
55
11 55 44
```

- The loop stops when `walker` reaches `end()`. You never read `*values.end()`: there is no element there.
- `auto` is the right tool here: the real type is `std::vector<int>::iterator`, which is long to write. This is the "type is obvious but hard to write" case the lecture mentions.
- A range-for loop is really this iterator loop written for you.

## Step 2: going backwards with rbegin and rend

`rbegin()` gives a reverse iterator at the **last** element, and `rend()` is **one before the first**. `++` on a reverse iterator moves towards the front.

```cpp run
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values{11, 55, 44, 33};

    std::cout << "first: " << *values.begin() << '\n';
    std::cout << "rbegin: " << *values.rbegin() << '\n';

    for (auto it = values.rbegin(); it != values.rend(); ++it) {
        std::cout << *it << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
first: 11
rbegin: 33
33 44 55 11
```

| Call | Points at |
|---|---|
| `begin()` | the first element |
| `end()` | one past the last element (nothing there) |
| `rbegin()` | the last element |
| `rend()` | one before the first element (nothing there) |

There are also `cbegin()`, `cend()`, `crbegin()` and `crend()`: the same positions, but the iterator will not let you change the elements. Calling `begin()` on a `const` container gives you a const iterator automatically.

## Step 3: *it versus it->member

`*it` gives the whole element. When the element is a class, struct or pair, `it->member` reaches one member inside it, the same way `p->member` works for a pointer. `it->first` is shorthand for `(*it).first`.

```cpp run
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> ages{{"Ana", 20}, {"Ben", 31}};

    for (auto it = ages.begin(); it != ages.end(); ++it) {
        std::cout << it->first << " is " << it->second << '\n';
    }

    auto found = ages.find("Ben");
    if (found != ages.end()) {
        std::cout << "found " << (*found).first << '\n';
    }
    return 0;
}
```
```output
Ana is 20
Ben is 31
found Ben
```

A map's iterator points at a `std::pair`: `->first` is the key and `->second` is the value. `find` returns `end()` when the key is missing, so always compare with `end()` before using the result.

## Step 4: the everyday algorithms

`#include <algorithm>` gives you ready-made functions that work on any range `[first, last)`: from the first iterator up to, but not including, the last one. Pass `v.begin(), v.end()` for the whole container.

```cpp run
#include <algorithm>
#include <iostream>
#include <vector>

void print(const std::vector<int>& v) {
    for (int value : v) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> v{5, 3, 8, 3, 1};

    std::sort(v.begin(), v.end());           // smallest first
    print(v);

    std::reverse(v.begin(), v.end());        // flip the order
    print(v);

    int threes = std::count(v.begin(), v.end(), 3);
    std::cout << "count of 3: " << threes << '\n';

    auto biggest = std::max_element(v.begin(), v.end());
    std::cout << "max: " << *biggest << '\n';

    auto found = std::find(v.begin(), v.end(), 8);
    if (found != v.end()) {
        std::cout << "8 is at index "
                  << std::distance(v.begin(), found) << '\n';
    }
    if (std::find(v.begin(), v.end(), 42) == v.end()) {
        std::cout << "42 not found\n";
    }
    return 0;
}
```
```output
1 3 3 5 8
8 5 3 3 1
count of 3: 2
max: 8
8 is at index 0
42 not found
```

| Algorithm | What it does | Gives back |
|---|---|---|
| `std::sort(b, e)` | sorts ascending, in place | nothing |
| `std::reverse(b, e)` | reverses in place | nothing |
| `std::find(b, e, x)` | first element equal to `x` | iterator, or `e` if not found |
| `std::count(b, e, x)` | how many equal `x` | a number |
| `std::max_element(b, e)` | the biggest element | iterator (use `*` to read it) |
| `std::min_element(b, e)` | the smallest element | iterator |
| `std::accumulate(b, e, start)` | adds everything to `start` | the total (`<numeric>`) |

These work on part of a container too: `std::sort(v.begin(), v.begin() + 3)` sorts only the first three. They also work on a `std::string`, which is a container of `char`.

### std::accumulate lives in <numeric>

```cpp run
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> counts{4, 6, 10};
    std::vector<double> lengths{0.5, 1.25, 2.0};

    int total = std::accumulate(counts.begin(), counts.end(), 0);
    double metres = std::accumulate(lengths.begin(), lengths.end(),
                                    0.0);
    double wrong = std::accumulate(lengths.begin(), lengths.end(), 0);

    std::cout << total << ' ' << metres << ' ' << wrong << '\n';
    return 0;
}
```
```output
20 3.75 3
```

The third argument is the starting total **and decides the type of the sum**. Starting from `0` (an `int`) adds the doubles into an `int`, chopping decimals at each step: `wrong` is 3. Start from `0.0` for doubles.

## Step 5: std::sort with your own rule (a lambda comparator)

`std::sort` normally sorts smallest first using `<`. To sort another way, pass a third argument: a **comparator**, a function that takes two elements `a` and `b` and returns `true` if **`a` should come before `b`**.

The quickest way to write a comparator is a **lambda**, a small unnamed function written in place: `[](parameters) { body }`. In this course, this is the one place to use a lambda.

```cpp run
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> scores{40, 95, 70, 95, 10};
    std::sort(scores.begin(), scores.end(),
              [](int a, int b) {
                  return a > b;     // bigger first
              });
    for (int score : scores) {
        std::cout << score << ' ';
    }
    std::cout << '\n';

    std::vector<std::string> words{"lidar", "imu", "gps", "camera"};
    std::sort(words.begin(), words.end(),
              [](const std::string& a, const std::string& b) {
                  return a.size() < b.size();   // shorter first
              });
    for (const std::string& word : words) {
        std::cout << word << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
95 95 70 40 10
imu gps lidar camera
```

Rules for comparators:

- Return `true` only when `a` must go **strictly before** `b`. Use `>` or `<`, never `>=` or `<=` (that can crash `std::sort`).
- Notice `imu` and `gps` (both length 3) kept no particular order. If ties matter, the comparator must break them, which is the next step.

## Step 6: sort by count descending, then name ascending

This is the exact pattern of final Sample 1 Q5 (and of "most frequent, smallest on a tie" in Sample 2 Q4):

1. Count with a `std::map<std::string, int>`.
2. Copy the map into a `std::vector<std::pair<std::string, int>>`, because you cannot re-sort a map (it is always sorted by key).
3. `std::sort` with a comparator: different counts, bigger count first; same count, alphabetical name first.

```cpp run
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> seen{"imu", "lidar", "gps", "lidar",
                                  "imu", "camera", "gps"};

    // 1. Count
    std::map<std::string, int> counts{};
    for (const std::string& name : seen) {
        counts[name] = counts[name] + 1;
    }

    // 2. Copy into a vector of pairs
    std::vector<std::pair<std::string, int>> ranking{};
    for (const auto& [name, count] : counts) {
        ranking.push_back({name, count});
    }

    // 3. Count descending, then name ascending
    std::sort(ranking.begin(), ranking.end(),
              [](const std::pair<std::string, int>& a,
                 const std::pair<std::string, int>& b) {
                  if (a.second != b.second) {
                      return a.second > b.second;
                  }
                  return a.first < b.first;
              });

    for (const auto& [name, count] : ranking) {
        std::cout << name << ' ' << count << '\n';
    }
    return 0;
}
```
```output
gps 2
imu 2
lidar 2
camera 1
```

The comparator reads like the spec: "if the counts differ, the bigger count goes first; otherwise the smaller name goes first". To return only the top `k`, loop `i` from `0` while `i < k` **and** `i < ranking.size()`, so a `k` larger than the list is safe.

## From the lectures

:::lecture Lecture 5.1: const iterators forwards and reverse iterators backwards
```cpp run
#include <iostream>
#include <vector>

// Use iterator to print the entire vector
void print(const std::vector<int>& v) {
    for (auto iter{v.cbegin()}; iter != v.cend(); ++iter) {
        std::cout << *iter << " ";   // dereference
    }
    std::cout << '\n';
}

void printReverse(const std::vector<int>& v) {
    for (auto iter{v.crbegin()}; iter != v.crend(); ++iter) {
        std::cout << *iter << " ";   // dereference
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> v{11, 55, 44, 33, 88};
    print(v);
    printReverse(v);
    return 0;
}
```
```output
11 55 44 33 88
88 33 44 55 11
```
The slide spells the types out as `std::vector<int>::const_iterator` and `std::vector<int>::const_reverse_iterator`; `auto` means the same thing.
:::

:::lecture Lecture 5.1: sort, reverse half, remove-erase, find
```cpp run
#include <algorithm>
#include <iostream>
#include <vector>

void print(const std::vector<int>& v) {
    for (int value : v) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> v{11, 55, 44, 33, 88, 99, 11, 22, 66, 77};
    std::sort(v.begin(), v.end());                 // whole range
    print(v);
    std::reverse(v.begin(), v.begin() + v.size() / 2);  // first half
    print(v);

    // remove shifts the keepers forward and returns the new end
    auto end = std::remove(v.begin(), v.end(), 11);
    v.erase(end, v.end());                         // drop the tail
    print(v);

    int num{88};
    auto found{std::find(v.begin(), v.end(), num)};
    if (found != v.end()) {
        std::cout << "Found " << num << " at the "
                  << std::distance(v.begin(), found) + 1
                  << "th element.\n";
    }
    return 0;
}
```
```output
11 11 22 33 44 55 66 77 88 99
44 33 22 11 11 55 66 77 88 99
44 33 22 55 66 77 88 99
Found 88 at the 7th element.
```
`std::remove` cannot change a vector's size (algorithms never do); it only shuffles. The `erase` call actually shrinks the vector.
:::

## How it shows up in the exam

:::exam Iterator facts are MCQs; sorting is coding
- **Week 10 Kahoot and midterm theory sample:** to access the element an iterator points to, use **`*iter`**. Use `iter->member` only to reach a member inside that element.
- **Week 10 Kahoot:** `rbegin()` points to the **last** element. **2026 midterm:** `rend()` points to the element **before the first**. **Final theory sample:** `begin()` points to the **first** element.
- **Lab 5:** "begin() and end() point to the first and last elements" is **false** (end is one past the last). "rbegin() and rend() point to the last and first" is also **false**.
- **Final Sample 1 Q5, Command Frequency:** count the `OK` commands, return the top `k` names ordered by count descending, ties alphabetical, and all of them if fewer than `k`. That is Step 6 plus reading a file (lesson 10).
- **Final Sample 2 Q4, Frequency Table:** `mostFrequent()` returns the highest count, smallest item on a tie, and throws if empty.
- **Lab 5:** Filter numbers (sort, then remove duplicates), Counting strings (map counting) and Odd-then-even sort (a custom comparator) are all this lesson.
:::

A worked mini exam question:

> Implement `std::string mostCommon(const std::vector<std::string>& words)` that returns the word that appears most often. On a tie, return the alphabetically smallest. If `words` is empty, return `""`.

```cpp run
#include <iostream>
#include <map>
#include <string>
#include <vector>

std::string mostCommon(const std::vector<std::string>& words) {
    if (words.empty()) {
        return "";
    }
    std::map<std::string, int> counts{};
    for (const std::string& word : words) {
        counts[word] = counts[word] + 1;
    }
    std::string best = "";
    int bestCount = 0;
    for (const auto& [word, count] : counts) {
        if (count > bestCount) {      // strictly bigger only
            best = word;
            bestCount = count;
        }
    }
    return best;
}

int main() {
    std::vector<std::string> log{"turn", "move", "turn", "move",
                                 "stop"};
    std::cout << mostCommon(log) << '\n';
    std::cout << "[" << mostCommon({}) << "]\n";
    return 0;
}
```
```output
move
[]
```

No sort needed here: the map already walks keys alphabetically, and replacing only on a **strictly** bigger count means the first (smallest) word wins a tie. When the question wants a whole ranked list, use the Step 6 sort instead.

## Traps

:::trap end() is not the last element
`*v.end()` is undefined behaviour. The last element is `*v.rbegin()`, `v.back()`, or `*(v.end() - 1)` for a non-empty vector.
:::

:::trap Check find against end()
`std::find` and `map.find` return `end()` when nothing matches. Dereferencing that is a crash.
:::

:::trap max_element on an empty range
It returns `end()`, and `*` on it is undefined. Guard with `v.empty()` first.
:::

:::trap accumulate's start value
`std::accumulate(b, e, 0)` on doubles gives an `int` total with the decimals lost. Use `0.0`. And include `<numeric>`, not just `<algorithm>`.
:::

:::trap Comparator must be strict
Return `a > b` or `a < b`, never `>=`. And a comparator returns `true` when `a` goes **first**: `return a > b;` sorts biggest first.
:::

:::trap You cannot sort a map
A map is always ordered by key. To order by value, copy into a `std::vector<std::pair<...>>` and sort that.
:::

## Practice

:::try Reverse print with rbegin
Print the vector backwards using `rbegin()` and `rend()`, with commas between values and no comma at the end: `9, 4, 7, 1`.
```cpp run
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values{1, 7, 4, 9};
    // TODO: reverse iterator loop
    std::cout << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values{1, 7, 4, 9};
    for (auto it = values.rbegin(); it != values.rend(); ++it) {
        if (it != values.rbegin()) {
            std::cout << ", ";
        }
        std::cout << *it;
    }
    std::cout << '\n';
    return 0;
}
```
```output
9, 4, 7, 1
```
Printing the separator **before** every element except the first avoids a trailing comma. Comparing `it` with `values.rbegin()` tells you whether this is the first one printed.
:::
:::

:::try Sort words: shortest first, ties alphabetical
Sort the words so shorter words come first, and words of the same length are in alphabetical order. Expected: `gps imu wheel camera`.
```cpp run
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"wheel", "imu", "camera", "gps"};
    // TODO: std::sort with a lambda comparator
    for (const std::string& word : words) {
        std::cout << word << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"wheel", "imu", "camera", "gps"};
    std::sort(words.begin(), words.end(),
              [](const std::string& a, const std::string& b) {
                  if (a.size() != b.size()) {
                      return a.size() < b.size();
                  }
                  return a < b;
              });
    for (const std::string& word : words) {
        std::cout << word << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
gps imu wheel camera
```
Same two-level shape as Step 6: compare the main key first, and only when it ties, compare the second key.
:::
:::

:::try Exam style: top k scorers
Each input line is `<name> <points>`. A name can appear many times; add up each person's points. The first number in the input is `k`. Print the top `k` names with their totals as `<name> <total>`, highest total first, ties alphabetical. If there are fewer than `k` people, print them all.
```cpp run stdin=3 zoe 5 adam 7 mia 2 zoe 4 adam 2 liam 9
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    int k = 0;
    std::cin >> k;

    std::map<std::string, int> totals{};
    std::string name = "";
    int points = 0;
    while (std::cin >> name >> points) {
        totals[name] = totals[name] + points;
    }

    // TODO: copy into a vector of pairs, sort, print the top k

    return 0;
}
```
:::solution
```cpp run stdin=3 zoe 5 adam 7 mia 2 zoe 4 adam 2 liam 9
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

int main() {
    int k = 0;
    std::cin >> k;

    std::map<std::string, int> totals{};
    std::string name = "";
    int points = 0;
    while (std::cin >> name >> points) {
        totals[name] = totals[name] + points;
    }

    std::vector<std::pair<std::string, int>> ranking{};
    for (const auto& [person, total] : totals) {
        ranking.push_back({person, total});
    }

    std::sort(ranking.begin(), ranking.end(),
              [](const std::pair<std::string, int>& a,
                 const std::pair<std::string, int>& b) {
                  if (a.second != b.second) {
                      return a.second > b.second;
                  }
                  return a.first < b.first;
              });

    int available = static_cast<int>(ranking.size());
    for (int i{0}; i < k && i < available; ++i) {
        std::cout << ranking[i].first << ' '
                  << ranking[i].second << '\n';
    }
    return 0;
}
```
```output
adam 9
liam 9
zoe 9
```
Totals: adam 9, liam 9, zoe 9, mia 2. Three people tie on 9, so the tie-break puts them in alphabetical order, and `k = 3` cuts off mia. The `i < available` check is what makes "fewer than k" safe.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| First element | `v.begin()` |
| One past the last | `v.end()` (never dereference) |
| Last element | `v.rbegin()` |
| One before the first | `v.rend()` |
| Element at iterator | `*it` |
| Member of element | `it->first`, `it->getName()` |
| Loop | `for (auto it = v.begin(); it != v.end(); ++it)` |
| Sort ascending | `std::sort(v.begin(), v.end());` |
| Sort with rule | third argument `[](const T& a, const T& b) { return ...; }` |
| Comparator meaning | true means `a` goes first; strict `<` or `>` |
| Two-level sort | `if (a.second != b.second) { return a.second > b.second; } return a.first < b.first;` |
| Find | `std::find(b, e, x)`, compare with `e` |
| Count | `std::count(b, e, x)` |
| Biggest | `*std::max_element(b, e)` (non-empty only) |
| Sum | `std::accumulate(b, e, 0.0)` from `<numeric>` |
| Reverse | `std::reverse(b, e)` |
