# References, const, overloading, namespaces

:::idea
A reference is a second name for a variable that already exists, so a function can change the caller's variable or read a big object without copying it. Add `const` when it should only read, and give several functions the same name when they do the same job for different inputs.
:::

:::analogy
A copy is a photocopy of your notes: scribble on it and your original is untouched. A reference is a nickname: "Alexander" and "Alex" are the same person, so whatever happens to "Alex" happens to Alexander. A const reference is letting a friend read your notes through glass: no copying, and no scribbling.
:::

## Step 1: copies are independent

When you write `int b = a;`, C++ makes a brand-new `int` and copies the value in. After that, the two variables have nothing to do with each other.

```cpp run
#include <iostream>

int main() {
    int a = 10;
    int b = a;      // b is a copy

    b = 99;
    std::cout << "a = " << a << ", b = " << b << '\n';
    return 0;
}
```
```output
a = 10, b = 99
```

## Step 2: references are a second name

Put `&` after the type to make a **reference**. A reference is an **alias**: another name for the same piece of memory. There is only one `int` here, with two names.

```cpp run
#include <iostream>

int main() {
    int a = 10;
    int& nickname = a;   // nickname IS a

    nickname = 99;
    std::cout << "a = " << a << '\n';

    a = 5;
    std::cout << "nickname = " << nickname << '\n';
    return 0;
}
```
```output
a = 99
nickname = 5
```

Two rules about references:

1. A reference **must be initialised** when it is made. `int& r;` on its own is a compile error, because it has to be a name for something.
2. A reference **cannot be reseated**. Once `nickname` means `a`, it means `a` forever. Writing `nickname = other;` does not move the nickname; it copies `other`'s value into `a`.

```cpp run
#include <iostream>

int main() {
    int a = 1;
    int other = 50;
    int& nickname = a;

    nickname = other;   // copies 50 into a, does NOT reseat
    other = 70;

    std::cout << a << ' ' << nickname << ' ' << other << '\n';
    return 0;
}
```
```output
50 50 70
```

After `nickname = other;`, `a` is 50. Changing `other` to 70 afterwards does nothing to `a`, which proves `nickname` still refers to `a`.

:::tip Reading the & symbol
`&` after a type in a declaration (`int& r`, `const std::string& s`) means **reference**. `&` in front of a variable in an expression (`&a`) means **address of**, which you will meet with pointers in lesson 5.
:::

## Step 3: pass by value versus pass by reference

Function parameters follow the same rules. A plain parameter is a copy (**pass by value**). A `&` parameter is a reference to the caller's variable (**pass by reference**).

```cpp run
#include <iostream>

void addOneCopy(int number) {      // gets a copy
    number = number + 1;
}

void addOneReal(int& number) {     // gets the real thing
    number = number + 1;
}

int main() {
    int count = 5;

    addOneCopy(count);
    std::cout << "after copy version: " << count << '\n';

    addOneReal(count);
    std::cout << "after reference version: " << count << '\n';
    return 0;
}
```
```output
after copy version: 5
after reference version: 6
```

Pass by reference is how one function can give back more than one result: the caller passes in variables, and the function fills them.

```cpp run
#include <iostream>

void swapValues(int& first, int& second) {
    int temp = first;
    first = second;
    second = temp;
}

int main() {
    int left = 3;
    int right = 8;
    swapValues(left, right);
    std::cout << left << ' ' << right << '\n';
    return 0;
}
```
```output
8 3
```

Without the two `&`s, the function would swap its own copies and the caller would still see `3 8`.

## Step 4: pass by const reference

Copying a big object such as a long `std::string` or a vector of a million numbers is slow. A **const reference** gives the function the real object with no copy, and `const` promises the function will only read it. If the function tries to change it, the compiler stops it.

```cpp run
#include <iostream>
#include <string>

void printBadge(const std::string& name, int id) {
    // name = "hacked";   // error: name is const
    std::cout << "[" << id << "] " << name << '\n';
}

int main() {
    std::string student = "Alex";
    printBadge(student, 52);
    printBadge("Leo", 1);     // a literal works too
    return 0;
}
```
```output
[52] Alex
[1] Leo
```

