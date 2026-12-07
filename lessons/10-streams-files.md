# Streams: formatting, files, stringstream

:::idea
A stream is a pipe that carries text in or out of your program. The keyboard, the screen, a file and a string are all streams, and you use the same `>>`, `<<` and `getline` on every one, so learning it once covers file questions, parsing questions and every "print it in this format" line in the exam.
:::

:::analogy
Picture a garden hose with a tap on your end. `std::cout` is a hose to the screen, `std::ofstream` is a hose into a file, `std::stringstream` is a hose into a string. Water (text) flows the same way whichever hose you hold; only where it ends up changes.
:::

## Step 1: cin and cout are streams

`std::cin >> x` pulls the next word from the input stream and turns it into the type of `x`. It skips spaces and newlines between words. `std::cout << x` pushes text out.

```cpp run stdin=3 4
#include <iostream>

int main() {
    int width = 0;
    int height = 0;
    std::cin >> width >> height;
    int area = width * height;
    std::cout << "area = " << area << '\n';
    return 0;
}
```
```output
area = 12
```

The input `3 4` was split at the space: 3 went into `width`, 4 into `height`.

## Step 2: reading numbers in a loop

`std::cin >> value` also gives back the stream, and a stream counts as `true` while it is healthy. So `while (std::cin >> value)` means "keep reading until there is nothing left (or the input is not a number)". This one line is the heart of every "read all the numbers" question.

```cpp run stdin=5 10 15 20
#include <iostream>

int main() {
    int value = 0;
    int count{0};
    int total{0};

    while (std::cin >> value) {
        count++;
        total = total + value;
    }

    std::cout << "read " << count << " numbers, total " << total
              << '\n';
    return 0;
}
```
```output
read 4 numbers, total 50
```

## Step 3: stream condition states

Every stream remembers how its last read went, with four flags:

| Function | True when |
|---|---|
| `good()` | nothing has gone wrong |
| `eof()` | the end of the input was reached |
| `fail()` | a read failed (for example letters when you wanted a number), or hit the end |
| `bad()` | a serious read/write error (rare) |

Once a read fails, every later read fails too, until you call `clear()`. Here a `std::stringstream` stands in for typed input (more on it in Step 7).

```cpp run
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::stringstream input{"12 abc"};
    int number = 0;

    input >> number;
    std::cout << "read " << number << ", fail = " << input.fail()
              << '\n';

    input >> number;  // "abc" is not a number
    std::cout << "fail = " << input.fail() << '\n';

    input.clear();    // reset the flags so we can read again
    std::string word = "";
    input >> word;
    std::cout << "word = " << word << '\n';

    input >> word;    // nothing left
    std::cout << "eof = " << input.eof() << ", good = "
              << input.good() << '\n';
    return 0;
}
```
```output
read 12, fail = 0
fail = 1
word = abc
eof = 1, good = 0
```

`true` and `false` print as `1` and `0`. The Lecture 8.1 Kahoot asked which functions check the condition state: all four (`good`, `eof`, `fail`, `bad`).

## Step 4: getline and its delimiter

`>>` reads one word. `std::getline(stream, text)` reads a whole line, spaces included, up to the newline. It takes an optional third argument, the **delimiter**: the character to stop at instead of the newline. The delimiter is removed from the stream and not stored.

It stops at the delimiter or at the end of the stream, whichever comes first.

```cpp run
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string text = "";

    std::stringstream first{"MTRN+2500"};
    std::getline(first, text);        // default: stop at '\n'
    std::cout << text << '\n';

    std::stringstream second{"MTRN+2500"};
    std::getline(second, text, '+');  // stop at '+'
    std::cout << text << '\n';

    std::stringstream third{"MTRN+2500"};
    std::getline(third, text, '-');   // no '-', so read to the end
    std::cout << text << '\n';
    return 0;
}
```
```output
MTRN+2500
MTRN
MTRN+2500
```

These three answers are exactly the Week 8 and Week 10 Kahoot questions.

## Step 5: the leftover newline trap

`>>` stops **before** the newline and leaves it in the stream. A `getline` straight after it reads that leftover newline and gives you an empty string. Fix it by skipping whitespace first with `std::ws`.

