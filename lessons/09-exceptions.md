# Exceptions

:::idea
An exception is how a function shouts "I can't do what you asked" instead of quietly returning a wrong answer. Almost every coding question in the final has a line like "throw std::invalid_argument if ...", so this lesson is worth marks on nearly every question.
:::

:::analogy
Think of a fire alarm. The person who smells smoke pulls the alarm (that is `throw`). They do not put out the fire themselves. Everyone stops what they were doing, and the fire warden (that is `catch`) decides what happens next.
:::

## Step 1: throw, try and catch

Three new keywords:

- `throw` sends an error object out of a function. The function stops right there.
- `try { ... }` marks code that might throw.
- `catch (...) { ... }` straight after the `try` handles the error.

The error object is a class from the header `<stdexcept>`. You give it a message, and the catcher reads the message back with `.what()`.

```cpp run
#include <iostream>
#include <stdexcept>

double divide(double top, double bottom) {
    // Guard check first
    if (bottom == 0) {
        throw std::invalid_argument("cannot divide by zero");
    }
    return top / bottom;
}

int main() {
    try {
        std::cout << divide(10, 4) << '\n';
        std::cout << divide(1, 0) << '\n';
    } catch (const std::invalid_argument& e) {
        std::cout << "Error: " << e.what() << '\n';
    }
    return 0;
}
```
```output
2.5
Error: cannot divide by zero
```

- `divide(10, 4)` works and prints `2.5`.
- `divide(1, 0)` hits the guard and throws. It never returns a value.
- The `catch` block receives the error as `e`, and `e.what()` gives back the text you wrote in the `throw`.

:::tip
Read `catch (const std::invalid_argument& e)` as "if an invalid_argument comes flying out, call it `e`". The `const&` means you look at the original error without copying it.
:::

## Step 2: everything after the throw is skipped

When something throws, the rest of the `try` block is skipped. The program jumps straight to the matching `catch`, then carries on after the whole try/catch.

```cpp run
#include <iostream>
#include <stdexcept>

int main() {
    try {
        std::cout << "before the throw\n";
        throw std::runtime_error("sensor unplugged");
        std::cout << "after the throw\n";
    } catch (const std::runtime_error& e) {
        std::cout << "caught: " << e.what() << '\n';
    }
    std::cout << "program keeps going\n";
    return 0;
}
```
```output
before the throw
caught: sensor unplugged
program keeps going
```

The line `after the throw` never prints. Without the try/catch, the program would stop (crash) at the throw. With it, the program carries on. That is why "a program may continue to operate after an exception has occurred" is **true** (Lecture 8.1 Kahoot).

## Step 3: the exception family tree

The standard library gives you a family of exception classes. You must know which one to use, because the exam marks the **type** you throw.

```text
std::exception                (in <exception>, has what())
├── std::logic_error          the caller made a mistake
│   ├── std::invalid_argument   bad input value
│   ├── std::out_of_range       index or position outside the limits
│   ├── std::length_error       too big / too long
│   └── std::domain_error       maths input outside the domain
└── std::runtime_error        something outside went wrong
    ├── std::overflow_error     result or container too big
    ├── std::underflow_error    result too small
    └── std::range_error        result can't be represented
```

All of these (except `std::exception` itself) live in `<stdexcept>` and take a message string.

A `catch` for a parent class also catches all its children. So `catch (const std::logic_error& e)` catches an `invalid_argument` too.

```cpp run
#include <iostream>
#include <stdexcept>

int main() {
    try {
        throw std::invalid_argument("negative speed");
    } catch (const std::logic_error& e) {
        // invalid_argument IS a logic_error, so this catches it
        std::cout << "logic_error caught: " << e.what() << '\n';
    }

    try {
        throw std::overflow_error("buffer full");
    } catch (const std::exception& e) {
        // std::exception is the parent of everything
        std::cout << "exception caught: " << e.what() << '\n';
    }
    return 0;
}
```
```output
logic_error caught: negative speed
exception caught: buffer full
```

## Step 4: several catch blocks, most specific first

