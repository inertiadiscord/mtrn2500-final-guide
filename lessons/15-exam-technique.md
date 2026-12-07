# Exam technique: reading a spec to a full-mark answer

:::idea
Most lost marks in the coding section are not about hard C++: they are a wrong exception type, a missing `const`, or output that is one space off. This lesson gives you a fixed routine for turning a spec table into code, and walks one fresh exam-style question from a blank file to full marks.
:::

:::analogy
A pilot's pre-flight checklist. Pilots know how to fly; the checklist is there so that on a stressful day they never skip the boring step that crashes the plane. Your checklist does the same for signatures, exceptions and output format.
:::

## The day itself

| | |
|---|---|
| When | Wednesday 9 December. Arrive 1:00 pm, start 1:10 pm |
| Where | J17 room 203, seat 52 |
| Bring | UNSW ID card and your phone (phones only for authentication) |
| Reading time | 15 minutes, covering **both** the theory paper and the coding questions |
| Theory | 15 multiple-choice questions, 20 minutes, 11 marks, on paper, closed book |
| Coding | 7 questions, 120 minutes, 19 marks, on Ed inside Safe Exam Browser, semi-open book, with a printed question booklet |

Multi-select theory questions are marked `max(0, right/totalRight - wrong/totalWrong)`. A wrong tick costs you, so only tick what you are sure of; never tick everything.

## Step 1: plan your 120 minutes