```cpp run
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::stringstream broken{"42\nKynan Smith\n"};
    int age = 0;
    std::string name = "";
    broken >> age;
    std::getline(broken, name);       // reads the leftover '\n'
    std::cout << "broken: [" << name << "]\n";

    std::stringstream fixed{"42\nKynan Smith\n"};
    fixed >> age;
    std::getline(fixed >> std::ws, name);  // skip whitespace first
    std::cout << "fixed: [" << name << "]\n";
    return 0;
}
```
```output
broken: []
fixed: [Kynan Smith]
```

## Step 6: files with ifstream and ofstream

Files work like `cin` and `cout`. You need `#include <fstream>`.

- `std::ofstream out{"name.txt"};` creates (or wipes) the file and opens it for writing. The default mode is `std::ios::out | std::ios::trunc` (trunc means "empty it first").
- `std::ifstream in{"name.txt"};` opens it for reading.
- Always check it opened: `if (!in.is_open())` (or simply `if (!in)`).

This website's runner has no files, so the program writes a file first and then reads it back.

```cpp run
#include <fstream>
#include <iostream>

int main() {
    // Write a file
    std::ofstream out{"temps.txt"};
    out << "21.5 18.0 24.5\n19.2\n";
    out.close();

    // Read it back, number by number
    std::ifstream in{"temps.txt"};
    if (!in.is_open()) {
        std::cout << "could not open\n";
        return 1;
    }
    double reading = 0.0;
    int count{0};
    while (in >> reading) {
        count++;
        std::cout << "reading " << count << ": " << reading << '\n';
    }

    // A file that does not exist fails to open
    std::ifstream missing{"missing.txt"};
    if (!missing.is_open()) {
        std::cout << "missing.txt could not be opened\n";
    }
    return 0;
}
```
```output
reading 1: 21.5
reading 2: 18
reading 3: 24.5
reading 4: 19.2
missing.txt could not be opened
```

`>>` does not care whether numbers are split by spaces or newlines. `18.0` prints as `18` because the default format drops trailing zeros (Step 8).

To read line by line instead, use `while (std::getline(in, line))`. To **add** to the end of a file instead of wiping it, open with `std::ios::app` (append), shown in the lecture example below.

## Step 7: stringstream for parsing

`std::stringstream` (from `<sstream>`) is a stream whose source is a string. Its two big uses:

1. Pull numbers out of a line like `"3.5,-2"`: read a number, read the comma into a `char`, read the next number.
2. Split a string on a character with `getline(ss, part, '-')`.

```cpp run
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // 1. Parse "x,y"
    std::stringstream point{"3.5,-2"};
    double x = 0.0;
    double y = 0.0;
    char comma = ',';
    point >> x >> comma >> y;
    std::cout << "x = " << x << ", y = " << y << '\n';

    // 2. Split on '-'
    std::stringstream code{"UNSW-MTRN-2500"};
    std::string part = "";
    while (std::getline(code, part, '-')) {
        std::cout << "part: " << part << '\n';
    }

    // 3. Build a string with <<, then take it out with .str()
    std::stringstream builder{};
    builder << "speed=" << 2.5 << "m/s";
    std::string message = builder.str();
    std::cout << message << '\n';
    return 0;
}
```
```output
x = 3.5, y = -2
part: UNSW
part: MTRN
part: 2500
speed=2.5m/s
```

`char comma` swallows the comma between the numbers. The `getline` loop stops when the stream runs out, so it handles any number of parts.

## Step 8: formatting with iomanip

Default number printing: **6 significant digits**, trailing zeros dropped, and scientific notation when the exponent is 6 or more, or -5 or less (Lecture 8.1).

Manipulators from `<iomanip>` change that:

| Manipulator | Effect | Sticky? |
|---|---|---|
| `std::setw(n)` | pad the **next** item to width n | No, next item only |
| `std::setfill('0')` | the pad character | Yes |
| `std::left` / `std::right` | which side the padding goes | Yes |
| `std::fixed` | always use a decimal point, no scientific | Yes |
| `std::setprecision(n)` | with `fixed`: n digits after the point; without: n significant digits | Yes |

"Sticky" means it stays set for the rest of the stream until you change it.

```cpp run
#include <iomanip>
#include <iostream>

int main() {
    // Default: 6 significant digits
    std::cout << 123.456789 << '\n';
    std::cout << 1234567.89 << '\n';
    std::cout << 0.00001234567 << '\n';

    // setw only touches the next item
    std::cout << '|' << std::setw(5) << 42 << '|' << 42 << "|\n";

    // setfill and left are sticky
    std::cout << std::setfill('*') << std::left;
    std::cout << '|' << std::setw(5) << 42 << '|' << std::setw(4)
              << 7 << "|\n";
    std::cout << std::setfill(' ') << std::right;

    // fixed + setprecision(2): two digits after the point
    std::cout << std::fixed << std::setprecision(2);
    std::cout << 3.14159 << ' ' << 2.0 << '\n';
    return 0;
}
```
```output
123.457
1.23457e+06
1.23457e-05
|   42|42|
|42***|7***|
3.14 2.00
```

