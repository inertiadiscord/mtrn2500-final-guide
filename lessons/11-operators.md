# Operator overloading

:::idea
An operator like `+`, `==` or `<<` is just a function with a funny name. Writing your own version lets your class be added, compared and printed like an `int`, and about half the coding questions in the samples ask for exactly that.
:::

:::analogy
A nickname. `a + b` is a nickname for the call `operator+(a, b)`, the same way "Kyn" is a nickname for "Kynan". When you overload `+`, you are just writing the function that the nickname points to.
:::

## Step 1: an operator is a function

You have used overloaded operators since week 1: `std::string` defines `+=` so that `a += "2500"` glues text on. You can write the same thing for your own class. The function name is the word `operator` followed by the symbol.

Our tiny class for this lesson is `Metres`, a distance that holds an int.

```cpp run
#include <iostream>

class Metres {
public:
    Metres(int startValue) {
        value = startValue;
    }

    int getValue() const {
        return value;
    }

    // a += b changes a, then returns a itself
    Metres& operator+=(const Metres& other) {
        value = value + other.value;
        return *this;
    }

private:
    int value{0};
};

int main() {
    Metres total{10};
    Metres step{3};

    total += step;            // the nice way to call it
    total.operator+=(step);   // exactly the same call, written out

    std::cout << total.getValue() << '\n';
    return 0;
}
```
```output
16
```

Line by line:

- `Metres& operator+=(const Metres& other)` is a member function named `operator+=`. The left side (`total`) is the object it runs on; the right side arrives as `other`.
- `*this` means "the object I am running on". Returning it **by reference** (`Metres&`) hands back `total` itself, not a copy, so `(a += b) += c` keeps changing `a`.
- `total.operator+=(step)` proves it is a plain function call.

## Step 2: + builds a new object

`+` must **not** change either side: `a + b` makes a brand new value. So it returns by value (no `&`), and it is a `const` member, or a non-member that takes both sides by `const&`. The simplest way to write it is to reuse `+=`.

```cpp run
#include <iostream>

class Metres {
public:
    Metres(int startValue) {
        value = startValue;
    }

    int getValue() const {
        return value;
    }

    Metres& operator+=(const Metres& other) {
        value = value + other.value;
        return *this;
    }

private:
    int value{0};
};

// Non-member: both sides come in as parameters
Metres operator+(const Metres& left, const Metres& right) {
    Metres result = left;   // copy the left side
    result += right;        // reuse +=
    return result;          // a new object, by value
}

int main() {
    Metres a{10};
    Metres b{5};
    Metres c = a + b;
    std::cout << c.getValue() << ' ' << a.getValue() << ' '
              << b.getValue() << '\n';
    return 0;
}
```
```output
15 10 5
```

`a` and `b` are unchanged. The sample solutions also write `+` as a `const` member: `Metres operator+(const Metres& other) const { ... }`. Both are fine; the `const` after the brackets promises the left side is not changed.

## Step 3: == and < return bool

Comparison operators look at both sides and return `bool`. Make them `const` and take the other side by `const&`. Once `<` exists, `std::sort` can sort your objects, because sort uses `<`.

```cpp run
#include <algorithm>
#include <iostream>
#include <vector>

class Metres {
public:
    Metres(int startValue) {
        value = startValue;
    }

    int getValue() const {
        return value;
    }

    bool operator==(const Metres& other) const {
        if (value == other.value) {
            return true;
        }
        return false;
    }

    bool operator<(const Metres& other) const {
        if (value < other.value) {
            return true;
        }
        return false;
    }

private:
    int value{0};
};

int main() {
    Metres a{4};
    Metres b{9};
    std::cout << (a == b) << ' ' << (a < b) << ' '
              << (a == Metres{4}) << '\n';

    std::vector<Metres> legs{Metres{7}, Metres{2}, Metres{5}};
    std::sort(legs.begin(), legs.end());
    for (const Metres& leg : legs) {
        std::cout << "leg " << leg.getValue() << '\n';
    }
    return 0;
}
```
```output
0 1 1
leg 2
leg 5
leg 7
```

Wrap comparisons in brackets when printing: `std::cout << (a == b)`. Without them, `<<` grabs `a` first and the line will not compile.

## Step 4: << for printing

