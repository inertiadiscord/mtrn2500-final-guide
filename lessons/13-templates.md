# Templates

:::idea
A template is code with a blank where the type goes, so one function or class works for `int`, `double`, `std::string` and anything else. The lecturer said you will meet "at least one question asking you to implement a template" in the final, and both sample papers have one (BoundedBuffer, FrequencyTable).
:::

:::analogy
A cookie cutter. You design the shape once, then press it into whatever dough you have: plain, chocolate, ginger. The template is the cutter; `int`, `double` and `std::string` are the doughs; each cookie is a real function the compiler stamps out for that type.
:::

## Step 1: write it for int first

The lecturer's method (Lecture 9.2 and the Week 10 revision): "First implement a regular function or class, then try to convert that into a template." So start with plain `int`:

```cpp run
#include <iostream>

int biggest(int a, int b) {
    if (a < b) {
        return b;
    }
    return a;
}

int main() {
    std::cout << biggest(3, 8) << '\n';
    std::cout << biggest(-2, -9) << '\n';
    return 0;
}
```
```output
8
-2
```

For doubles you would need a second copy with every `int` changed to `double`, and a third for strings. That copy-paste is what templates remove.

## Step 2: turn it into a template

Two edits:

1. Add the line `template <typename T>` above the function. `T` is the blank, a stand-in type name. (`template <class T>` means exactly the same.)
2. Replace the `int`s that are "the type of the data" with `T`.

```cpp run
#include <iostream>
#include <string>

template <typename T>
T biggest(T a, T b) {
    if (a < b) {
        return b;
    }
    return a;
}

int main() {
    std::cout << biggest(3, 8) << '\n';
    std::cout << biggest(2.5, 1.5) << '\n';
    std::string first = "apple";
    std::string second = "banana";
    std::cout << biggest(first, second) << '\n';
    return 0;
}
```
```output
8
2.5
banana
```

The compiler looks at each call, works out what `T` must be (int, double, std::string), and writes that version of the function for you. This is called **instantiation**. The template itself is not a function until it is used.

## Step 3: the three ways to call it

| Call | What happens |
|---|---|
| `print<int>(1)` | you say T = int |
| `print<>(1)` | empty brackets: the compiler works out T from the argument |
| `print(1)` | same, without brackets, like a normal call |
| `print{1}` | **not a function call**: braces are for creating objects |

```cpp run
#include <iostream>
#include <string>

template <typename T>
void print(T var) {
    std::cout << var << '\n';
}

int main() {
    print<int>(123);
    print<std::string>("abc");
    print<>(0.012);
    print('P');
    print(true);
    return 0;
}
```
```output
123
abc
0.012
P
1
```

Working out T from the arguments is called **deduction**. The first three call forms are the Week 10 Kahoot's correct answers.

## Step 4: when deduction fails

With `print(T var1, T var2)`, both arguments must give the **same** T. `print(123, 456.456)` says T is int from the first and double from the second, so it does not compile:

```cpp
print(123, 456.456);
// The error says something like:
// error: no matching function for call to 'print'
// note: deduced conflicting types for parameter 'T'
//       ('int' vs. 'double')
```

Fix it by naming T yourself; the other argument is then converted:

```cpp run
#include <iostream>

template <typename T>
void print(T var1, T var2) {
    std::cout << var1 << " " << var2 << '\n';
}

int main() {
    print(123, 456);              // T = int
    print(123.123, 456.456);      // T = double
    print<int>(123, 456.456);     // T = int: 456.456 becomes 456
    print<double>(123, 456.456);  // T = double: 123 becomes 123.0
    return 0;
}
```
```output
123 456
123.123 456.456
123 456
123 456.456
```

On the `print<int>` line, 456.456 is converted to an int and cut down to 456 (some compilers print a warning about it). That cut is exactly why the output shows `456`.

## Step 5: two type parameters and auto