The course rules from Lecture 2.2:

| You want to... | Parameter style | Example |
|---|---|---|
| read a small built-in type (`int`, `double`, `char`, `bool`) | by value | `int count` |
| read a class type (`std::string`, vector, your class) | const reference | `const std::string& name` |
| change the caller's variable | reference | `int& count` |

`const std::string& name` and `std::string const& name` mean exactly the same thing. Exam signatures use the first form.

### References in range-for

Range-for has the same choice. `for (int value : values)` gives you a copy of each element. `for (int& value : values)` gives you the real element, so changes stick.

```cpp run
#include <iostream>

int main() {
    int values[5] {};            // five zeros

    for (int value : values) {   // copy: changes are lost
        value = 7;
        std::cout << value << ' ';
    }
    std::cout << "| first is still " << values[0] << '\n';

    for (int& value : values) {  // reference: changes stick
        value = 1;
    }
    for (int value : values) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
7 7 7 7 7 | first is still 0
1 1 1 1 1
```

## Step 5: const, and a preview of const member functions

You saw `const` variables in lesson 1: once set, they cannot change. The same word appears in three places, and all three mean "this will not be changed":

```cpp
const int maxRobots = 4;                 // a constant variable
void show(const std::string& text);      // show will not change text
int getSpeed() const;                    // a member function that
                                         // will not change the object
```

The last one, a `const` at the **end** of a member function, belongs to classes (lesson 4). It promises that calling the function does not change any of the object's data. A `const` object can only call these `const` member functions.

## Step 6: function overloading

**Overloading** means several functions share one name but have different parameter lists. The compiler picks the one whose parameters match the arguments you pass.

```cpp run
#include <iostream>
#include <string>

void describe(int value) {
    std::cout << "int: " << value << '\n';
}

void describe(double value) {
    std::cout << "double: " << value << '\n';
}

void describe(const std::string& value) {
    std::cout << "string: " << value << '\n';
}

void describe(int value, int times) {
    for (int i{0}; i < times; ++i) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}

int main() {
    describe(3);
    describe(3.5);
    describe(std::string("three"));
    describe(3, 4);
    return 0;
}
```
```output
int: 3
double: 3.5
string: three
3 3 3 3
```

What counts as "different":

| Change | Valid overload? |
|---|---|
| different **number** of parameters | yes |
| different parameter **types** | yes |
| different **const-ness** (`int&` vs `const int&`, or a `const` vs non-const member function) | yes |
| different **return type only** | **no**, compile error |
| different parameter **names only** | no, same function |

Const-ness counts. Here a non-const variable picks the `int&` version and a const one picks the `const int&` version:

```cpp run
#include <iostream>

void check(int& value) {
    std::cout << "non-const version, " << value << '\n';
}

void check(const int& value) {
    std::cout << "const version, " << value << '\n';
}

int main() {
    int speed = 3;
    const int limit = 10;
    check(speed);
    check(limit);
    return 0;
}
```
```output
non-const version, 3
const version, 10
```

The call must not be **ambiguous** (have two equally good matches). With only `print(int)` and `print(double)`, the call `print(3L)` (a `long`) is an error, because a `long` converts to both equally well.

## Step 7: namespaces and ::

A **namespace** is a named box for names, so two libraries can both have something called `count` without clashing. You reach inside with the **scope resolution operator** `::`. The standard library lives in the namespace `std`, which is why you write `std::cout`.

```cpp run
#include <iostream>

namespace leftWheel {
    int speed{3};
}

namespace rightWheel {
    int speed{5};
}

int main() {
    std::cout << leftWheel::speed << ' '
              << rightWheel::speed << '\n';
    return 0;
}
```
```output
3 5
```

Namespaces can be nested, and you walk down with `::` each time: `outer::inner::name`.

`using namespace std;` dumps every name in `std` into your code so you can write `cout` without `std::`. The course says **do not do this**. `std` holds thousands of names you have never heard of, and any of them can clash with yours (for example your own `count`, `distance` or `log`). Always write `std::`. Also never use `#include <bits/stdc++.h>`.

