# Your first C++ program: output, variables, types

:::idea
A C++ program is a list of instructions that starts at `main` and runs from top to bottom. You store values in named boxes called variables, and every box has a type that decides what it can hold.
:::

:::analogy
A variable is like a labelled container in a kitchen. The label is the name (`sugar`), and the shape of the container is the type: a jar for whole things (`int`), a measuring jug for amounts with decimals (`double`), a tiny slot for one letter (`char`). You cannot pour soup into the egg carton.
:::

## Step 1: a program that prints something

Every C++ program needs exactly one function called `main`. When you run the program, the computer starts at the first line inside `main`.

```cpp run
// My first program
#include <iostream>

int main() {
    std::cout << "Hello MTRN2500!\n";
    return 0;
}
```
```output
Hello MTRN2500!
```

Line by line:

- `// My first program` is a **comment**. The compiler ignores everything after `//` on that line. Comments are notes for humans.
- `#include <iostream>` pulls in the input/output tools. Without it, `std::cout` does not exist.
- `int main() { ... }` is the starting point. The curly braces `{ }` hold the code that belongs to `main`.
- `std::cout` means "character output", which is your terminal. The `<<` arrow pushes text into it.
- `"Hello MTRN2500!\n"` is a **string literal**: fixed text written in double quotes. `\n` is the "new line" character.
- `;` ends a statement, like a full stop ends a sentence.
- `return 0;` tells the system "finished with no problems". Zero means success.

You can chain several things into one `std::cout` with more `<<` arrows:

```cpp run
#include <iostream>

int main() {
    std::cout << "Robot " << 7 << " is ready" << '\n';
    std::cout << "Battery: " << 98.5 << " percent\n";
    return 0;
}
```
```output
Robot 7 is ready
Battery: 98.5 percent
```

Text goes in double quotes `"..."`. A single character goes in single quotes, like `'\n'`. Numbers need no quotes at all.

## Step 2: '\n' versus std::endl

There are two ways to end a line. Both are allowed in this course.

```cpp run
#include <iostream>

int main() {
    std::cout << "Line one\n";
    std::cout << "Line two" << '\n';
    std::cout << "Line three" << std::endl;
    return 0;
}
```
```output
Line one
Line two
Line three
```

- `'\n'` (or `\n` inside a string) just adds a new line.
- `std::endl` adds a new line **and** flushes the output, which means it forces the text to appear on screen straight away. Flushing is slower, so `'\n'` is the usual choice. The printed result looks the same.

## Step 3: variables and the five types you need

A **variable** is a named piece of memory that holds a value. You create one by writing its type, then its name, then its starting value.

```cpp run
#include <iostream>
#include <string>

int main() {
    int wheels = 4;               // whole number
    double speed = 0.25;          // number with a decimal point
    char grade = 'A';             // one single character
    bool isMoving = true;         // true or false
    std::string name = "Epuck";   // text

    std::cout << name << " has " << wheels << " wheels\n";
    std::cout << "Speed: " << speed << '\n';
    std::cout << "Grade: " << grade << '\n';
    std::cout << "Moving: " << isMoving << '\n';
    return 0;
}
```
```output
Epuck has 4 wheels
Speed: 0.25
Grade: A
Moving: 1
```

| Type | Holds | Example | Typical size |
|---|---|---|---|
| `int` | whole numbers | `42`, `-7` | 4 bytes |
| `double` | decimals | `3.14`, `-0.5` | 8 bytes |
| `char` | one character | `'a'`, `'7'` | 1 byte |
| `bool` | `true` or `false` | `true` | 1 byte |
| `std::string` | text | `"hello"` | varies |

Notice that `bool` prints as `1` for true and `0` for false. `std::string` needs `#include <string>`. A byte is 8 bits, and `sizeof(int)` is 4 on normal computers.

Variable names can use letters, digits and `_`, but cannot start with a digit, cannot contain a space or `-`, and cannot be a keyword like `return` or `class`. Names are case sensitive: `speed` and `Speed` are two different variables. The course style is camelCase: `leftMotor`, `isMoving`.