You can stack `catch` blocks. C++ tries them **top to bottom** and uses the first one that matches. `catch (...)` (three dots) catches anything at all, so it always goes last.

```cpp run
#include <iostream>
#include <stdexcept>

void check(int code) {
    if (code == 1) {
        throw std::invalid_argument("bad input");
    }
    if (code == 2) {
        throw std::out_of_range("index too big");
    }
    if (code == 3) {
        throw 42;  // you can throw anything, even an int
    }
    std::cout << "code " << code << " is fine\n";
}

int main() {
    for (int code{0}; code <= 3; code++) {
        try {
            check(code);
        } catch (const std::invalid_argument& e) {
            std::cout << "invalid_argument: " << e.what() << '\n';
        } catch (const std::out_of_range& e) {
            std::cout << "out_of_range: " << e.what() << '\n';
        } catch (...) {
            std::cout << "something else was thrown\n";
        }
    }
    return 0;
}
```
```output
code 0 is fine
invalid_argument: bad input
out_of_range: index too big
something else was thrown
```

If you put `catch (const std::exception& e)` at the top, it would grab the `invalid_argument` and the `out_of_range` before their own blocks get a chance. Specific first, general last.

## Step 5: stack unwinding

A throw does not have to be caught in the same function. If nobody catches it there, the function ends immediately and the error travels back to whoever called it, and so on up the chain, until some `catch` matches. This is called **stack unwinding**.

```cpp run
#include <iostream>
#include <stdexcept>

void readSensor() {
    std::cout << "readSensor starts\n";
    throw std::runtime_error("no reply from sensor");
    std::cout << "readSensor ends\n";
}

void updateRobot() {
    std::cout << "updateRobot starts\n";
    readSensor();
    std::cout << "updateRobot ends\n";
}

int main() {
    try {
        updateRobot();
    } catch (const std::runtime_error& e) {
        std::cout << "main caught: " << e.what() << '\n';
    }
    return 0;
}
```
```output
updateRobot starts
readSensor starts
main caught: no reply from sensor
```

Neither "ends" line prints. Both functions were cut short as the error travelled up to `main`. This is the big advantage the lecture gives: error *detection* (deep inside `readSensor`) is separated from error *handling* (in `main`).

## Step 6: throwing from a constructor, and vector.at

A constructor has no return value, so throwing is the only way it can refuse bad input. If the constructor throws, the object is never created.

```cpp run
#include <iostream>
#include <stdexcept>

class Battery {
public:
    // Constructor
    Battery(int startPercent) {
        if (startPercent < 0 || startPercent > 100) {
            throw std::invalid_argument("percent must be 0 to 100");
        }
        percent = startPercent;
    }

    int getPercent() const {
        return percent;
    }

private:
    int percent{0};
};

int main() {
    Battery good{80};
    std::cout << "good battery: " << good.getPercent() << '\n';

    try {
        Battery bad{150};
        std::cout << "this never prints\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "refused: " << e.what() << '\n';
    }
    return 0;
}
```
```output
good battery: 80
refused: percent must be 0 to 100
```

The standard library throws too. `v.at(i)` checks the index and throws `std::out_of_range` if it is outside the vector. `v[i]` does **no** check at all (a bad index there is undefined behaviour, not an exception).

```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> readings{10, 20, 30};

    std::cout << readings.at(2) << '\n';

    try {
        std::cout << readings.at(5) << '\n';
    } catch (const std::out_of_range& e) {
        std::cout << "index 5 is out of range\n";
    }
    return 0;
}
```
```output
30
index 5 is out of range
```

:::tip
The library's own `what()` text differs between compilers, so never rely on its exact wording. Your own messages are up to you, and the exam says "with any error message": only the type is marked.
:::

## From the lectures

:::lecture Lecture 8.1: hour2minute
This is the lecture's main example, tidied to fit. The first throw jumps straight to its catch, so the `v.at(1)` line never runs, and `continue...` still prints.