## From the lectures

:::lecture Lecture 2.2: pass by value versus pass by reference
The slide's `foo` with a `std::string`, run both ways.
```cpp run
#include <iostream>
#include <string>

std::string fooValue(std::string s) {
    s = s + "1";
    return s;
}

std::string fooReference(std::string& s) {
    s = s + "1";
    return s;
}

int main() {
    std::string str{"MTRN"};
    std::string result{fooValue(str)};
    std::cout << result << ' ' << str << '\n';  // str unchanged

    result = fooReference(str);
    std::cout << result << ' ' << str << '\n';  // str changed
    return 0;
}
```
```output
MTRN1 MTRN
MTRN1 MTRN1
```
:::

:::lecture Lecture 1.2: namespaces with the same name inside
```cpp run
#include <iostream>

namespace mtrn2500 {
    int numLecturers {1};
}

namespace mtrn3100 {
    int numLecturers {2};
}

int main() {
    std::cout << "Number of lecturers in mtrn2500: "
              << mtrn2500::numLecturers << '\n';
    std::cout << "Number of lecturers in mtrn3100: "
              << mtrn3100::numLecturers << '\n';
    return 0;
}
```
```output
Number of lecturers in mtrn2500: 1
Number of lecturers in mtrn3100: 2
```
The lecture then adds `using namespace std;` and a namespace that also contains something called `cout`. The result is "reference to 'cout' is ambiguous", the exact problem `using namespace std;` causes.
:::

## How it shows up in the exam

:::exam References and overloading are guaranteed MCQ material
- **Final theory sample:** `double process(double &a) { ++a; return a; }`, then `double a {}; process(a); std::cout << a;` prints **1**. The return value is ignored, but `a` was passed by reference, so it changed.
- **Midterm theory sample and Lab 2:** "in which statements is `&` a reference?" `double &a {b};` and `void fun(const char &c);` are references. In `int *a {&b};` the `&` takes an address.
- **Lab 2:** references cannot be re-bound once initialised, and must be initialised (`int& r;` fails).
- **2026 midterm:** given `int add(int a, int b)`, the valid overloads are `double add(double a, double b);`, `int add(double a, double b);` and `int add(int a);`. `double add(int a, int b);` differs only in return type (error), and `int Add(int a);` is a different name, not an overload.
- **Week 10 Kahoot:** "this is valid function overloading" (different parameter types) was **true**. The lecturer listed the rules: same name; different types, number, or const versus non-const; return type alone does not count.
- **Week 10 Kahoot and Lab 1:** code with `using namespace std;` is **not** best practice.
- **Week 10 Kahoot:** a `std::array` of zeros looped with `for (auto& elem : arr) { elem = 1; }` ends as all ones. Without the `&` it stays all zeros.
:::

A worked exam-style function: the spec says "implement `void minMax(int a, int b, int c, int& smallest, int& largest)` that stores the smallest and largest of the three numbers".

```cpp run
#include <iostream>

void minMax(int a, int b, int c, int& smallest, int& largest) {
    smallest = a;
    largest = a;
    if (b < smallest) {
        smallest = b;
    }
    if (c < smallest) {
        smallest = c;
    }
    if (b > largest) {
        largest = b;
    }
    if (c > largest) {
        largest = c;
    }
}

int main() {
    int low = 0;
    int high = 0;
    minMax(7, -2, 4, low, high);
    std::cout << low << ' ' << high << '\n';
    return 0;
}
```
```output
-2 7
```

The inputs are small `int`s, so they come by value. The two outputs must reach the caller, so they come by reference.

## Traps

:::trap Forgetting the & when the function must change something
`void reset(int value) { value = 0; }` changes nothing for the caller. The spec words "modifies", "swaps", "updates the given vector" all mean the parameter needs `&`.
:::

:::trap Return type alone is not an overload
`int f(int);` and `double f(int);` together are a compile error. The parameter list must differ.
:::

:::trap A reference cannot be empty or moved
`int& r;` does not compile. `r = other;` copies a value into whatever `r` already refers to; it does not make `r` refer to `other`.
:::