## Step 9: two formats the exam loves

**A list as `[a, b, c]`:** print a comma only before items that are not the first. An empty list prints `[]`.

**Zero-padded time `HH:MM:SS`:** `setfill('0')` once, then `setw(2)` before **every** field, because setw is not sticky.

```cpp run
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> readings{20, 30, 40};
    std::cout << '[';
    for (std::size_t i{0}; i < readings.size(); i++) {
        if (i > 0) {
            std::cout << ", ";
        }
        std::cout << readings[i];
    }
    std::cout << "]\n";

    int hours = 2;
    int minutes = 0;
    int seconds = 5;
    std::cout << std::setfill('0') << std::setw(2) << hours << ':'
              << std::setw(2) << minutes << ':'
              << std::setw(2) << seconds << '\n';
    return 0;
}
```
```output
[20, 30, 40]
02:00:05
```

## From the lectures

:::lecture Lecture 8.1: File I/O example
Write "apple", reopen in append mode and add two more lines, then read it back once character by character with `get` and once line by line with `getline`.

```cpp run
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    std::string filename{"test.txt"};

    // Write (default mode out|trunc wipes the file)
    std::ofstream ofst{filename};
    if (!ofst) {
        throw std::runtime_error("open file for output failed!");
    }
    ofst << "apple" << '\n';
    ofst.close();

    // Write again, appending at the end
    ofst.open(filename, std::ios::out | std::ios::app);
    ofst << "orange" << '\n';
    ofst << "banana" << '\n';
    ofst.close();

    // Read char by char
    std::ifstream ifst{filename};
    char ch{};
    while (ifst.get(ch)) {
        std::cout << ch;
    }
    ifst.close();

    // Read line by line
    ifst.open(filename);
    std::string str{};
    while (std::getline(ifst, str)) {
        std::cout << "line: " << str << '\n';
    }
    ifst.close();
    return 0;
}
```
```output
apple
orange
banana
line: apple
line: orange
line: banana
```

Without `std::ios::app`, the second open would have wiped "apple".
:::

:::lecture Lecture 8.1: stringstream to text with 3 decimal places
```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>

int main() {
    int iNum1{12345};
    double dNum1{67.89};
    std::stringstream sst{};
    sst << iNum1 << '#' << std::fixed << std::setprecision(3)
        << dNum1;
    std::cout << sst.str() << '\n';
    return 0;
}
```
```output
12345#67.890
```
:::

## How it shows up in the exam

:::exam
File and format questions in the sample papers:

- **Sample 1 Q1** tempRange: open a file, `runtime_error` if it fails, read every number with `while (file >> reading)`, return max minus min.
- **Sample 1 Q5** topCommands: each line is `<timestamp> <COMMAND> <status>`, read with `while (file >> timestamp >> command >> status)`.
- **Sample 2 Q3** totalPathLength: `getline` each line, skip blank lines and `#` comments, parse `x,y` with a stringstream.
- **Sample 1 Q4** Duration prints `HH:MM:SS` zero-padded; **Sample 1 Q6** SparseVector and **Sample 2 Q6** MovingWindow print `[a, b, c]`.
- Theory sample: `std::ofstream ofst {"MTRN2500.csv"};` "creates an object for writing data to a file, **and opens the file** for writing".
:::

### Worked example: Sample 2 Q3, totalPathLength

Read waypoints `x,y` from a file, ignore blank lines and lines starting with `#`, and return the total distance travelled from the first to the last. Throw `runtime_error` if the file won't open and `invalid_argument` with fewer than two waypoints.

Plan: open and check; `getline` each line; skip blanks and comments; parse with a stringstream; add the distance from the previous point; count points; check the count at the end.

