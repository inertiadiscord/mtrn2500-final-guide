# Decisions, loops and functions

:::idea
`if` and `switch` let your program choose between paths, loops let it repeat work, and functions let you name a piece of work so you can reuse it. Almost every exam question is built from these three things.
:::

:::analogy
A recipe has the same three parts. "If the dough is sticky, add flour" is a decision. "Stir 20 times" is a loop. "Make the sauce (see page 12)" is a function: a named mini recipe you can call from anywhere.
:::

## Step 1: if, else if, else

An `if` runs its block only when the condition in brackets is true. `else if` checks another condition, and `else` catches everything left over. Only **one** branch of the chain runs: the first one whose condition is true.

```cpp run stdin=31
#include <iostream>

int main() {
    int temperature = 0;
    std::cin >> temperature;

    if (temperature > 30) {
        std::cout << "Hot\n";
    } else if (temperature > 15) {
        std::cout << "Mild\n";
    } else {
        std::cout << "Cold\n";
    }
    return 0;
}
```
```output
Hot
```

With input `31`, the first test `31 > 30` is true, so it prints `Hot` and skips the rest of the chain, even though `31 > 15` is also true.

The comparison operators are `==` (equal), `!=` (not equal), `<`, `<=`, `>`, `>=`. You join conditions with `&&` (and), `||` (or) and `!` (not). C++ also accepts the words `and`, `or`, `not`, which the lecture slides use.

```cpp run
#include <iostream>

int main() {
    int speed = 4;
    bool obstacleAhead = false;

    if (speed > 0 && obstacleAhead == false) {
        std::cout << "Keep driving\n";
    }
    if (speed == 0 || obstacleAhead) {
        std::cout << "Stop\n";
    }
    return 0;
}
```
```output
Keep driving
```

## Step 2: switch for one value with many cases

A `switch` compares one value (an `int`, `char` or `enum`) against a list of fixed cases. Each case should end with `break`, which jumps out of the switch. `default` runs when no case matches.

```cpp run stdin=r
#include <iostream>

int main() {
    char command = ' ';
    std::cin >> command;

    switch (command) {
        case 'f':
            std::cout << "Forward\n";
            break;
        case 'l':
            std::cout << "Turn left\n";
            break;
        case 'r':
            std::cout << "Turn right\n";
            break;
        default:
            std::cout << "Unknown command\n";
            break;
    }
    return 0;
}
```
```output
Turn right
```

If you forget a `break`, the program "falls through" and also runs the next case's code. That is almost always a bug. You cannot `switch` on a `std::string`; use an `if` chain for text.

## Step 3: while loops

A `while` loop repeats its block **as long as** the condition stays true. It checks the condition before each round.

```cpp run
#include <iostream>

int main() {
    int countdown = 3;
    while (countdown > 0) {
        std::cout << countdown << "...\n";
        countdown = countdown - 1;
    }
    std::cout << "Go!\n";
    return 0;
}
```
```output
3...
2...
1...
Go!
```

A very common pattern reads numbers until the input runs out. `std::cin >> value` is true while it successfully reads a number, and false at the end of the input.

```cpp run stdin=4 8 15 16 23 42
#include <iostream>

int main() {
    int value = 0;
    int total = 0;
    int count = 0;

    while (std::cin >> value) {
        total = total + value;
        count = count + 1;
    }
    std::cout << count << " numbers, total " << total << '\n';
    return 0;
}
```
```output
6 numbers, total 108
```

## Step 4: for loops

A `for` loop packs the three parts of counting into one line: start, keep-going test, and step.

```cpp run
#include <iostream>

int main() {
    for (int i{0}; i < 5; ++i) {
        std::cout << "i is " << i << '\n';
    }
    return 0;
}
```
```output
i is 0
i is 1
i is 2
i is 3
i is 4
```

Read it as: start `i` at `0`; while `i < 5`, run the block; after each round, `++i` (add 1). It runs 5 times, for 0 to 4. `++i` and `i++` both add one; in a loop step they behave the same.

`i` only exists inside the loop. This idea, where a name only lives inside the braces where it was made, is called **scope**.