```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

double hour2minute(double hour) {
    if (hour < 0) {
        throw std::invalid_argument("Argument must be non-negative!");
    }
    return hour * 60;
}

int main() {
    try {
        double minute{hour2minute(-1.0)};
        std::cout << "Minute: " << minute << '\n';

        std::vector<int> v{};
        std::cout << v.at(1) << '\n';
    } catch (const std::invalid_argument& e) {
        std::cout << "Caught an invalid_argument exception: "
                  << e.what() << '\n';
    } catch (const std::out_of_range& e) {
        std::cout << "Caught an out_of_range exception: "
                  << e.what() << '\n';
    } catch (...) {
        std::cout << "An exception was caught!\n";
    }
    std::cout << "continue...\n";
    return 0;
}
```
```output
Caught an invalid_argument exception: Argument must be non-negative!
continue...
```

Change `-1.0` to `2.0` and run it again: now the first call works, and the `v.at(1)` line throws `out_of_range` instead.
:::

:::lecture Lab 8: unsafe stack and the quiz
Lab 8 gave you a `Stack` with a fixed capacity and a table of throws to add: `invalid_argument` if the capacity is 0 or less, `length_error` when pushing onto a full stack, and `out_of_range` for `top()` or `pop()` on an empty stack. The Lab 8 quiz asked for "the most accurate exception type" for a bad vector index: `std::out_of_range`, not plain `std::exception`. You build the same kind of class in the second practice exercise below.
:::

## How it shows up in the exam

:::exam
Nearly every coding question has a "throw X if Y" line, and the marker checks the exception **type**. From the two sample papers:

- **Sample 1 Q1** tempRange: `runtime_error` if the file won't open, `invalid_argument` if fewer than two readings.
- **Sample 1 Q3** BoundedBuffer: `invalid_argument` if capacity is 0, `overflow_error` when adding to a full buffer "without modifying the buffer", `out_of_range` when popping an empty one.
- **Sample 1 Q6** SparseVector: `invalid_argument` if size <= 0, `out_of_range` for a bad index, `logic_error` if sizes differ.
- **Sample 2 Q1** decodeRLE: `invalid_argument` for odd length or a repeat digit outside '1' to '9'.
- **Sample 2 Q3** totalPathLength: `runtime_error` if the file won't open, `invalid_argument` if fewer than two waypoints.
- **Sample 2 Q6** MovingWindow: `invalid_argument` if windowSize <= 0, `logic_error` for the average of an empty window.
- **Sample 1 Q7** playGame: `invalid_argument` for an unknown piece type, `runtime_error` if the goal can't be reached.

The pattern is always the same: **guard checks first, then the real work.** Copy the exact type from the spec, and think about the order.
:::

### Why order matters

When two problems could both be true, the order of your `if` checks decides which exception comes out.

- Sample 1 Q1: for a missing file you can't count readings, so the file check must come first.
- Sample 1 Q7: `playGame("queen", {'a', 1}, {'a', 1})` must throw `invalid_argument`. If you checked "start equals goal, return 0" first, you would return 0 and lose the mark. Type check first.
- Sample 1 Q3: "without modifying the buffer" means check `isFull()` **before** you `push`.

### Worked example: Sample 2 Q1, decodeRLE

"3a2b1c" decodes to "aaabbc": each character is preceded by a repeat digit. Throw `invalid_argument` if the length is odd or a repeat character is not '1' to '9'.

Plan: guard the length, then walk two characters at a time and guard each digit before using it.