A template can have several blanks. With two, the arguments may differ. `auto` as the return type lets the compiler work out what comes back.

```cpp run
#include <iostream>

template <typename T, typename U>
auto add(T x, U y) {
    return x + y;
}

int main() {
    std::cout << add(1, 2) << '\n';      // int + int = int
    std::cout << add(1, 2.5) << '\n';    // int + double = double
    std::cout << add(1.5f, 2) << '\n';   // float + int = float
    return 0;
}
```
```output
3
3.5
3.5
```

One condition always applies: **T must support every operation the body uses.** `add(std::string("Leo"), 100)` fails to compile, because a string plus an int has no meaning (Lecture 9.2: "instantiated functions may not always compile").

## Step 6: specialisation, a custom version for one type

Sometimes one type needs different code. A **specialisation** starts with `template <>` and names the exact type. The compiler uses it only when T is **exactly** that type; everything else still uses the general template.

```cpp run
#include <iostream>

template <typename T>
void show(T value) {
    std::cout << "general: " << value << '\n';
}

// Specialisation: only for exactly double
template <>
void show<double>(double value) {
    std::cout << "double version: " << value << '\n';
}

int main() {
    show(1.1);    // double literal
    show(1.1f);   // the f makes it a float, not a double
    show(5);
    return 0;
}
```
```output
double version: 1.1
general: 1.1
general: 5
```

This is the final Week 10 Kahoot question: `1.1f` is a float, so the double specialisation is **not** picked and the general template prints `1.1`.

## Step 7: class templates