You can count down or jump by more than one:

```cpp run
#include <iostream>

int main() {
    for (int i{10}; i >= 0; i = i - 5) {
        std::cout << i << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
10 5 0
```

## Step 5: range-for, the easy loop over a collection

When you want every element of a collection in order, a **range-based for loop** is shorter and safer: no index, so no chance of going past the end.

```cpp run
#include <iostream>
#include <string>

int main() {
    int scores[4] {7, 3, 9, 5};   // a plain C array of 4 ints
    for (int score : scores) {
        std::cout << score << ' ';
    }
    std::cout << '\n';

    std::string word = "robot";
    for (char letter : word) {
        std::cout << letter << '-';
    }
    std::cout << '\n';
    return 0;
}
```
```output
7 3 9 5
r-o-b-o-t-
```

Read `for (int score : scores)` as "for each `score` in `scores`". Each round, `score` is a **copy** of the next element. Lesson 3 shows how to change the real elements with `&`, and lesson 6 uses range-for on `std::vector` all the time.

## Step 6: writing your own functions

A **function** is a named block of code. It takes inputs called **parameters**, does some work, and can hand back one value with `return`. The type before the name is the **return type**; `void` means "returns nothing".

```cpp run
#include <iostream>

// Returns the bigger of two numbers
int biggest(int first, int second) {
    if (first > second) {
        return first;
    }
    return second;
}

// Prints a line of stars, returns nothing
void printStars(int count) {
    for (int i{0}; i < count; ++i) {
        std::cout << '*';
    }
    std::cout << '\n';
}

int main() {
    int winner = biggest(12, 30);
    std::cout << "Biggest: " << winner << '\n';
    printStars(5);
    return 0;
}
```
```output
Biggest: 30
*****
```

The values you pass in a call, `12` and `30`, are called **arguments**. They are copied into the parameters `first` and `second`. `return` ends the function straight away.

### Declaration versus definition

The compiler reads top to bottom, so a function must be known before `main` calls it. You can put just the **declaration** (also called a prototype: the first line plus `;`) at the top and the full **definition** (with the body in braces) below.

```cpp run
#include <iostream>

double average(double a, double b);   // declaration: no body

int main() {
    std::cout << average(3.0, 4.0) << '\n';
    return 0;
}

double average(double a, double b) {  // definition: has a body
    double total = a + b;
    return total / 2;
}
```
```output
3.5
```

Rule: a line ending in `;` with no `{ }` body is a declaration. A line with a body is a definition.

## Step 7: default arguments

A **default argument** is a value a parameter uses when the caller leaves it out. Two rules:

1. Defaults must be the **right-most** parameters. Once one parameter has a default, every parameter after it needs one too.
2. Write the default **once**, in the declaration. Do not repeat it in the definition.

```cpp run
#include <iostream>

// Default for factor written once, here
double scale(double value, double factor = 2.0);

int main() {
    std::cout << scale(5.0) << '\n';        // factor uses 2.0
    std::cout << scale(5.0, 10.0) << '\n';  // factor is 10.0
    return 0;
}

double scale(double value, double factor) {  // no default here
    return value * factor;
}
```
```output
10
50
```

```cpp
void foo(int a, int b, int c = 1);       // OK
void foo(int a, int b = 1, int c = 1);   // OK
void foo(int a = 1, int b, int c);       // ERROR: b, c need one
void fun(int x {3}, double y {3.3});     // ERROR: defaults use =
```

## From the lectures

:::lecture Lecture 1.2: default arguments resolved by position
Defaults fill in from the right. `fun2(4)` would not compile because `fun2` only has a default for its last parameter.
```cpp run
#include <iostream>

// Function prototypes: default arguments go here
int fun1(int = 1, int = 2, int = 3);
int fun2(int, int, int = 3);

int main() {
    std::cout << fun1(4, 5, 6) << '\n'; // no default used
    std::cout << fun1(4, 5) << '\n';    // 4, 5, 3(default)
    std::cout << fun1(4) << '\n';       // 4, 2, 3
    std::cout << fun1() << '\n';        // 1, 2, 3
    std::cout << fun2(4, 5, 6) << '\n'; // no default used
    std::cout << fun2(4, 5) << '\n';    // 4, 5, 3(default)
    // std::cout << fun2(4) << '\n';    // error: too few arguments
    return 0;
}

int fun1(int n1, int n2, int n3) {
    // cannot repeat default arguments in the definition
    return n1 + n2 + n3;
}

int fun2(int n1, int n2, int n3) {
    return n1 + n2 + n3;
}
```
```output
15
12
9
6
15
12
```
Notice the declaration can leave out parameter names (`int = 1`). The definition gives them names.
:::