## Step 4: arithmetic and the integer division trap

C++ does maths with `+ - * /` and `%`. The big surprise: **an `int` divided by an `int` gives an `int`**. The decimal part is thrown away (cut off, not rounded).

```cpp run
#include <iostream>

int main() {
    std::cout << 15 / 10 << '\n';     // int / int
    std::cout << 7 / 2 << '\n';       // int / int
    std::cout << 7.0 / 2 << '\n';     // double / int
    std::cout << 7 % 2 << '\n';       // remainder
    std::cout << 17 % 5 << '\n';      // remainder
    return 0;
}
```
```output
1
3
3.5
1
2
```

- `15 / 10` is `1`, not `1.5`. Both sides are `int`, so the answer is an `int`.
- If **either** side is a `double`, you get a `double` answer: `7.0 / 2` is `3.5`.
- `%` gives the remainder after division. `17 % 5` is `2` because 17 = 3 x 5 + 2. It only works on whole numbers. `n % 2 == 0` is the classic "is n even?" test.

Storing the answer in a `double` does **not** fix integer division, because the division already happened:

```cpp run
#include <iostream>

int main() {
    int total = 7;
    int count = 2;

    double wrong = total / count;
    double right = static_cast<double>(total) / count;

    std::cout << "wrong: " << wrong << '\n';
    std::cout << "right: " << right << '\n';
    return 0;
}
```
```output
wrong: 3
right: 3.5
```

`static_cast<double>(total)` converts `total` into a `double` before dividing. This is called an **explicit cast** (you asked for the conversion on purpose). Use `static_cast`, not the old C style `(double)total`. Going the other way, `static_cast<int>(3.8)` gives `3`: the decimal part is chopped off.

## Step 5: two ways to give a starting value

You can initialise (give a first value to) a variable with `=` or with curly braces `{}`.

```cpp run
#include <iostream>

int main() {
    int a = 7;       // C style
    int b{7};        // brace (uniform) initialisation
    int c{};         // empty braces: zero
    double d{};      // empty braces: 0.0
    int e = 1.9;     // allowed, but 1.9 is cut to 1

    std::cout << a << ' ' << b << ' ' << c << ' ' << d << '\n';
    std::cout << e << '\n';
    return 0;
}
```
```output
7 7 0 0
1
```

Some compilers print a warning for `int e = 1.9;`, but the program still builds and runs. Braces have one big safety feature: they refuse **narrowing**. Narrowing means squeezing a value into a type that cannot hold it exactly, like a decimal into an `int`. With `=` the compiler quietly chops `1.9` to `1`. With braces it stops you:

```cpp
int e = 1.9;     // compiles, e is 1 (silent loss)
int i{1.5};      // COMPILE ERROR: narrowing double to int
```

Always initialise your variables. `int x;` on its own holds a random leftover value.

### auto: let the compiler pick the type

`auto` tells the compiler to work out the type from the starting value. This is called **type inference**.

```cpp run
#include <iostream>

int main() {
    auto count = 5;        // int
    auto ratio = 2.5;      // double
    auto letter = 'z';     // char
    auto mixed = count + ratio;   // int + double gives double

    std::cout << count << ' ' << ratio << ' ' << letter << '\n';
    std::cout << mixed << '\n';
    return 0;
}
```
```output
5 2.5 z
7.5
```

`auto` still makes a fixed type. Once `count` is an `int`, it stays an `int`.

### const: a value that can never change

Put `const` in front to make a variable read-only. The compiler refuses any later change.

```cpp run
#include <iostream>

int main() {
    const double maxSpeed = 6.28;   // never changes
    double speed = 2.0;

    speed = speed * 2;              // fine, speed is not const
    // maxSpeed = 10.0;             // error: maxSpeed is const

    std::cout << speed << " of " << maxSpeed << '\n';
    return 0;
}
```
```output
4 of 6.28
```

Use `const` for fixed numbers instead of `#define`. A `#define` is blind text replacement: it has no type and ignores scope. The lectures call adding `const` where it fits "a best practice required in this course".

## Step 6: reading input with std::cin