To write `std::cout << distance`, the left side is a `std::ostream`, a class you can't edit. So `<<` must be a **non-member**. Its shape is always the same:

```cpp
std::ostream& operator<<(std::ostream& os, const Metres& m) {
    os << m.getValue() << "m";   // write to os, not std::cout
    return os;                    // return os so chaining works
}
```

To read private members directly, declare it a `friend` inside the class. A **friend** is a non-member function that is allowed to see private members.

```cpp run
#include <iostream>
#include <sstream>

class Metres {
public:
    Metres(int startValue) {
        value = startValue;
    }

    // Friend: not a member, but may read value
    friend std::ostream& operator<<(std::ostream& os,
                                    const Metres& m) {
        os << m.value << "m";
        return os;
    }

private:
    int value{0};
};

int main() {
    Metres a{3};
    Metres b{8};
    std::cout << a << " and " << b << '\n';   // chaining

    // os can be any output stream, not just the screen
    std::stringstream text{};
    text << a;
    std::cout << "saved: " << text.str() << '\n';
    return 0;
}
```
```output
3m and 8m
saved: 3m
```

`std::cout << a << " and "` works because `std::cout << a` hands back `std::cout` (the `return os;`), and the next `<<` carries on with it.

:::trap Write to os, not std::cout
The lecturer called this out in Lecture 8.2 as a mistake students make "particularly in the exams": writing `std::cout << m.value` inside `operator<<`. It looks fine on screen, but the marker may print into a file or string stream, and your text goes to the wrong place.
:::

## Step 5: member, non-member or friend?

| Kind | How it looks | Sees private members? |
|---|---|---|
| Member | `Metres& operator+=(const Metres& other)` inside the class | Yes |
| Normal non-member | `Metres operator+(const Metres& a, const Metres& b)` outside | No, use getters |
| Friend non-member | `friend ... operator<<(...)` declared inside the class | Yes |
| "Friend member" | does not exist | |

A friend is never a member, so "friend member function" is the wrong option in the theory question "which are possible ways to implement operator overloading" (answer: member, normal non-member, friend non-member).

Rules from Lecture 8.2:

- **Must be members:** `=`, `[]`, `()`, `->`.
- **Cannot be overloaded at all:** `::` `.` `.*` `?:`.
- You cannot invent new operators (`**`, `@`, `<>`), and you cannot change precedence or how many operands an operator takes.
- Changes its left side and you own the class (`+=`, `-=`, `++`): member. Does not change either side (`+`, `-`, `==`, `<`): member with `const` or non-member. Left side is a stream (`<<`): non-member, usually friend.

## Step 6: ++ and --, prefix and postfix

`++c` (prefix) and `c++` (postfix) are two different functions. C++ tells them apart with a dummy `int` parameter on the postfix one. The `int` is never used; it is only a marker.

- Prefix `++c`: change, then return the changed object by reference.
- Postfix `c++`: save a copy of the old value, change, return the old copy by value.

```cpp run
#include <iostream>

class Counter {
public:
    int getCount() const {
        return count;
    }

    // Prefix: ++c
    Counter& operator++() {
        count = count + 1;
        return *this;
    }

    // Postfix: c++ (the int is only a marker)
    Counter operator++(int) {
        Counter old = *this;
        count = count + 1;
        return old;
    }

    // Prefix: --c
    Counter& operator--() {
        count = count - 1;
        return *this;
    }

private:
    int count{0};
};

int main() {
    Counter c{};
    Counter before = c++;   // before gets the OLD value
    std::cout << before.getCount() << ' ' << c.getCount() << '\n';

    Counter after = ++c;    // after gets the NEW value
    std::cout << after.getCount() << ' ' << c.getCount() << '\n';

    --c;
    std::cout << c.getCount() << '\n';
    return 0;
}
```
```output
0 1
2 2
1
```

## Step 7: [] and unary minus

`[]` must be a member. Write **two** versions: a non-const one returning a reference (so `r[0] = 5` can change the element) and a `const` one for const objects. Unary minus (`-m`) takes no parameter, because the only operand is the object itself.