:::lecture Lab 1: FizzBuzz (first 15 numbers)
The lab version goes to 100. The order of the `if` chain matters: test "multiple of 3 and 5" first, or it would never be reached.
```cpp run
#include <iostream>

int main() {
    for (int i{1}; i <= 15; ++i) {
        if (i % 3 == 0 && i % 5 == 0) {
            std::cout << "FizzBuzz\n";
        } else if (i % 3 == 0) {
            std::cout << "Fizz\n";
        } else if (i % 5 == 0) {
            std::cout << "Buzz\n";
        } else {
            std::cout << i << '\n';
        }
    }
    return 0;
}
```
```output
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```
:::

## How it shows up in the exam

:::exam Default arguments and declarations are classic MCQs
- **Midterm theory sample and Lab 1:** "which are valid declarations using default arguments?" Valid: `void fun(int x, double y = 3.3);` and `void fun(int x = 3, double y = 3.3);`. Invalid: `void fun(int x = 3, double y);` (default not at the end) and `void fun(int x {3}, double y {3.3});` (braces are not default syntax).
- **Lab 1:** "which are function definitions?" Only the ones with a `{ }` body.
- **Lab 1:** which `for` loop matches `for (int elem : arr)` over 6 elements? Only `for (int i{0}; i < 6; i++)`. `i <= 6` runs one past the end.
- **2026 midterm coding, Primes:** read `n` with `std::cin`, then print the first `n` primes in reverse order, separated by spaces. That is a loop, a helper function `isPrime`, and careful printing.
:::

Here is a worked mini exam question in the same style. Read the spec, then the solution.

> Read two integers `low` and `high`. Print every prime between them (inclusive), **largest first**, separated by single spaces, then a new line. A prime is only divisible by 1 and itself, and 1 is not prime.

```cpp run stdin=10 30
#include <iostream>

// Returns true if number is prime
bool isPrime(int number) {
    if (number < 2) {
        return false;
    }
    for (int divisor{2}; divisor * divisor <= number; ++divisor) {
        if (number % divisor == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int low = 0;
    int high = 0;
    std::cin >> low >> high;

    bool firstPrinted = false;
    for (int number{high}; number >= low; --number) {
        if (isPrime(number)) {
            if (firstPrinted) {
                std::cout << ' ';
            }
            std::cout << number;
            firstPrinted = true;
        }
    }
    std::cout << '\n';
    return 0;
}
```
```output
29 23 19 17 13 11
```

How it was built: a guard check first (`number < 2` is not prime), then try every divisor up to the square root. Counting the loop **down** from `high` gives "largest first" for free. The `firstPrinted` flag puts a space between numbers but not before the first.

## Traps

:::trap = is not ==
`if (count = 5)` **assigns** 5 and is always true. Comparison is `==`. The compiler may only warn you.
:::

:::trap Missing break in switch
Without `break`, the next case runs too. End every `case` with `break;`.
:::

:::trap Off by one
`for (int i{0}; i <= size; ++i)` runs `size + 1` times and reads past the end of an array. Use `i < size`.
:::

:::trap Defaults in the wrong place
Defaults go on the right-most parameters only, and are written once (in the declaration). Writing them again in the definition is a compile error.
:::

:::trap Calling a function before it is declared
If `main` calls `helper()` and `helper` is defined below `main` with no declaration above, you get "'helper' was not declared in this scope". Add the declaration at the top or move the definition up.
:::

## Practice