```cpp run
#include <cmath>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

double totalPathLength(const std::string& fileName) {
    std::ifstream file{fileName};
    if (!file.is_open()) {
        throw std::runtime_error("could not open " + fileName);
    }

    int waypointCount{0};
    double totalLength = 0.0;
    double previousX = 0.0;
    double previousY = 0.0;
    std::string line = "";

    while (std::getline(file, line)) {
        // Skip blank lines and comments
        if (line.empty() || line[0] == '#') {
            continue;
        }

        std::stringstream lineStream{line};
        double x = 0.0;
        double y = 0.0;
        char comma = ',';
        lineStream >> x >> comma >> y;

        // Add the leg from the previous waypoint
        if (waypointCount > 0) {
            double dx = x - previousX;
            double dy = y - previousY;
            totalLength = totalLength + std::sqrt(dx * dx + dy * dy);
        }
        previousX = x;
        previousY = y;
        waypointCount++;
    }

    if (waypointCount < 2) {
        throw std::invalid_argument("need two waypoints");
    }
    return totalLength;
}

int main() {
    // Make the example file from the paper
    std::ofstream out{"path1.txt"};
    out << "# Rover delivery route\n0.0,0.0\n3.0,4.0\n\n3.0,10.0\n";
    out.close();

    std::cout << totalPathLength("path1.txt") << '\n';
    try {
        totalPathLength("nope.txt");
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    return 0;
}
```
```output
11
runtime_error
```

The legs are 5 (a 3-4-5 triangle) and 6, so 11. The checks for blank and `#` lines come before the parse, so they never reach the stringstream.

## Traps

:::trap setw is not sticky
`os << std::setfill('0') << std::setw(2) << h << ':' << m` pads only `h`. Put `std::setw(2)` before every field.
:::

:::trap fixed and setprecision stay on
After `std::cout << std::fixed << std::setprecision(2)`, every later double on that stream prints with 2 decimals. If an example expects `30` and you print `30.00`, you set a sticky manipulator somewhere.
:::

:::trap >> then getline
After `file >> number`, the newline is still waiting. Use `std::getline(file >> std::ws, line)` or read everything with `getline`.
:::

:::trap while (!file.eof())
Looping on `!file.eof()` runs one extra time after the last good read and processes the last value twice. Put the read in the condition: `while (file >> x)` or `while (std::getline(file, line))`.
:::

:::trap Not checking the open
If the spec says "throw if the file cannot be opened", check `if (!file.is_open())` straight after creating the stream, before reading anything.
:::

## Practice

:::try tempRange (Sample 1 Q1)
Finish `tempRange`: throw `runtime_error` if the file won't open, read every number, throw `invalid_argument` if there are fewer than two, and return highest minus lowest. Careful: start lowest and highest from the **first** reading, not 0, or all-negative files break.
```cpp run
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

double tempRange(const std::string& fileName) {
    // TODO
    return 0;
}

int main() {
    std::ofstream one{"temps1.txt"};
    one << "21.5 18.0 24.5 19.2";
    one.close();
    std::ofstream two{"temps2.txt"};
    two << "-5.0 -5.0 -5.0";
    two.close();
    std::ofstream three{"temps3.txt"};
    three << "12.4";
    three.close();

    std::cout << tempRange("temps1.txt") << '\n';
    std::cout << tempRange("temps2.txt") << '\n';
    try {
        tempRange("temps3.txt");
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    try {
        tempRange("missing.txt");
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

double tempRange(const std::string& fileName) {
    std::ifstream file{fileName};
    if (!file.is_open()) {
        throw std::runtime_error("could not open " + fileName);
    }

    int readingCount{0};
    double lowest = 0.0;
    double highest = 0.0;
    double reading = 0.0;
    while (file >> reading) {
        if (readingCount == 0) {
            lowest = reading;
            highest = reading;
        } else if (reading < lowest) {
            lowest = reading;
        } else if (reading > highest) {
            highest = reading;
        }
        readingCount++;
    }

    if (readingCount < 2) {
        throw std::invalid_argument("need two readings");
    }
    double range = highest - lowest;
    return range;
}

int main() {
    std::ofstream one{"temps1.txt"};
    one << "21.5 18.0 24.5 19.2";
    one.close();
    std::ofstream two{"temps2.txt"};
    two << "-5.0 -5.0 -5.0";
    two.close();
    std::ofstream three{"temps3.txt"};
    three << "12.4";
    three.close();

    std::cout << tempRange("temps1.txt") << '\n';
    std::cout << tempRange("temps2.txt") << '\n';
    try {
        tempRange("temps3.txt");
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    try {
        tempRange("missing.txt");
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    return 0;
}
```
```output
6.5
0
invalid_argument
runtime_error
```
The file check comes first, the count check comes after the loop. Starting lowest/highest from the first reading is what makes `-5 -5 -5` give 0.
:::
:::