```cpp run
#include <iostream>
#include <vector>

class Readings {
public:
    void add(int value) {
        values.push_back(value);
    }

    // Non-const: lets you change the element
    int& operator[](int index) {
        return values[index];
    }

    // Const: for const objects, read only
    int operator[](int index) const {
        return values[index];
    }

    // Unary minus: a new Readings with every value negated
    Readings operator-() const {
        Readings flipped{};
        for (int value : values) {
            flipped.add(-value);
        }
        return flipped;
    }

private:
    std::vector<int> values{};
};

int main() {
    Readings r{};
    r.add(4);
    r.add(9);
    r[0] = 5;                       // non-const version
    const Readings& view = r;
    std::cout << view[0] << ' ' << view[1] << '\n';  // const version

    Readings negative = -r;
    std::cout << negative[0] << ' ' << negative[1] << '\n';
    return 0;
}
```
```output
5 9
-5 -9
```

## From the lectures

:::lecture Lecture 8.2: NewInt (Examples 1, 4 and 5)
`NewInt` behaves like an int but keeps only the last digit. The lecture builds `+=` as a member, `+` and `<<` as friend non-members, and both kinds of `++`. Here they are in one program.

```cpp run
#include <iostream>

class NewInt {
public:
    NewInt(int num) : mInt{num % mMod} {}
    int getInt() const { return mInt; }

    // Example 1: binary operator as member function
    NewInt& operator+=(const NewInt& rhs) {
        mInt += rhs.mInt;
        mInt = mInt % mMod;
        return *this;
    }

    // Example 5: prefix and postfix as member functions
    NewInt& operator++() {
        ++mInt;
        mInt = mInt % mMod;
        return *this;
    }
    NewInt operator++(int) {
        NewInt old{*this};
        ++mInt;
        mInt = mInt % mMod;
        return old;
    }

    // Example 4: friend non-member functions
    friend NewInt operator+(const NewInt& lhs, const NewInt& rhs);
    friend std::ostream& operator<<(std::ostream& os,
                                    const NewInt& rhs);

private:
    static const int mMod{10};
    int mInt{};
};

NewInt operator+(const NewInt& lhs, const NewInt& rhs) {
    return NewInt{lhs.mInt + rhs.mInt};
}

std::ostream& operator<<(std::ostream& os, const NewInt& rhs) {
    os << rhs.mInt;
    return os;
}

int main() {
    NewInt newInt1{24};   // 4
    NewInt newInt2{37};   // 7
    NewInt newInt3{newInt1 + newInt2};
    std::cout << newInt1 << " + " << newInt2 << " = " << newInt3
              << ".\n";

    newInt1 += newInt2;
    std::cout << "newInt1: " << newInt1.getInt() << '\n';

    NewInt newInt4{49};
    ++newInt4;
    std::cout << "The result is " << newInt4.getInt() << ".\n";
    newInt4++;
    std::cout << "The result is " << newInt4.getInt() << ".\n";
    return 0;
}
```
```output
4 + 7 = 1.
newInt1: 1
The result is 0.
The result is 1.
```

Note the `friend` keyword appears only on the declarations inside the class, not on the definitions outside.
:::

## How it shows up in the exam

:::exam
Operators are in most of the class questions:

- **Sample 2 Q2** Vec2D: `+`, `-`, `==`, `<<` printing `(x, y)`.
- **Sample 1 Q4** Duration: `+`, `==`, `<`, `<<` printing `HH:MM:SS`.
- **Sample 1 Q6** SparseVector: `+`, `*` (dot product returning int), `==`, `<<` printing `[0, 3, 0]`.
- **Sample 2 Q6** MovingWindow: `+=` returning `MovingWindow&`, prefix `--` returning `MovingWindow&`, `==`, `<<`.
- **Sample 2 Q4** FrequencyTable and **Q7** Handbook: `<<`, and `+` / `==` on the Handbook.
- Spec line to notice: "Overloaded operators should follow standard C++ conventions for return types and const-correctness." That means the shapes in the cheat sheet below.
:::

### Worked example: Sample 1 Q4, Duration

Spec: `Duration(int hours, int minutes, int seconds)` throws `invalid_argument` if any part is negative and normalises (1h 59m 75s becomes 2h 0m 15s). `totalSeconds()`. `+` returns a new normalised Duration. `==` and `<` compare total time. `<<` prints `HH:MM:SS` zero-padded and supports chaining.

Plan: normalise once, in the constructor, by turning everything into seconds and splitting back. Then every operator can lean on `totalSeconds()`.