The coding questions are worth about the same (2.7 marks, Q7 is 2.8), and they get harder from Q1 to Q7 (the lecturer's words). So every question is worth the same, but the early ones are cheaper.

| Questions | Typical topic | Aim for |
|---|---|---|
| Q1 | a function: string or file, plus throws | 10 min |
| Q2 to Q6 | one class each: operators, polymorphism, a template, a file | 13 to 15 min each |
| Q7 | a search (BFS) or ordering, with classes | 25 to 30 min |
| Spare | re-test, check edge cases | 10 min |

Rules of thumb:

- Do them in order, but **stuck for 5 minutes means move on**. Write a note in a comment, go to the next one, come back at the end. The lecturer: "If you are stuck with one question, you probably want to move to the next question."
- Q7 last. It is the longest; don't let it eat the time for two easier questions.
- In reading time, read the coding booklet and spot the template question and the polymorphism question. Notice which exception types each question wants.

## Step 2: the spec-to-code checklist

Run this on every question before you call it done.

1. **Signature exactly as written.** Same name, same parameter types, same `const`, same return type. `int count(const T& item) const` is not `int count(T item)`.
2. **The right file.** "Implement your entire solution in X.hpp" means everything goes in X.hpp. "Do not modify Y.hpp" means don't.
3. **Every exception, the exact type, in the right order.** List them. Check order when two could both be true (lesson 9). Nothing changes before a guard ("without modifying the buffer").
4. **Output format to the character.** Spaces, commas, brackets, `\n`, zero padding, decimal places. Copy the example output and compare.
5. **const correctness.** Anything that doesn't change the object is `const`. Test it through a `const` reference.
6. **Edge cases the examples hint at.** Empty input, one item, negatives, ties, zero, "does nothing if empty".
7. **Includes.** Every header you use, in the file you use it in.

## Step 3: test your own throws

Every spec has "throws X if ...". Before clicking Test, check each one yourself in `main.cpp` with this pattern:

```cpp run
#include <iostream>
#include <stdexcept>

int safeSquareRootFloor(int value) {
    if (value < 0) {
        throw std::invalid_argument("negative");
    }
    int root{0};
    while ((root + 1) * (root + 1) <= value) {
        root++;
    }
    return root;
}

int main() {
    std::cout << safeSquareRootFloor(17) << '\n';

    // Does it throw the RIGHT type?
    try {
        safeSquareRootFloor(-4);
        std::cout << "FAIL: no throw\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "ok: invalid_argument\n";
    } catch (...) {
        std::cout << "FAIL: wrong type\n";
    }
    return 0;
}
```
```output
4
ok: invalid_argument
```

The `catch (...)` at the end tells you if something else came out. The line after the call tells you if nothing was thrown at all.

## From the lectures

:::lecture Week 10 revision lecture: the lecturer's exam advice
- Redo the lab and tutorial questions yourself; reading the solutions is "quite superficial".
- Rewatch the Kahoot at the end of each lecture: the theory questions are similar.
- Seven coding questions in 2 hours, similar marks, roughly increasing difficulty. Stuck? Move to the next one.
- Partial marks are given "even if your code does not compile".
- Read each question carefully and use the examples: "those examples show what we mean by the text".
- If it doesn't compile, stay calm, read the error message, and go to the **top** error first.
- Don't separate class declaration and implementation unless asked; implement inside the class body. "We are not assessing the style."
- Don't use `bits/stdc++.h`.
- "Test constantly": the best result counts.
:::

## How it shows up in the exam

:::exam
Both sample papers follow the same shape, so expect it on the day:

| Q | Sample 1 | Sample 2 | Skills |
|---|---|---|---|
| 1 | tempRange (file) | decodeRLE (string) | loops, throws |
| 2 | Sensors | Vec2D | polymorphism / operators |
| 3 | BoundedBuffer&lt;T&gt; | totalPathLength (file) | template / files |
| 4 | Duration | FrequencyTable&lt;T&gt; | operators / template |
| 5 | topCommands (file, sort) | Actuators | files + sort / polymorphism |
| 6 | SparseVector | MovingWindow | operators + throws |
| 7 | Grandmaster | Prerequisites | BFS / ordering (lesson 14) |

Every one of them has at least one "throw X if Y" line and most have an exact output format.
:::

## Worked example: a fresh question, blank to full marks

Here is a new question in the exact style of the samples. Give yourself 10 minutes to read and follow along.

:::exam Question 5: Battery Monitor [2.7 Marks]
Implement a class `BatteryMonitor` in `BatteryMonitor.hpp` that tracks the charge of a robot battery in watt-hours (Wh).

| Member | Behaviour |
|---|---|
| `BatteryMonitor(double capacityWh)` | Constructs a **full** battery with that capacity. If `capacityWh <= 0`, throw `std::invalid_argument`. |
| `double charge() const` | Returns the current charge in Wh. |
| `double percent() const` | Returns charge / capacity * 100. |
| `void drain(double wh)` | Removes `wh` from the charge. If `wh < 0`, throw `std::invalid_argument`. If `wh` is more than the current charge, throw `std::underflow_error` without modifying the battery. |
| compound assignment `+=` | For `BatteryMonitor b` and `double wh`, `b += wh` adds `wh`, but the charge never goes above the capacity. Returns `BatteryMonitor&`. If `wh < 0`, throw `std::invalid_argument`. |
| equality `==` | True iff both have the same capacity and the same charge. |
| stream insertion `<<` | Outputs `<charge>/<capacity> Wh (<percent>%)` with every number to 1 decimal place, e.g. `7.5/10.0 Wh (75.0%)`. Must support chaining. |

Example:
```cpp
BatteryMonitor b{10.0};
b.drain(2.5);
std::cout << b << '\n';              // prints "7.5/10.0 Wh (75.0%)"
b += 5.0;
std::cout << b << '\n';              // prints "10.0/10.0 Wh (100.0%)"
// b.drain(11.0);                    // throws std::underflow_error
std::cout << (b == BatteryMonitor{10.0}) << '\n';  // prints "1"
```
:::

### Minute 0 to 2: read and list

Write the checklist as a comment at the top of the file. This is the plan:

```cpp
// BatteryMonitor(double capacityWh): full, invalid_argument if <= 0
// charge() const, percent() const
// drain(wh): invalid_argument if wh < 0,
//            underflow_error if wh > charge (no change!)
// += wh: clamp at capacity, returns BatteryMonitor&,
//        invalid_argument if wh < 0
// == : same capacity and charge (const)
// << : "7.5/10.0 Wh (75.0%)" 1 dp everywhere, return os
// Members: capacity, currentCharge (both double)
```

Notice the traps already: two different exceptions in `drain`, and in which order (negative first, it is the "bad input" one). "Full" means the charge starts equal to the capacity, not 0. 1 decimal place means `std::fixed` with `std::setprecision(1)`.

### Minute 2 to 4: a skeleton that compiles

Write every member with a dummy body first and compile. Now you can click Test and bank any marks for the easy parts, and every later error is in code you just wrote.

```cpp run
#include <iostream>
#include <stdexcept>

class BatteryMonitor {
public:
    BatteryMonitor(double capacityWh) {
        capacity = capacityWh;
    }
    double charge() const { return currentCharge; }
    double percent() const { return 0; }
    void drain(double wh) {}
    BatteryMonitor& operator+=(double wh) { return *this; }
    bool operator==(const BatteryMonitor& other) const {
        return false;
    }
    friend std::ostream& operator<<(std::ostream& os,
                                    const BatteryMonitor& b) {
        return os;
    }

private:
    double capacity{0.0};
    double currentCharge{0.0};
};

int main() {
    BatteryMonitor b{10.0};
    std::cout << "compiles\n";
    return 0;
}
```
```output
compiles
```

### Minute 4 to 9: fill it in, guards first

```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>

class BatteryMonitor {
public:
    BatteryMonitor(double capacityWh) {
        if (capacityWh <= 0) {
            throw std::invalid_argument("capacity must be positive");
        }
        capacity = capacityWh;
        currentCharge = capacityWh;  // starts full
    }

    double charge() const {
        return currentCharge;
    }

    double percent() const {
        double result = currentCharge / capacity * 100;
        return result;
    }

    void drain(double wh) {
        if (wh < 0) {
            throw std::invalid_argument("negative drain");
        }
        if (wh > currentCharge) {
            throw std::underflow_error("not enough charge");
        }
        currentCharge = currentCharge - wh;
    }

    BatteryMonitor& operator+=(double wh) {
        if (wh < 0) {
            throw std::invalid_argument("negative charge");
        }
        currentCharge = currentCharge + wh;
        if (currentCharge > capacity) {
            currentCharge = capacity;  // never above capacity
        }
        return *this;
    }

    bool operator==(const BatteryMonitor& other) const {
        if (capacity == other.capacity &&
            currentCharge == other.currentCharge) {
            return true;
        }
        return false;
    }

    friend std::ostream& operator<<(std::ostream& os,
                                    const BatteryMonitor& b) {
        // Build the text separately so the 1 dp setting does not
        // stick to the caller's stream
        std::stringstream text{};
        text << std::fixed << std::setprecision(1) << b.currentCharge
             << '/' << b.capacity << " Wh (" << b.percent() << "%)";
        os << text.str();
        return os;
    }

private:
    double capacity{0.0};
    double currentCharge{0.0};
};

int main() {
    BatteryMonitor b{10.0};
    b.drain(2.5);
    std::cout << b << '\n';
    b += 5.0;
    std::cout << b << '\n';
    std::cout << (b == BatteryMonitor{10.0}) << '\n';
    return 0;
}
```
```output
7.5/10.0 Wh (75.0%)
10.0/10.0 Wh (100.0%)
1
```

All three example lines match, character for character.

### Minute 9 to 10: edge cases and const

The example only showed the happy path. Now test what the spec promised but the example didn't show: each exception, "without modifying", the clamp, and calling through `const`.

```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>

class BatteryMonitor {
public:
    BatteryMonitor(double capacityWh) {
        if (capacityWh <= 0) {
            throw std::invalid_argument("capacity must be positive");
        }
        capacity = capacityWh;
        currentCharge = capacityWh;
    }
    double charge() const { return currentCharge; }
    double percent() const { return currentCharge / capacity * 100; }
    void drain(double wh) {
        if (wh < 0) {
            throw std::invalid_argument("negative drain");
        }
        if (wh > currentCharge) {
            throw std::underflow_error("not enough charge");
        }
        currentCharge = currentCharge - wh;
    }
    BatteryMonitor& operator+=(double wh) {
        if (wh < 0) {
            throw std::invalid_argument("negative charge");
        }
        currentCharge = currentCharge + wh;
        if (currentCharge > capacity) {
            currentCharge = capacity;
        }
        return *this;
    }
    bool operator==(const BatteryMonitor& other) const {
        if (capacity == other.capacity &&
            currentCharge == other.currentCharge) {
            return true;
        }
        return false;
    }
    friend std::ostream& operator<<(std::ostream& os,
                                    const BatteryMonitor& b) {
        std::stringstream text{};
        text << std::fixed << std::setprecision(1) << b.currentCharge
             << '/' << b.capacity << " Wh (" << b.percent() << "%)";
        os << text.str();
        return os;
    }

private:
    double capacity{0.0};
    double currentCharge{0.0};
};

int main() {
    BatteryMonitor b{4.0};

    // underflow_error, and the charge must not change
    try {
        b.drain(9.0);
        std::cout << "FAIL: no throw\n";
    } catch (const std::underflow_error& e) {
        std::cout << "underflow_error, charge " << b.charge() << '\n';
    }

    // negative drain is invalid_argument, not underflow_error
    try {
        b.drain(-1.0);
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }

    // capacity 0
    try {
        BatteryMonitor broken{0.0};
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument for capacity 0\n";
    }

    // chaining, and the clamp
    b.drain(3.0);
    (b += 0.5) += 100.0;
    std::cout << b << " then " << b.charge() << '\n';

    // const reference: only const members may be called
    const BatteryMonitor& view = b;
    std::cout << view.percent() << ' ' << (view == b) << '\n';
    return 0;
}
```
```output
underflow_error, charge 4
invalid_argument
invalid_argument for capacity 0
4.0/4.0 Wh (100.0%) then 4
100 1
```

Two details this test proves:

- `b.charge()` after the `<<` line prints `4`, not `4.0`: building the text in a stringstream kept `fixed` from sticking to `std::cout`.
- `(b += 0.5) += 100.0` works because `+=` returns a reference to `b` itself.

That is a full-mark answer in about 10 minutes, and the routine is the same for every class question.

## Step 4: compile errors, fix the top one first

One mistake often causes a waterfall of errors. A missing `;` after a class can give twenty messages about lines that are fine. So:

1. Scroll to the **first** error. Ignore the rest.
2. Read its line number and the words in quotes.
3. Fix it, compile again, repeat.

Common messages and what they really mean:

| Message (g++ wording) | Usually means |
|---|---|
| `expected ';' after class definition` | the class's closing `}` needs `};` |
| `'cout' is not a member of 'std'` | missing `#include <iostream>` (same idea for `vector`, `map`, ...) |
| `'invalid_argument' is not a member of 'std'` | missing `#include <stdexcept>` |
| `no matching function for call to ...` | wrong argument types or count; check the signature |
| `passing 'const X' as 'this' argument discards qualifiers` | calling a non-const member through a const object: add `const` to that member |
| `cannot declare variable 'x' to be of abstract type` | a pure virtual function was not overridden (often a `const` mismatch) |
| `marked 'override', but does not override` | the signature differs from the base (const, parameter type, name) |
| `no match for 'operator<<'` | no `<<` for your type, or a comparison printed without brackets |
| `deduced conflicting types for parameter 'T'` | template called with two different types for one T |

```cpp
class Point {
public:
    int getX() { return x; }   // not const!
private:
    int x{0};
}                              // missing ;

void show(const Point& p) {
    std::cout << p.getX();     // const object, non-const member
}
```

Fixing it means two small edits: add `;` after the class's `}`, and make `getX` `const`. The first error message points at the missing `;`; once that is fixed, the next one points at `getX`.

```cpp run
#include <iostream>

class Point {
public:
    int getX() const { return x; }
private:
    int x{0};
};

void show(const Point& p) {
    std::cout << p.getX() << '\n';
}

int main() {
    Point p{};
    show(p);
    return 0;
}
```
```output
0
```

## Step 5: partial marks, and never hardcode

- **Partial marks exist even if it doesn't compile** (the lecturer said so). A half-finished class with the right structure beats a blank file. Write the skeleton for every question.
- **But code that compiles is worth far more**: the auto-marker can only run code that compiles. Before you move on, comment out the broken part and make sure the rest compiles.
- **Click Test every time it compiles.** Your best result counts, so each Test can only help. The Test output is in the same style as the practice tests: read which test failed and what it expected.
- When one part won't work, **stub it**: keep the signature, return a placeholder, leave a `// TODO`, so the parts that do work still compile and earn their tests.

```cpp run
#include <iostream>
#include <map>
#include <string>
#include <vector>

// Finished: count each OK command
std::map<std::string, int> countOK(
    const std::vector<std::string>& commands,
    const std::vector<std::string>& statuses) {
    std::map<std::string, int> counts{};
    for (std::size_t i{0}; i < commands.size(); i++) {
        if (statuses[i] == "OK") {
            counts[commands[i]]++;
        }
    }
    return counts;
}

// Unfinished: stubbed so the file still compiles
std::vector<std::string> topCommands(int k) {
    // TODO: sort by count (high first), then by name
    std::vector<std::string> result{};
    return result;
}

int main() {
    std::vector<std::string> commands{"MOVE", "TURN", "MOVE"};
    std::vector<std::string> statuses{"OK", "OK", "ERR"};
    std::map<std::string, int> counts = countOK(commands, statuses);
    std::cout << "MOVE " << counts["MOVE"] << ", TURN "
              << counts["TURN"] << '\n';
    std::cout << "top: " << topCommands(2).size() << '\n';
    return 0;
}
```
```output
MOVE 1, TURN 1
top: 0
```

- **Never hardcode** the example answers (`if (fileName == "temps1.txt") return 6.5;`). The hidden tests use other inputs, and it earns nothing.
- Code style is not marked. Plain and correct beats clever.

## Step 6: Ed and Safe Exam Browser tips

- You log in to the lab computer, open Moodle, download the SEB config file and open it; Ed then runs inside SEB. You can't leave SEB without restarting the computer.
- It is semi-open book with restricted internet: practise finding things in the allowed C++ reference before the day.
- Keep classes **inline in the header** (all member bodies inside the class) unless the question says otherwise. It saves time and dodges template and `ClassName::` syntax traps.
- Start every header with `#pragma once`.
- **Never** `#include <bits/stdc++.h>`. It is not standard, and the lecturer warned Ed may not compile it. Include each header by name.
- Webots is not examined. Deep copy and copy constructors are not assessed.
- In the midterm you clicked **Submit** (top right) at the end and could not change answers afterwards. Don't submit early.

### Headers to include

| You use | Include |
|---|---|
| `std::cout`, `std::ostream`, `<<` | `<iostream>` |
| `std::string`, `std::getline` | `<string>` |
| `std::vector` | `<vector>` |
| `std::map` | `<map>` |
| `std::set` | `<set>` |
| `std::queue` | `<queue>` |
| `std::pair` | `<utility>` |
| `std::sort`, `std::find`, `std::max` | `<algorithm>` |
| `std::invalid_argument` and friends | `<stdexcept>` |
| `std::ifstream`, `std::ofstream` | `<fstream>` |
| `std::stringstream` | `<sstream>` |
| `std::setw`, `std::setprecision`, `std::setfill` | `<iomanip>` |
| `std::sqrt`, `std::abs` (doubles) | `<cmath>` |
| `std::size_t` | `<cstddef>` |

## Traps

:::trap Signature drift
Changing `const std::string& fileName` to `std::string fileName`, or dropping a `const`, can stop the marker's code from compiling against yours. Copy the signature from the booklet, character by character.
:::

:::trap One space off
`[20,30,40]` is not `[20, 30, 40]`, and `2:0:15` is not `02:00:15`. Compare your output with the example line by line before you click Test.
:::

:::trap The right type, the wrong order
`drain(-1)` must give `invalid_argument`, not `underflow_error`, even though -1 is also "not enough". Check the order of your guards against every throw line in the spec.
:::

:::trap Sticky formatting
Putting `os << std::fixed << std::setprecision(1)` straight onto `os` changes how the marker's later numbers print. Build the text in a stringstream, or reset the stream after.
:::

:::trap Sinking all your time into Q7
Q7 is worth 2.8 marks, about the same as Q1. Bank Q1 to Q6 first.
:::

## Practice

:::try A second fresh question: Sensor Log (10 minutes)
Implement `SensorLog`: `SensorLog(int maxEntries)` throws `invalid_argument` if `maxEntries <= 0`. `void record(double value)` throws `overflow_error` if the log already holds `maxEntries` values (without changing it). `double lowest() const` and `double highest() const` throw `logic_error` if empty. `<<` prints the values as `[1.5, -2, 3]` (default number format) and supports chaining. Follow the routine: list, skeleton, guards, logic, edge cases.
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

// TODO: class SensorLog

int main() {
    std::cout << "start\n";
    // Uncomment when ready:
    // SensorLog log{3};
    // std::cout << log << '\n';
    // log.record(1.5);
    // log.record(-2.0);
    // log.record(3.0);
    // std::cout << log << " low " << log.lowest() << " high "
    //           << log.highest() << '\n';
    // try {
    //     log.record(9.0);
    // } catch (const std::overflow_error& e) {
    //     std::cout << "overflow_error, still " << log << '\n';
    // }
    // SensorLog empty{1};
    // try {
    //     empty.lowest();
    // } catch (const std::logic_error& e) {
    //     std::cout << "logic_error\n";
    // }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

class SensorLog {
public:
    SensorLog(int maxEntries) {
        if (maxEntries <= 0) {
            throw std::invalid_argument("must be positive");
        }
        limit = maxEntries;
    }

    void record(double value) {
        int currentCount = values.size();
        if (currentCount == limit) {
            throw std::overflow_error("log is full");
        }
        values.push_back(value);
    }

    double lowest() const {
        if (values.empty()) {
            throw std::logic_error("log is empty");
        }
        double best = values[0];
        for (double value : values) {
            if (value < best) {
                best = value;
            }
        }
        return best;
    }

    double highest() const {
        if (values.empty()) {
            throw std::logic_error("log is empty");
        }
        double best = values[0];
        for (double value : values) {
            if (value > best) {
                best = value;
            }
        }
        return best;
    }

    friend std::ostream& operator<<(std::ostream& os,
                                    const SensorLog& log) {
        os << '[';
        for (std::size_t i{0}; i < log.values.size(); i++) {
            if (i > 0) {
                os << ", ";
            }
            os << log.values[i];
        }
        os << ']';
        return os;
    }

private:
    int limit{0};
    std::vector<double> values{};
};

int main() {
    std::cout << "start\n";
    SensorLog log{3};
    std::cout << log << '\n';
    log.record(1.5);
    log.record(-2.0);
    log.record(3.0);
    std::cout << log << " low " << log.lowest() << " high "
              << log.highest() << '\n';
    try {
        log.record(9.0);
    } catch (const std::overflow_error& e) {
        std::cout << "overflow_error, still " << log << '\n';
    }
    SensorLog empty{1};
    try {
        empty.lowest();
    } catch (const std::logic_error& e) {
        std::cout << "logic_error\n";
    }
    return 0;
}
```
```output
start
[]
[1.5, -2, 3] low -2 high 3
overflow_error, still [1.5, -2, 3]
logic_error
```
Every guard sits at the top of its function, the full check comes before `push_back`, and the empty log prints `[]` because the loop simply doesn't run.
:::
:::

:::try Spot the mark-losers
This answer to Sample 2 Q2 (Vec2D) compiles and prints the right thing on the screen, but it would lose marks. Fix the three problems: (1) `==` is not const, (2) `<<` prints to `std::cout` instead of `os`, (3) `<<` doesn't return the stream for chaining. Then the commented lines should work.
```cpp run
#include <iostream>
#include <sstream>

class Vec2D {
public:
    Vec2D(int x, int y) {
        xValue = x;
        yValue = y;
    }
    bool operator==(const Vec2D& other) {
        if (xValue == other.xValue && yValue == other.yValue) {
            return true;
        }
        return false;
    }
    friend void operator<<(std::ostream& os, const Vec2D& v) {
        std::cout << '(' << v.xValue << ", " << v.yValue << ')';
    }

private:
    int xValue{0};
    int yValue{0};
};

int main() {
    Vec2D a{3, -4};
    std::cout << a;
    std::cout << '\n';
    // Uncomment when fixed:
    // const Vec2D& view = a;
    // std::cout << (view == Vec2D{3, -4}) << ' ' << a << '\n';
    // std::stringstream text{};
    // text << a;
    // std::cout << "saved: " << text.str() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <sstream>

class Vec2D {
public:
    Vec2D(int x, int y) {
        xValue = x;
        yValue = y;
    }
    bool operator==(const Vec2D& other) const {
        if (xValue == other.xValue && yValue == other.yValue) {
            return true;
        }
        return false;
    }
    friend std::ostream& operator<<(std::ostream& os,
                                    const Vec2D& v) {
        os << '(' << v.xValue << ", " << v.yValue << ')';
        return os;
    }

private:
    int xValue{0};
    int yValue{0};
};

int main() {
    Vec2D a{3, -4};
    std::cout << a;
    std::cout << '\n';
    const Vec2D& view = a;
    std::cout << (view == Vec2D{3, -4}) << ' ' << a << '\n';
    std::stringstream text{};
    text << a;
    std::cout << "saved: " << text.str() << '\n';
    return 0;
}
```
```output
(3, -4)
1 (3, -4)
saved: (3, -4)
```
With the broken version, `text << a` would have printed to the screen and left `text` empty, and `std::cout << a << '\n'` would not compile. The marker's tests do exactly these things.
:::
:::

## Cheat sheet: exam morning

**Routine for every coding question**
1. Read the whole question and the examples. List every member and every throw in a comment.
2. Skeleton with dummy bodies. Compile. Click Test.
3. Guards first, exact types, right order, nothing changed before a guard.
4. Logic. Then operators (`+=` returns `T&`, `+` returns `T`, comparisons `const`, `<<` writes to `os` and returns `os`).
5. Run the examples; compare output character by character.
6. Test each throw and one edge case in `main`. Test through a `const&`.
7. Click Test. Stuck 5 minutes? Comment, make it compile, move on.

**Shapes to know cold**
- Read all numbers: `while (file >> x)`. All lines: `while (std::getline(file, line))`.
- `[a, b, c]`: comma only when `i > 0`. `HH:MM:SS`: `setfill('0')` and `setw(2)` before each field.
- Polymorphism: copy the base signature, add `override`, keep the `const`; pass base args with `: Base(args)`.
- Template: write it for one type, then `template <typename T>` and swap the item type for T.
- BFS: queue + distance map, mark when you push, throw when the queue runs out.

**Facts**
- Exceptions: logic_error (invalid_argument, out_of_range, length_error, domain_error); runtime_error (overflow_error, underflow_error, range_error).
- Can't overload `::` `.` `.*` `?:`. Must be members: `=` `[]` `()` `->`. No "friend member function".
- `f() const` and `f()` are different: no override. Non-virtual through a base reference: base version.
- Specialisation only for the exact type (`1.1f` is a float).
- getline stops at the delimiter or the end of the stream.
- `#pragma once`, include every header by name, never `bits/stdc++.h`.