`std::cin` reads from the keyboard (or from the test input on Ed). The `>>` arrow points from `cin` into your variable. It reads one "word" at a time, skipping spaces and new lines.

```cpp run stdin=Leo 21
#include <iostream>
#include <string>

int main() {
    std::string name = "";
    int age = 0;

    std::cin >> name >> age;
    std::cout << "Hi " << name << ", next year you are "
              << age + 1 << '\n';
    return 0;
}
```
```output
Hi Leo, next year you are 22
```

The input `Leo 21` was split at the space: `Leo` went into the string, `21` into the int. The type of the variable decides how the text is read.

## From the lectures

:::lecture Lecture 1.2: std::cin with apples
This is the lecture's apples example, with input `3 1.5` fed in.
```cpp run stdin=3 1.5
#include <iostream>

int main() {
    int numApple{};
    double price{};

    std::cout << "Please input the number of apples and their "
              << "price:\n";
    std::cin >> numApple >> price;

    std::cout << "The number of apples you have input was: "
              << numApple << '\n';
    std::cout << "The price you have input was: " << price << '\n';
    std::cout << "The total cost of the apples was: "
              << numApple * price << '\n';
    return 0;
}
```
```output
Please input the number of apples and their price:
The number of apples you have input was: 3
The price you have input was: 1.5
The total cost of the apples was: 4.5
```
`numApple * price` is `int * double`, so the answer is a `double` (4.5).
:::

:::lecture Lecture 1.1: static_cast instead of a C-style cast
```cpp run
#include <iostream>

int main() {
    int i{1};
    double d{1.1};

    int j{};
    // j = (int)d;          // C-style cast, unsafe, avoid
    j = static_cast<int>(d); // C++ cast, safer, prefer
    std::cout << "i = " << i << '\n';
    std::cout << "d = " << d << '\n';
    std::cout << "j = " << j << '\n';
    return 0;
}
```
```output
i = 1
d = 1.1
j = 1
```
:::

## How it shows up in the exam

:::exam Theory MCQs love these facts
- **Week 10 Kahoot, question 1:** a `double` is set to `15 / 10`, then 1 is subtracted. The answer is `0`, because `15 / 10` is integer division and gives `1`. The lecturer stressed it rounds down (cuts off), not to the nearest.
- **2026 midterm:** `int i{1.5}; ++i;` is a **compilation error** (narrowing inside braces). It is not 2 or 2.5.
- **Midterm theory sample:** `double k {static_cast<int>(i / j)};` with `int i{5}` and `double j{2.0}` is also a narrowing warning/error: an `int` variable going into a `double` with braces.
- **Week 10 Kahoot:** `auto i{...}` from a whole number is an `int`. A `const int` that the code tries to change gives a **compile error**.
- **Lab 1 quiz:** `static_cast<int>(3.8)` is `3`; `auto xyz{x + y + z}` with an `int`, a `double` and a `char` is a `double`; `1var`, `val-1`, `num 1` and `return` are not valid names.
:::

Here is the same idea as a mini exam question. Predict before you reveal.

:::predict
```cpp
int total = 9;
int count = 4;
double average = total / count;
std::cout << average << ' ' << total % count << '\n';
```
???
`2 1`. `total / count` is `int / int`, so it is `2` before it is stored in the `double`. `9 % 4` is the remainder, `1`.
:::

In the coding half, the very first midterm and final questions read numbers with `std::cin` and print exact text. One wrong space or a missing `\n` fails a test, so copy the expected format character for character.

## Traps

:::trap Integer division
`7 / 2` is `3`. If you want `3.5`, make one side a `double` first: `static_cast<double>(7) / 2` or `7.0 / 2`. Putting the answer into a `double` afterwards is too late.
:::

:::trap Braces refuse narrowing
`int i{1.5};` does not compile. `int i = 1.5;` compiles and silently gives `1`. Exam questions ask which one is a "compilation warning/error".
:::

:::trap Single quotes versus double quotes
`'a'` is one `char`. `"a"` is a string. `'ab'` is wrong. Use double quotes for any text longer than one character.
:::