Same idea for a class: put `template <typename T>` above it and use `T` for the stored type. When you create an object you must give the type in angle brackets: `Stack<int>`. Keep every member function inside the class body (the lecturer's advice: it dodges the tricky outside-the-class syntax).

```cpp run
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

template <typename T>
class Stack {
public:
    void push(const T& item) {
        items.push_back(item);
    }

    T pop() {
        if (items.empty()) {
            throw std::out_of_range("stack is empty");
        }
        T top = items.back();
        items.pop_back();
        return top;
    }

    int size() const {
        return items.size();
    }

private:
    std::vector<T> items{};
};

int main() {
    Stack<int> numbers{};
    numbers.push(4);
    numbers.push(7);
    std::cout << numbers.pop() << ' ' << numbers.size() << '\n';

    Stack<std::string> words{};
    words.push("MTRN");
    words.push("2500");
    std::cout << words.pop() << words.pop() << '\n';
    return 0;
}
```
```output
7 1
2500MTRN
```

Templates must live in the **header** (`.hpp`), whole: the compiler needs the full body at every place you use a new type, so you cannot hide the body in a `.cpp` (Lecture 9.2).

## Step 8: non-type parameters

A template parameter can also be a **value**, like `int N`. The value must be known when compiling (a constant), and it is often a size.

```cpp run
#include <iostream>

template <typename T, int N>
T addN(T var) {
    return var + N;
}

int main() {
    std::cout << addN<int, 1>(123) << '\n';
    std::cout << addN<double, 2>(0.5) << '\n';
    return 0;
}
```
```output
124
2.5
```

## From the lectures

:::lecture Lecture 9.2: MyArray, a class template with a non-type parameter
`MyArray<T, N>` holds N items of type T in a fixed array, fills them from a brace list (an `std::initializer_list`), and `at()` throws `out_of_range` for a bad index.

```cpp run
#include <initializer_list>
#include <iostream>
#include <stdexcept>
#include <string>

template <typename T, int N>
class MyArray {
public:
    MyArray(std::initializer_list<T> list) {
        int count{0};
        for (const T& elem : list) {
            mData[count] = elem;
            ++count;
        }
    }

    T at(int i) const {
        // check range of i
        if (i < 0 || i >= N) {
            throw std::out_of_range("Index is out of range!");
        }
        return mData[i];
    }

private:
    T mData[N]{};  // C-array of size N and type T
};

int main() {
    MyArray<int, 3> myArray1{10, 20, 30};
    try {
        std::cout << myArray1.at(0) << ' ' << myArray1.at(1) << ' '
                  << myArray1.at(2) << '\n';
        std::cout << myArray1.at(3) << '\n';
    } catch (const std::out_of_range& e) {
        std::cout << e.what() << '\n';
    }

    MyArray<std::string, 4> myArray2{"UNSW", "MTRN2500", "20T3",
                                     "Week 5"};
    std::cout << myArray2.at(1) << '\n';
    return 0;
}
```
```output
10 20 30
Index is out of range!
MTRN2500
```

`T mData[N]` only works because N is a compile-time constant. The revision lecture pointed out this is why the plain (non-template) version of the class was hard to write: a normal `int` member can't size an array.
:::

## How it shows up in the exam

:::exam
- "In the final exam, you probably will encounter **at least one question asking you to implement a template**" (Lecture 9.2). Method: write it for one type, then templatise.
- **Sample 1 Q3** `BoundedBuffer<T>`: a FIFO buffer with a capacity, with `invalid_argument`, `overflow_error` and `out_of_range` guards.
- **Sample 2 Q4** `FrequencyTable<T>`: count items, `mostFrequent()` with a tie rule, and `<<` in ascending order.
- **Final theory sample Q14**: which are valid templates? `template <typename T> T fun(T a)` and `template <class T> T fun(T a)` are valid. `template <T>` and a bare `T fun(T a)` are not.
- **Final theory sample Q15**: for `template <typename T> void print(T var1, T var2)`, the intended correct calls are `print<int>(123, 123)` and `print<double>(123, 123)` (C and D). `print(123)` has too few arguments; `print(123, 456.789)` gives conflicting T. Careful: the printed body uses `var`, which is never declared, so as printed it is a compile error with every compiler. Pick C and D, and check every name in a template body.
:::

### Worked example: Sample 2 Q4, FrequencyTable

**Step A: write it for one type.** The example uses strings, so think "a table of string counts": a `std::map<std::string, int>`, where `record` does `counts[item]++`. A map keeps its keys sorted, which gives the ascending order for `<<` for free, and the smallest key comes first for the tie rule.

**Step B: templatise.** Put `template <typename T>` on top and change `std::string` (the item type) to `T`. The counts stay `int`.

```cpp run
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

template <typename T>
class FrequencyTable {
public:
    FrequencyTable() = default;

    void record(const T& item) {
        counts[item]++;
    }

    int count(const T& item) const {
        if (counts.count(item) == 0) {
            return 0;  // never recorded
        }
        return counts.at(item);
    }

    T mostFrequent() const {
        if (counts.empty()) {
            throw std::logic_error("table is empty");
        }
        // Map is sorted, so start at the smallest item and only
        // swap on a strictly higher count: ties keep the smaller
        T best = counts.begin()->first;
        int bestCount = counts.begin()->second;
        for (auto const& [item, timesSeen] : counts) {
            if (timesSeen > bestCount) {
                best = item;
                bestCount = timesSeen;
            }
        }
        return best;
    }

    void reset() {
        counts.clear();
    }

    friend std::ostream& operator<<(std::ostream& os,
                                    const FrequencyTable<T>& ft) {
        for (auto const& [item, timesSeen] : ft.counts) {
            os << item << ": " << timesSeen << '\n';
        }
        return os;
    }

private:
    std::map<T, int> counts{};  // item -> times recorded
};

int main() {
    FrequencyTable<std::string> ft{};
    ft.record("lidar");
    ft.record("imu");
    ft.record("lidar");
    ft.record("imu");
    std::cout << ft.mostFrequent() << '\n';
    std::cout << ft;
    ft.reset();
    std::cout << ft.count("imu") << '\n';

    FrequencyTable<int> dice{};
    dice.record(6);
    dice.record(3);
    dice.record(6);
    std::cout << dice.mostFrequent() << '\n';
    return 0;
}
```
```output
imu
imu: 2
lidar: 2
0
6
```

Things to notice:

- `count` is `const`, so it can't use `counts[item]` (that would add a missing key). It uses `.count()` and `.at()`.
- `>` (strictly greater) is what makes ties keep the smaller item.
- The spec says "you may assume T supports `<` and `<<`": the map needs `<` to sort, and printing needs `<<`.
- Testing with a second type (`int`) proves the template really is generic.

## Traps

:::trap Forgetting the template line
Every template needs `template <typename T>` directly above it. `T fun(T a)` alone, or `template <T>`, does not compile (theory Q14).
:::

:::trap Missing the type on a class template
`BoundedBuffer buf{2};` does not compile: the compiler can't guess T from a capacity. Always write the type when you create the object, `BoundedBuffer<int> buf{2};`, and inside the class write `FrequencyTable<T>` where the class name is used as a type.
:::

:::trap Putting the body in a .cpp
A template's full body goes in the `.hpp`. If the spec says "implement in BoundedBuffer.hpp", everything goes there.
:::

:::trap Specialisation for the wrong type
`template <> void show<double>(double)` is ignored for a `float` like `1.1f` or for an `int`. It is picked only for exactly `double`.
:::

:::trap Using an operation T doesn't have
If your body uses `<`, `+` or `<<` on T, every T you use must support it. A `std::map<T, int>` or `std::sort` needs `<` on T.
:::

## Practice

:::try One add for every type (Lab 9)
Replace the three `add` overloads with a single function template. The output must stay the same.
```cpp run
#include <iostream>
#include <string>

int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
std::string add(std::string a, std::string b) { return a + b; }

int main() {
    std::cout << add(4, 9) << '\n';
    std::cout << add(4.4, 0.6) << '\n';
    std::cout << add(std::string("abc"), std::string("def")) << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>

template <typename T>
T add(T a, T b) {
    return a + b;
}

int main() {
    std::cout << add(4, 9) << '\n';
    std::cout << add(4.4, 0.6) << '\n';
    std::cout << add(std::string("abc"), std::string("def")) << '\n';
    return 0;
}
```
```output
13
5
abcdef
```
`std::string("abc")` matters: a bare `"abc"` is a C string (a `const char*`), and two of those cannot be added with `+`.
:::
:::

:::try largest of a vector, int first then T
Step 1 is done for you: `largest` works for `std::vector<int>` and throws `invalid_argument` when empty. Turn it into a template so the `double` and `std::string` calls in `main` work too.
```cpp run
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int largest(const std::vector<int>& values) {
    if (values.empty()) {
        throw std::invalid_argument("empty");
    }
    int best = values[0];
    for (int value : values) {
        if (best < value) {
            best = value;
        }
    }
    return best;
}

int main() {
    std::vector<int> ints{4, 9, 2};
    std::cout << largest(ints) << '\n';
    // Uncomment when ready:
    // std::vector<double> doubles{1.5, -3.0};
    // std::cout << largest(doubles) << '\n';
    // std::vector<std::string> names{"kiwi", "apple", "pear"};
    // std::cout << largest(names) << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

template <typename T>
T largest(const std::vector<T>& values) {
    if (values.empty()) {
        throw std::invalid_argument("empty");
    }
    T best = values[0];
    for (const T& value : values) {
        if (best < value) {
            best = value;
        }
    }
    return best;
}

int main() {
    std::vector<int> ints{4, 9, 2};
    std::cout << largest(ints) << '\n';
    std::vector<double> doubles{1.5, -3.0};
    std::cout << largest(doubles) << '\n';
    std::vector<std::string> names{"kiwi", "apple", "pear"};
    std::cout << largest(names) << '\n';
    return 0;
}
```
```output
9
1.5
pear
```
Every `int` that meant "an item" became `T`. The template only uses `<` on T, so any type with `<` works; strings compare alphabetically.
:::
:::

:::try BoundedBuffer template (Sample 1 Q3)
A FIFO buffer with a fixed capacity. Constructor `BoundedBuffer(std::size_t capacity)`: `invalid_argument` if 0. `add(const T& item)`: `overflow_error` if full, without changing the buffer. `T popFront()`: `out_of_range` if empty, else remove and return the oldest. `size()` and `isFull()`. (You wrote the int version in lesson 9.)
```cpp run
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

// TODO: template <typename T> class BoundedBuffer

int main() {
    std::cout << "start\n";
    // Uncomment when ready:
    // BoundedBuffer<int> buf{2};
    // buf.add(10);
    // buf.add(20);
    // std::cout << buf.size() << ", " << buf.isFull() << '\n';
    // std::cout << buf.popFront() << '\n';
    // buf.add(30);
    // std::cout << buf.popFront() << '\n';
    // std::cout << buf.popFront() << '\n';
    // try {
    //     buf.popFront();
    // } catch (const std::out_of_range& e) {
    //     std::cout << "out_of_range\n";
    // }
    return 0;
}
```
:::solution
```cpp run
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

template <typename T>
class BoundedBuffer {
public:
    BoundedBuffer(std::size_t capacity) {
        if (capacity == 0) {
            throw std::invalid_argument("capacity is 0");
        }
        maxCapacity = capacity;
    }

    void add(const T& item) {
        // Full check first so the buffer is not changed
        if (isFull()) {
            throw std::overflow_error("buffer is full");
        }
        items.push_back(item);
    }

    T popFront() {
        if (items.empty()) {
            throw std::out_of_range("buffer is empty");
        }
        T oldest = items.front();
        items.erase(items.begin());
        return oldest;
    }

    std::size_t size() const {
        return items.size();
    }

    bool isFull() const {
        if (items.size() == maxCapacity) {
            return true;
        }
        return false;
    }

private:
    std::vector<T> items{};
    std::size_t maxCapacity{0};
};

int main() {
    std::cout << "start\n";
    BoundedBuffer<int> buf{2};
    buf.add(10);
    buf.add(20);
    std::cout << buf.size() << ", " << buf.isFull() << '\n';
    std::cout << buf.popFront() << '\n';
    buf.add(30);
    std::cout << buf.popFront() << '\n';
    std::cout << buf.popFront() << '\n';
    try {
        buf.popFront();
    } catch (const std::out_of_range& e) {
        std::cout << "out_of_range\n";
    }
    return 0;
}
```
```output
start
2, 1
10
20
30
out_of_range
```
Using `std::size_t` for the capacity (as the spec does) means `items.size() == maxCapacity` compares two unsigned numbers, with no warning. `isFull()` is reused inside `add` so the full rule lives in one place.
:::
:::

## Cheat sheet

```cpp
// Function template
template <typename T>
T biggest(T a, T b) { ... }

// Class template: whole thing in the .hpp
template <typename T>
class Box {
public:
    void put(const T& item) { ... }
private:
    std::vector<T> items{};
};
Box<int> box{};            // type in angle brackets

// Non-type parameter
template <typename T, int N>
class MyArray { T mData[N]{}; };

// Specialisation: exactly this type only
template <>
void show<double>(double value) { ... }
```

- Method: write it for `int` (or the example's type), test it, then add `template <typename T>` and swap the item type for `T`.
- `typename` and `class` mean the same in `template <...>`.
- Calls: `f<int>(1)`, `f<>(1)`, `f(1)` all fine. `f{1}` is not a call.
- Same T twice: `f(1, 2.5)` fails to deduce; write `f<double>(1, 2.5)`.
- Specialisation is only for the exact type: `1.1f` is a float, not a double.
- T must support every operation you use on it (`<`, `+`, `<<`).
- In a class template, the friend `<<` takes `const ClassName<T>&`.