```cpp run
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

std::string decodeRLE(const std::string& encoded) {
    // Pairs of (digit, character), so the length must be even
    if (encoded.size() % 2 != 0) {
        throw std::invalid_argument("odd length");
    }

    std::string decoded = "";
    for (std::size_t i{0}; i < encoded.size(); i = i + 2) {
        char repeatChar = encoded[i];
        char letter = encoded[i + 1];

        // Repeat digit must be '1' to '9'
        if (repeatChar < '1' || repeatChar > '9') {
            throw std::invalid_argument("bad repeat digit");
        }

        int repeatCount = repeatChar - '0';
        for (int j{0}; j < repeatCount; j++) {
            decoded = decoded + letter;
        }
    }
    return decoded;
}

int main() {
    std::cout << decodeRLE("3a2b1c") << '\n';
    std::cout << decodeRLE("4X1-") << '\n';
    std::cout << "[" << decodeRLE("") << "]\n";

    std::vector<std::string> badInputs{"0a", "3a2", "ab"};
    for (std::string input : badInputs) {
        try {
            decodeRLE(input);
            std::cout << input << ": no throw\n";
        } catch (const std::invalid_argument& e) {
            std::cout << input << ": invalid_argument\n";
        }
    }
    return 0;
}
```
```output
aaabbc
XXXX-
[]
0a: invalid_argument
3a2: invalid_argument
ab: invalid_argument
```

Notice the test loop in `main`: that is how you check your own throws before clicking Test. `repeatChar - '0'` turns the character `'3'` into the number 3.

## Traps

:::trap Catch by const reference
Write `catch (const std::invalid_argument& e)`, not `catch (std::invalid_argument e)`. Catching by value copies the error, and catching a parent class by value slices off the child part.
:::

:::trap General catch first
`catch (const std::exception& e)` placed above `catch (const std::out_of_range& e)` swallows the out_of_range before it reaches its own block. Most specific first, `catch (...)` last.
:::

:::trap Changing things before the guard
"Throw without modifying the buffer" means the guard comes before the `push_back`. If you add the item and then throw, the buffer has already changed.
:::

:::trap No message, wrong header
The standard exception types need a message: `throw std::out_of_range();` does not compile, `throw std::out_of_range("empty");` does. Plain `std::exception` has no message constructor at all in g++, so throw the specific type. And `#include <stdexcept>` yourself.
:::

:::trap v[i] never throws
Only `v.at(i)` throws `out_of_range`. If the spec says "throws out_of_range for a bad index", write the `if` check yourself or use `.at()`.
:::

## Practice

:::try Average with a guard
Write `double average(const std::vector<double>& values)` that throws `std::invalid_argument` if the vector is empty, and otherwise returns the mean. `main` already tests it.
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

double average(const std::vector<double>& values) {
    // TODO: guard, then add up and divide
    return 0;
}