:::try Letter grade
Write `char letterGrade(int mark)` that returns `'H'` for 85 and above, `'D'` for 75 to 84, `'C'` for 65 to 74, `'P'` for 50 to 64 and `'F'` below 50. Print the grade for each mark read until the input ends.
```cpp run stdin=91 77 50 12 65
#include <iostream>

char letterGrade(int mark) {
    // TODO: if / else if chain
    return 'F';
}

int main() {
    int mark = 0;
    while (std::cin >> mark) {
        std::cout << mark << ": " << letterGrade(mark) << '\n';
    }
    return 0;
}
```
:::solution
```cpp run stdin=91 77 50 12 65
#include <iostream>

char letterGrade(int mark) {
    if (mark >= 85) {
        return 'H';
    } else if (mark >= 75) {
        return 'D';
    } else if (mark >= 65) {
        return 'C';
    } else if (mark >= 50) {
        return 'P';
    }
    return 'F';
}

int main() {
    int mark = 0;
    while (std::cin >> mark) {
        std::cout << mark << ": " << letterGrade(mark) << '\n';
    }
    return 0;
}
```
```output
91: H
77: D
50: P
12: F
65: C
```
Checking from the top grade down means each `else if` only needs a lower bound: by the time you reach `mark >= 75`, you already know the mark is below 85.
:::
:::

:::try Digit sum
Write `int digitSum(int number)` that adds up the digits of a non-negative number using a `while` loop, `%` and `/`. For `4096` the answer is `19`.
```cpp run stdin=4096
#include <iostream>

int digitSum(int number) {
    int total = 0;
    // TODO: take the last digit with % 10, drop it with / 10
    return total;
}

int main() {
    int number = 0;
    std::cin >> number;
    std::cout << digitSum(number) << '\n';
    return 0;
}
```
:::solution
```cpp run stdin=4096
#include <iostream>

int digitSum(int number) {
    int total = 0;
    while (number > 0) {
        int lastDigit = number % 10;
        total = total + lastDigit;
        number = number / 10;
    }
    return total;
}

int main() {
    int number = 0;
    std::cin >> number;
    std::cout << digitSum(number) << '\n';
    return 0;
}
```
```output
19
```
`4096 % 10` is `6` and `4096 / 10` is `409` (integer division drops the last digit). Repeat until nothing is left: 6 + 9 + 0 + 4 = 19.
:::
:::

:::try Exam style: perfect squares in reverse
Read `n` and print the first `n` perfect squares (1, 4, 9, ...) in **reverse** order, separated by single spaces, with a new line at the end. For input `5` print `25 16 9 4 1`. Write a helper `void printSquaresReversed(int n)`.
```cpp run stdin=5
#include <iostream>

void printSquaresReversed(int n) {
    // TODO
}

int main() {
    int n = 0;
    std::cin >> n;
    printSquaresReversed(n);
    return 0;
}
```
:::solution
```cpp run stdin=5
#include <iostream>

void printSquaresReversed(int n) {
    for (int i{n}; i >= 1; --i) {
        std::cout << i * i;
        if (i > 1) {
            std::cout << ' ';
        }
    }
    std::cout << '\n';
}

int main() {
    int n = 0;
    std::cin >> n;
    printSquaresReversed(n);
    return 0;
}
```
```output
25 16 9 4 1
```
The `n`th square is `n * n`, so counting `i` down from `n` to `1` gives the reverse order directly. The space is printed after every number except the last one (`i == 1`).
:::
:::

## Cheat sheet

| Tool | Shape | Remember |
|---|---|---|
| if chain | `if (...) {} else if (...) {} else {}` | first true branch only |
| switch | `switch (x) { case 1: ... break; default: ... }` | needs `break`; no strings |
| while | `while (condition) { ... }` | `while (std::cin >> x)` reads to the end |
| for | `for (int i{0}; i < n; ++i)` | runs n times, 0 to n-1 |
| range-for | `for (int x : arr)` | `x` is a copy |
| function | `int add(int a, int b) { return a + b; }` | `void` returns nothing |
| declaration | `int add(int a, int b);` | no body, ends in `;` |
| definition | has a `{ }` body | |
| default args | `void f(int a, int b = 1);` | right-most only, written once |