```cpp run
#include <iomanip>
#include <iostream>
#include <stdexcept>

class Duration {
public:
    Duration(int hours, int minutes, int seconds) {
        if (hours < 0 || minutes < 0 || seconds < 0) {
            throw std::invalid_argument("negative part");
        }
        // Normalise through total seconds
        int total = hours * 3600 + minutes * 60 + seconds;
        hrs = total / 3600;
        mins = (total % 3600) / 60;
        secs = total % 60;
    }

    int totalSeconds() const {
        int total = hrs * 3600 + mins * 60 + secs;
        return total;
    }

    Duration operator+(const Duration& other) const {
        int sum = totalSeconds() + other.totalSeconds();
        return Duration{0, 0, sum};  // constructor normalises
    }

    bool operator==(const Duration& other) const {
        if (totalSeconds() == other.totalSeconds()) {
            return true;
        }
        return false;
    }

    bool operator<(const Duration& other) const {
        if (totalSeconds() < other.totalSeconds()) {
            return true;
        }
        return false;
    }

    friend std::ostream& operator<<(std::ostream& os,
                                    const Duration& d) {
        os << std::setfill('0') << std::setw(2) << d.hrs << ':'
           << std::setw(2) << d.mins << ':'
           << std::setw(2) << d.secs;
        os << std::setfill(' ');  // put the fill back
        return os;
    }

private:
    int hrs{0};
    int mins{0};
    int secs{0};
};

int main() {
    Duration d1{1, 59, 75};
    Duration d2{0, 45, 50};
    Duration sum{d1 + d2};
    std::cout << d1 << " + " << d2 << " = " << sum << '\n';
    std::cout << (d2 < d1) << ", " << (d1 == Duration{2, 0, 15})
              << '\n';
    return 0;
}
```
```output
02:00:15 + 00:45:50 = 02:46:05
1, 1
```

Every operator that does not change the object is `const`, so they all work on `const Duration&` too.

## Traps

:::trap Missing return os
`operator<<` must end with `return os;`. Without it, chaining like `std::cout << d1 << " + "` breaks (and the compiler may only warn).
:::

:::trap Comparisons without const
If `operator==` is not marked `const`, it fails as soon as the marker compares two `const` objects, or calls it inside another const function. Write `bool operator==(const T& other) const`.
:::

:::trap += returning a copy
`Metres operator+=(...)` (no `&`) returns a copy, so chaining changes the copy. The convention is `T& operator+=(...)` with `return *this;`. The same goes for prefix `++` and `--`.
:::

:::trap Postfix without the int
`T operator++()` is the prefix one. Postfix needs the dummy: `T operator++(int)`. Mixing them up means `c++` won't compile or does the wrong thing.
:::

:::trap + changing the left side
`a + b` must leave `a` alone. If your `+` does `value = value + other.value`, then `a` changes. Build a new object and return it.
:::

## Practice

:::try Vec2D (Sample 2 Q2)
Add `dot`, `+`, `-`, `==` and `<<` to `Vec2D`. `<<` prints `(x, y)`.
```cpp run
#include <iostream>

class Vec2D {
public:
    Vec2D(int x, int y) {
        xValue = x;
        yValue = y;
    }

    int getX() const { return xValue; }
    int getY() const { return yValue; }

    // TODO: dot, +, -, ==, <<

private:
    int xValue{0};
    int yValue{0};
};

int main() {
    Vec2D a{3, -4};
    Vec2D b{1, 2};
    std::cout << a.getX() << '\n';
    // Uncomment when ready:
    // std::cout << (a + b) << '\n';
    // std::cout << (a - b) << '\n';
    // std::cout << a.dot(b) << '\n';
    // std::cout << (a == Vec2D{3, -4}) << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class Vec2D {
public:
    Vec2D(int x, int y) {
        xValue = x;
        yValue = y;
    }

    int getX() const { return xValue; }
    int getY() const { return yValue; }

    int dot(const Vec2D& other) const {
        int result = xValue * other.xValue + yValue * other.yValue;
        return result;
    }

    Vec2D operator+(const Vec2D& other) const {
        return Vec2D{xValue + other.xValue, yValue + other.yValue};
    }

    Vec2D operator-(const Vec2D& other) const {
        return Vec2D{xValue - other.xValue, yValue - other.yValue};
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
    Vec2D b{1, 2};
    std::cout << (a + b) << '\n';
    std::cout << (a - b) << '\n';
    std::cout << a.dot(b) << '\n';
    std::cout << (a == Vec2D{3, -4}) << '\n';
    return 0;
}
```
```output
(4, -2)
(2, -6)
-5
1
```
Inside a member function you can read `other.xValue` even though it is private: private means private to the class, not to one object.
:::
:::