:::trap Forgetting the std:: prefix
Write `std::cout`, `std::cin`, `std::string`. Without `std::` (and without the discouraged `using namespace std;`) the compiler says `cout` was not declared.
:::

:::trap Uninitialised variables
`int count;` holds garbage. Always give a starting value: `int count = 0;` or `int count{};`.
:::

## Practice

:::try Average of three marks
Read three whole-number marks and print their average with the decimal part kept. For input `70 85 90` the output is `Average: 81.6667`.
```cpp run stdin=70 85 90
#include <iostream>

int main() {
    int mark1 = 0;
    int mark2 = 0;
    int mark3 = 0;
    std::cin >> mark1 >> mark2 >> mark3;

    // TODO: work out the average without losing the decimals

    return 0;
}
```
:::solution
```cpp run stdin=70 85 90
#include <iostream>

int main() {
    int mark1 = 0;
    int mark2 = 0;
    int mark3 = 0;
    std::cin >> mark1 >> mark2 >> mark3;

    int total = mark1 + mark2 + mark3;
    double average = static_cast<double>(total) / 3;
    std::cout << "Average: " << average << '\n';
    return 0;
}
```
```output
Average: 81.6667
```
`total / 3` alone would give `81`. Casting `total` to `double` first keeps the decimals. `std::cout` shows 6 significant digits by default, hence `81.6667`.
:::
:::

:::try Minutes and seconds
Read a number of seconds and print it as minutes and seconds. For input `135` print `2 min 15 s`. Use `/` and `%`.
```cpp run stdin=135
#include <iostream>

int main() {
    int totalSeconds = 0;
    std::cin >> totalSeconds;

    // TODO: split into minutes and leftover seconds

    return 0;
}
```
:::solution
```cpp run stdin=135
#include <iostream>

int main() {
    int totalSeconds = 0;
    std::cin >> totalSeconds;

    int minutes = totalSeconds / 60;
    int seconds = totalSeconds % 60;
    std::cout << minutes << " min " << seconds << " s\n";
    return 0;
}
```
```output
2 min 15 s
```
Integer division is useful here: `135 / 60` is `2` whole minutes, and `135 % 60` is the `15` seconds left over.
:::
:::

:::try Fix the battery bug
A robot has `charge` units left out of `capacity`. This program should print `Battery: 75 percent` for input `30 40`, but it prints `Battery: 0 percent`. Find the bug and fix it so the percentage is a `double`.
```cpp run stdin=30 40
#include <iostream>

int main() {
    int charge = 0;
    int capacity = 0;
    std::cin >> charge >> capacity;

    double percent = charge / capacity * 100;
    std::cout << "Battery: " << percent << " percent\n";
    return 0;
}
```
:::solution
```cpp run stdin=30 40
#include <iostream>

int main() {
    int charge = 0;
    int capacity = 0;
    std::cin >> charge >> capacity;

    double fraction = static_cast<double>(charge) / capacity;
    double percent = fraction * 100;
    std::cout << "Battery: " << percent << " percent\n";
    return 0;
}
```
```output
Battery: 75 percent
```
`30 / 40` is integer division, which gives `0`, and `0 * 100` is still `0`. Casting `charge` to `double` first gives `0.75`, then `75`.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| Program starts at `main` | `int main() { ... return 0; }` |
| Print | `std::cout << "x = " << x << '\n';` |
| Read | `std::cin >> a >> b;` (splits at spaces) |
| `'\n'` vs `std::endl` | same output; `endl` also flushes; both allowed |
| int / int | whole number, decimals cut: `15 / 10` is `1` |
| `%` | remainder: `17 % 5` is `2` |
| Cast | `static_cast<double>(x)`, `static_cast<int>(3.8)` is `3` |
| `{}` init | refuses narrowing: `int i{1.5}` will not compile |
| `int c{};` | zero |
| `auto` | type from the value: `auto n = 5;` is `int` |
| `const` | read-only; changing it is a compile error |
| `bool` prints | `1` or `0` |
| Names | no leading digit, no space, no `-`, no keywords |