:::try Loading bar (Lab 8)
Write `std::string loadingBar(int loads)` from Lab 8. For `loads` = 5 it returns six lines: `[     ]   0.00%` up to `[*****] 100.00%`. Each line: `[`, then i stars, then spaces up to width `loads`, then `]`, then the percentage with 2 decimals right-aligned in 7 characters, then `%`. Throw `invalid_argument` if loads is not positive. Hint: build it in a stringstream.
```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

std::string loadingBar(int loads) {
    // TODO
    return "";
}

int main() {
    std::cout << loadingBar(5);
    try {
        loadingBar(-1);
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

std::string loadingBar(int loads) {
    if (loads <= 0) {
        throw std::invalid_argument("loads must be positive");
    }

    std::stringstream bar{};
    bar << std::fixed << std::setprecision(2);
    for (int i{0}; i <= loads; i++) {
        bar << '[';
        for (int j{0}; j < loads; j++) {
            if (j < i) {
                bar << '*';
            } else {
                bar << ' ';
            }
        }
        bar << ']';

        double percent = i * 100.0 / loads;
        bar << std::setw(7) << percent << "%\n";
    }
    return bar.str();
}

int main() {
    std::cout << loadingBar(5);
    try {
        loadingBar(-1);
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
[     ]   0.00%
[*    ]  20.00%
[**   ]  40.00%
[***  ]  60.00%
[**** ]  80.00%
[*****] 100.00%
invalid_argument
```
`fixed` and `setprecision(2)` are sticky, so they are set once. `setw(7)` is not, so it sits inside the loop. `100.0` (not `100`) makes the division a double division.
:::
:::

:::try HH:MM:SS from seconds
Write `std::string formatTime(int totalSeconds)` that returns the time as zero-padded `HH:MM:SS`. 7505 seconds is `02:05:05`.
```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

std::string formatTime(int totalSeconds) {
    // TODO
    return "";
}

int main() {
    std::cout << formatTime(7505) << '\n';
    std::cout << formatTime(59) << '\n';
    std::cout << formatTime(36000) << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

std::string formatTime(int totalSeconds) {
    int hours = totalSeconds / 3600;
    int minutes = (totalSeconds % 3600) / 60;
    int seconds = totalSeconds % 60;

    std::stringstream text{};
    text << std::setfill('0') << std::setw(2) << hours << ':'
         << std::setw(2) << minutes << ':'
         << std::setw(2) << seconds;
    return text.str();
}

int main() {
    std::cout << formatTime(7505) << '\n';
    std::cout << formatTime(59) << '\n';
    std::cout << formatTime(36000) << '\n';
    return 0;
}
```
```output
02:05:05
00:00:59
10:00:00
```
`/ 3600` gives whole hours, `% 3600` is what is left over, and `/ 60` of that is the minutes. The same three lines normalise Sample 1 Q4's Duration.
:::
:::

## Cheat sheet

| Task | Code |
|---|---|
| Read all numbers | `while (file >> value) { ... }` |
| Read all lines | `while (std::getline(file, line)) { ... }` |
| Split on a char | `while (std::getline(ss, part, ',')) { ... }` |
| Parse `x,y` | `ss >> x >> comma >> y;` (`char comma`) |
| Open to read, check | `std::ifstream file{name}; if (!file.is_open()) { throw ...; }` |
| Write (wipes file) | `std::ofstream out{name};` mode `out \| trunc` |
| Append | `std::ofstream out{name, std::ios::app};` |
| Skip leftover newline | `std::getline(file >> std::ws, line);` |
| 2 decimals | `os << std::fixed << std::setprecision(2) << x;` |
| Zero pad to 2 | `os << std::setfill('0') << std::setw(2) << n;` |
| Build a string | `std::stringstream ss; ss << ...; ss.str()` |

- Headers: `<iostream>`, `<fstream>`, `<sstream>`, `<iomanip>`, `<string>`.
- setw: next item only. setfill, fixed, setprecision, left: sticky.
- Default: 6 significant digits; scientific when the exponent is >= 6 or <= -5 (`1234567.89` prints `1.23457e+06`).
- getline stops at the delimiter or the end of the stream; the delimiter is thrown away.
- States: `good() eof() fail() bad()`, reset with `clear()`.