:::try MovingWindow operators (Sample 2 Q6)
The window keeps at most `windowSize` readings (oldest dropped first). Add: `+=` (same as `add`, returns `MovingWindow&`), prefix `--` (drops the oldest, does nothing if empty, returns `MovingWindow&`), `==` (same size and same readings in order), and `<<` printing `[20, 30, 40]` or `[]`.
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

class MovingWindow {
public:
    MovingWindow(int windowSize) {
        if (windowSize <= 0) {
            throw std::invalid_argument("size must be positive");
        }
        maxSize = windowSize;
    }

    void add(int value) {
        int currentCount = readings.size();
        if (currentCount == maxSize) {
            readings.erase(readings.begin());
        }
        readings.push_back(value);
    }

    // TODO: +=, prefix --, ==, <<

private:
    int maxSize{0};
    std::vector<int> readings{};
};

int main() {
    MovingWindow w{3};
    w.add(10);
    // Uncomment when ready:
    // w += 20;
    // w += 30;
    // w += 40;
    // std::cout << w << '\n';
    // --w;
    // std::cout << w << '\n';
    // MovingWindow other{3};
    // other += 30;
    // other += 40;
    // std::cout << (w == other) << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

class MovingWindow {
public:
    MovingWindow(int windowSize) {
        if (windowSize <= 0) {
            throw std::invalid_argument("size must be positive");
        }
        maxSize = windowSize;
    }

    void add(int value) {
        int currentCount = readings.size();
        if (currentCount == maxSize) {
            readings.erase(readings.begin());
        }
        readings.push_back(value);
    }

    MovingWindow& operator+=(int val) {
        add(val);
        return *this;
    }

    MovingWindow& operator--() {
        if (!readings.empty()) {
            readings.erase(readings.begin());
        }
        return *this;
    }

    bool operator==(const MovingWindow& other) const {
        if (maxSize == other.maxSize && readings == other.readings) {
            return true;
        }
        return false;
    }

    friend std::ostream& operator<<(std::ostream& os,
                                    const MovingWindow& w) {
        os << '[';
        for (std::size_t i{0}; i < w.readings.size(); i++) {
            if (i > 0) {
                os << ", ";
            }
            os << w.readings[i];
        }
        os << ']';
        return os;
    }

private:
    int maxSize{0};
    std::vector<int> readings{};
};

int main() {
    MovingWindow w{3};
    w.add(10);
    w += 20;
    w += 30;
    w += 40;
    std::cout << w << '\n';
    --w;
    std::cout << w << '\n';
    MovingWindow other{3};
    other += 30;
    other += 40;
    std::cout << (w == other) << '\n';
    return 0;
}
```
```output
[20, 30, 40]
[30, 40]
1
```
`+=` reuses `add`, so the "drop the oldest" rule lives in one place. Two vectors compare with `==` element by element, in order, which is exactly what the spec asks.
:::
:::

## Cheat sheet

| Operator | Shape (inside the class) | Returns |
|---|---|---|
| `+=` `-=` | `T& operator+=(const T& other)` | `*this` by reference |
| `+` `-` `*` | `T operator+(const T& other) const` | a new T by value |
| `==` `<` | `bool operator==(const T& other) const` | bool |
| `<<` | `friend std::ostream& operator<<(std::ostream& os, const T& t)` | `os` |
| `++x` | `T& operator++()` | `*this` |
| `x++` | `T operator++(int)` | copy of the old value |
| `[]` | `U& operator[](int i)` and `U operator[](int i) const` | element |
| `-x` | `T operator-() const` | a new T |

- An operator is a function: `a + b` is `operator+(a, b)` or `a.operator+(b)`.
- Ways to write one: member, normal non-member, friend non-member. No "friend member".
- Must be members: `=` `[]` `()` `->`. Can't overload: `::` `.` `.*` `?:`.
- Inside `<<`: write to `os`, never `std::cout`, and `return os;`.
- Print comparisons in brackets: `std::cout << (a == b);`