:::trap const on a by-value parameter is not an overload
`void f(int x);` and `void f(const int x);` are the same function, because the copy is private to the function anyway. Const-ness only counts for references, pointers and member functions.
:::

:::trap using namespace std
It compiles, but it is marked as bad practice in MCQs and can cause "ambiguous" errors. Write `std::` every time.
:::

## Practice

:::try Double it in place
Write `void doubleIt(int& number)` that doubles the caller's variable. Then call it twice on `x = 3` and print `12`.
```cpp run
#include <iostream>

// TODO: write doubleIt here

int main() {
    int x = 3;
    // TODO: call doubleIt twice
    std::cout << x << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

void doubleIt(int& number) {
    number = number * 2;
}

int main() {
    int x = 3;
    doubleIt(x);
    doubleIt(x);
    std::cout << x << '\n';
    return 0;
}
```
```output
12
```
The `&` makes `number` another name for `x`, so each call really doubles `x`: 3, then 6, then 12.
:::
:::

:::try Overload area
Write two functions called `area`: `area(double radius)` for a circle (use `3.14159 * r * r`) and `area(double width, double height)` for a rectangle. Print both results.
```cpp run
#include <iostream>

// TODO: two overloads of area

int main() {
    // std::cout << area(2.0) << '\n';        // circle
    // std::cout << area(3.0, 4.0) << '\n';   // rectangle
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

// Circle
double area(double radius) {
    return 3.14159 * radius * radius;
}

// Rectangle
double area(double width, double height) {
    return width * height;
}

int main() {
    std::cout << area(2.0) << '\n';
    std::cout << area(3.0, 4.0) << '\n';
    return 0;
}
```
```output
12.5664
12
```
Same name, different number of parameters, so it is a valid overload. The compiler picks by how many arguments you pass.
:::
:::

:::try Exam style: split a duration
Implement `void splitTime(int totalSeconds, int& hours, int& minutes, int& seconds)`. For input `3725` the program prints `1 2 5` (1 hour, 2 minutes, 5 seconds). The `main` is done for you.
```cpp run stdin=3725
#include <iostream>

void splitTime(int totalSeconds, int& hours, int& minutes,
               int& seconds) {
    // TODO
}

int main() {
    int totalSeconds = 0;
    std::cin >> totalSeconds;
    int hours = 0;
    int minutes = 0;
    int seconds = 0;
    splitTime(totalSeconds, hours, minutes, seconds);
    std::cout << hours << ' ' << minutes << ' ' << seconds << '\n';
    return 0;
}
```
:::solution
```cpp run stdin=3725
#include <iostream>

void splitTime(int totalSeconds, int& hours, int& minutes,
               int& seconds) {
    hours = totalSeconds / 3600;
    int leftover = totalSeconds % 3600;
    minutes = leftover / 60;
    seconds = leftover % 60;
}

int main() {
    int totalSeconds = 0;
    std::cin >> totalSeconds;
    int hours = 0;
    int minutes = 0;
    int seconds = 0;
    splitTime(totalSeconds, hours, minutes, seconds);
    std::cout << hours << ' ' << minutes << ' ' << seconds << '\n';
    return 0;
}
```
```output
1 2 5
```
`3725 / 3600` is 1 hour, leaving `125` seconds; `125 / 60` is 2 minutes, leaving 5. The three outputs come back through references. The final sample's Duration question (Sample 1 Q4) needs exactly this normalising maths.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| Copy | `int b = a;` independent |
| Reference | `int& r = a;` alias, same memory |
| Must initialise | `int& r;` is an error |
| No reseating | `r = other;` copies the value into `a` |
| By value | `void f(int x)` caller unchanged |
| By reference | `void f(int& x)` caller changed |
| By const reference | `void f(const std::string& s)` no copy, read only |
| Range-for by reference | `for (int& x : arr) { x = 1; }` sticks |
| Overload | same name, different number/types/const-ness |
| Not an overload | return type only, or names only |
| Namespace | `name::thing`, nested `a::b::c` |
| Avoid | `using namespace std;`, `bits/stdc++.h` |