int main() {
    std::vector<double> temps{20.0, 22.0, 27.0};
    std::cout << average(temps) << '\n';

    std::vector<double> empty{};
    try {
        average(empty);
        std::cout << "no throw\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

double average(const std::vector<double>& values) {
    // Guard check first
    if (values.empty()) {
        throw std::invalid_argument("no values");
    }

    double total = 0.0;
    for (double value : values) {
        total = total + value;
    }
    double mean = total / values.size();
    return mean;
}

int main() {
    std::vector<double> temps{20.0, 22.0, 27.0};
    std::cout << average(temps) << '\n';

    std::vector<double> empty{};
    try {
        average(empty);
        std::cout << "no throw\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
23
invalid_argument
```
The guard runs before any division, so an empty vector never reaches `total / values.size()` (which would divide by zero).
:::
:::

:::try IntBuffer: the Sample 1 Q3 guards
Build `IntBuffer`, a first-in first-out buffer of ints with a fixed capacity (Sample 1 Q3 without the template part). Constructor: `invalid_argument` if capacity is 0. `add`: `overflow_error` if full, without changing the buffer. `popFront`: `out_of_range` if empty; otherwise remove and return the oldest item.
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

class IntBuffer {
public:
    IntBuffer(int capacity) {
        // TODO: guard
        maxSize = capacity;
    }

    void add(int item) {
        // TODO: guard
        items.push_back(item);
    }

    int popFront() {
        // TODO: guard, then remove the oldest
        return 0;
    }

    int size() const {
        return items.size();
    }

private:
    int maxSize{0};
    std::vector<int> items{};
};

int main() {
    IntBuffer buf{2};
    buf.add(10);
    buf.add(20);
    try {
        buf.add(30);
    } catch (const std::overflow_error& e) {
        std::cout << "overflow_error, size " << buf.size() << '\n';
    }
    std::cout << buf.popFront() << '\n';
    std::cout << buf.popFront() << '\n';
    try {
        buf.popFront();
    } catch (const std::out_of_range& e) {
        std::cout << "out_of_range\n";
    }
    try {
        IntBuffer zero{0};
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

class IntBuffer {
public:
    IntBuffer(int capacity) {
        if (capacity == 0) {
            throw std::invalid_argument("capacity is 0");
        }
        maxSize = capacity;
    }

    void add(int item) {
        // Full check before changing anything
        int currentSize = items.size();
        if (currentSize == maxSize) {
            throw std::overflow_error("buffer is full");
        }
        items.push_back(item);
    }

    int popFront() {
        if (items.empty()) {
            throw std::out_of_range("buffer is empty");
        }
        int oldest = items.front();
        items.erase(items.begin());
        return oldest;
    }

    int size() const {
        return items.size();
    }

private:
    int maxSize{0};
    std::vector<int> items{};
};

int main() {
    IntBuffer buf{2};
    buf.add(10);
    buf.add(20);
    try {
        buf.add(30);
    } catch (const std::overflow_error& e) {
        std::cout << "overflow_error, size " << buf.size() << '\n';
    }
    std::cout << buf.popFront() << '\n';
    std::cout << buf.popFront() << '\n';
    try {
        buf.popFront();
    } catch (const std::out_of_range& e) {
        std::cout << "out_of_range\n";
    }
    try {
        IntBuffer zero{0};
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
overflow_error, size 2
10
20
out_of_range
invalid_argument
```
Each method starts with its guard. `items.erase(items.begin())` removes the front item, the oldest one. In lesson 13 you turn this into `BoundedBuffer<T>`.
:::
:::

:::try Guard order: playGame's first line
Write only the guards of `int playGame(std::string pieceType, char startCol, char goalCol)`: throw `invalid_argument` if the type is not "knight" or "bishop", and return 0 if start equals goal. Get the order right so that `playGame("queen", 'a', 'a')` throws. (Return -1 at the end as a placeholder for the search.)
```cpp run
#include <iostream>
#include <stdexcept>
#include <string>

int playGame(std::string pieceType, char startCol, char goalCol) {
    // TODO: two guards, in the right order
    return -1;
}

int main() {
    std::cout << playGame("knight", 'a', 'a') << '\n';
    try {
        playGame("queen", 'a', 'a');
        std::cout << "no throw\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <string>

int playGame(std::string pieceType, char startCol, char goalCol) {
    // Type check first, before any early return
    if (pieceType != "knight" && pieceType != "bishop") {
        throw std::invalid_argument("Invalid type!");
    }

    // Already there
    if (startCol == goalCol) {
        return 0;
    }

    return -1;  // the search goes here (lesson 14)
}

int main() {
    std::cout << playGame("knight", 'a', 'a') << '\n';
    try {
        playGame("queen", 'a', 'a');
        std::cout << "no throw\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
0
invalid_argument
```
Note `&&`, not `||`: the type is bad only when it is not knight **and** not bishop. With `||` every type would throw.
:::
:::

## Cheat sheet

| You want | Write |
|---|---|
| Report a bad input | `throw std::invalid_argument("msg");` |
| Bad index or empty container | `throw std::out_of_range("msg");` |
| Container full | `throw std::overflow_error("msg");` (or what the spec says) |
| File won't open | `throw std::runtime_error("msg");` |
| Sizes don't match, empty average | `throw std::logic_error("msg");` |
| Catch one type | `catch (const std::out_of_range& e)` |
| Read the message | `e.what()` |
| Catch anything | `catch (...)`, always last |

- Header: `#include <stdexcept>`.
- `logic_error` family: invalid_argument, out_of_range, length_error, domain_error.
- `runtime_error` family: overflow_error, underflow_error, range_error.
- Guards first, exact type, right order. Nothing changes before a guard.
- After a throw, the rest of the try block and the rest of each function up the chain are skipped.
- A constructor that throws means the object never exists.
- `v.at(i)` throws `out_of_range`; `v[i]` never checks.
