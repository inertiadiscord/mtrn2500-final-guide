# enum class, vector, array, map, set, string

:::idea
An `enum class` gives names to a small fixed set of options, and the standard library containers store many values for you: `std::vector` (a list that grows), `std::array` (a fixed-size list), `std::map` (look up a value by a key), `std::set` (unique sorted values). Picking the right one turns a long exam question into a few lines.
:::

:::analogy
A vector is a train you can add carriages to. An array is a carton of exactly 12 eggs: never 13. A map is a phone book: you look up a name (the key) to get a number (the value), and the book is always in alphabetical order. A set is a guest list: each name appears once, sorted.
:::

## Step 1: enum and enum class

An **enumeration** is a type whose values are a list of names you choose. Behind the scenes each name is a whole number, counting up from 0 unless you say otherwise.

```cpp run
#include <iostream>

enum class Direction {Up, Down, Left, Right};

int main() {
    Direction heading = Direction::Left;

    if (heading == Direction::Left) {
        std::cout << "Turning left\n";
    }
    std::cout << static_cast<int>(heading) << '\n';
    std::cout << static_cast<int>(Direction::Up) << '\n';
    return 0;
}
```
```output
Turning left
2
0
```

`Up` is 0, `Down` 1, `Left` 2, `Right` 3. You can set values yourself; a name with no value is **the previous value plus 1**:

```cpp run
#include <iostream>

enum class Level {Low = 1, Medium, High = 10, Max};

int main() {
    std::cout << static_cast<int>(Level::Low) << ' '
              << static_cast<int>(Level::Medium) << ' '
              << static_cast<int>(Level::High) << ' '
              << static_cast<int>(Level::Max) << '\n';
    return 0;
}
```
```output
1 2 10 11
```

There are two kinds:

| | `enum Colour {Red, Green};` (unscoped) | `enum class Colour {Red, Green};` (scoped) |
|---|---|---|
| How you name a value | `Red` | `Colour::Red` |
| Converts to `int` by itself | yes, silently | no, you need `static_cast<int>(...)` |
| Name clashes | `Red` leaks out and can clash | names stay inside the enum |

The course says **prefer `enum class`**. Its strictness catches bugs: `int i {Colour::Red};` does not compile, but `int i {static_cast<int>(Colour::Red)};` does.

`switch` works well with enums:

```cpp run
#include <iostream>

enum class Mode {Idle, Search, Chase};

void describe(Mode mode) {
    switch (mode) {
        case Mode::Idle:
            std::cout << "waiting\n";
            break;
        case Mode::Search:
            std::cout << "looking around\n";
            break;
        case Mode::Chase:
            std::cout << "chasing!\n";
            break;
    }
}

int main() {
    describe(Mode::Search);
    describe(Mode::Chase);
    return 0;
}
```
```output
looking around
chasing!
```

## Step 2: std::string basics

`std::string` (from `<string>`) is the C++ text type. Prefer it over C-style `char` arrays.

```cpp run
#include <iostream>
#include <string>

int main() {
    std::string first = "liao";
    std::string email = first + ".wu@unsw.edu.au";   // join with +

    std::cout << email << '\n';
    std::cout << "length: " << email.size() << '\n';
    std::cout << "first letter: " << email[0] << '\n';
    std::cout << "last letter: " << email[email.size() - 1] << '\n';

    std::size_t at = email.find('@');               // position of '@'
    std::cout << "user: " << email.substr(0, at) << '\n';
    std::cout << "domain: " << email.substr(at + 1) << '\n';

    if (email.find('#') == std::string::npos) {
        std::cout << "no # found\n";
    }
    return 0;
}
```
```output
liao.wu@unsw.edu.au
length: 19
first letter: l
last letter: u
user: liao.wu
domain: unsw.edu.au
no # found
```

- `.size()` and `.length()` are the same: the number of characters.
- `[i]` gives the character at position `i`, starting from 0.
- `.find(x)` gives the position of the first `x`, or the special value `std::string::npos` if it is not there.
- `.substr(start, count)` copies `count` characters from `start`; leave out `count` to go to the end.
- `+` and `+=` join strings. `==`, `<` and `>` compare them alphabetically (all capitals come before all lower case).

## Step 3: std::vector, the list that grows

`std::vector<T>` (from `<vector>`) holds any number of values of type `T`, in order. It is the most used container in the course.

```cpp run
#include <iostream>
#include <vector>

int main() {
    std::vector<int> readings{};    // empty
    readings.push_back(12);         // add to the end
    readings.push_back(7);
    readings.push_back(30);

    std::cout << "size: " << readings.size() << '\n';
    std::cout << "first: " << readings[0] << '\n';
    std::cout << "last: " << readings.back() << '\n';

    readings.pop_back();            // remove the last one
    for (int value : readings) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
size: 3
first: 12
last: 30
12 7
```

### The four ways to start a vector (an exam favourite)

Round brackets give a **count**; curly braces give a **list of values**.

```cpp run
#include <iostream>
#include <vector>

void show(const std::vector<int>& v) {
    std::cout << "size " << v.size() << ":";
    for (int value : v) {
        std::cout << ' ' << value;
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> a(3);         // 3 elements, all 0
    std::vector<int> b{3};         // 1 element: 3
    std::vector<int> c(3, 7);      // 3 elements, all 7
    std::vector<int> d{1, 2, 3};   // 3 elements: 1 2 3
    std::vector<int> e{};          // empty
    show(a);
    show(b);
    show(c);
    show(d);
    show(e);
    return 0;
}
```
```output
size 3: 0 0 0
size 1: 3
size 3: 7 7 7
size 3: 1 2 3
size 0:
```

### [] versus at()

`v[i]` does no checking: a bad index reads garbage or crashes. `v.at(i)` checks the index and **throws** a `std::out_of_range` exception if it is outside the vector. (Exceptions are lesson 9; here it is just caught and reported.)

```cpp run
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> values{10, 20, 30};
    std::cout << values.at(1) << '\n';

    try {
        std::cout << values.at(5) << '\n';   // index 5 does not exist
    } catch (const std::out_of_range& error) {
        std::cout << "at(5) threw out_of_range\n";
    }
    return 0;
}
```
```output
20
at(5) threw out_of_range
```

### Range-for: copy or reference

Just like lesson 3: `for (int value : v)` gives copies, so changing `value` does nothing to the vector. `for (int& value : v)` changes the real elements. For class types like `std::string`, read with `const std::string&` to avoid copying.

```cpp run
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> speeds{1, 2, 3};
    for (int& speed : speeds) {
        speed = speed * 10;          // changes the vector
    }
    std::cout << speeds[0] << ' ' << speeds[2] << '\n';

    std::vector<std::string> names{"Ana", "Ben"};
    for (const std::string& name : names) {
        std::cout << "Hi " << name << '\n';   // read only, no copy
    }
    return 0;
}
```
```output
10 30
Hi Ana
Hi Ben
```

A function that must change a vector takes it by reference: `void swapper(std::vector<int>& vec)`. A function that only reads it takes `const std::vector<int>& vec`.

## Step 4: std::array, the fixed-size list

`std::array<T, N>` (from `<array>`) holds exactly `N` values. The size is part of the type and never changes, so there is **no `push_back`, `pop_back`, `insert` or `clear`**. It has `size()`, `[]`, `at()`, `front()`, `back()` and `fill()`, and it can be copied with `=` and compared with `==`.

```cpp run
#include <array>
#include <iostream>

int main() {
    std::array<int, 4> wheels{};       // four zeros
    wheels[0] = 5;
    wheels.at(3) = 9;

    std::array<int, 4> copy = wheels;  // arrays copy with =
    std::cout << wheels.size() << '\n';
    for (int value : copy) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
    std::cout << (copy == wheels) << '\n';
    // wheels.push_back(1);   // error: std::array has no push_back
    return 0;
}
```
```output
4
5 0 0 9
1
```

Use `std::array` when the size is known and fixed (four wheels, three axes), and `std::vector` when it can change.

## Step 5: std::map, look up by key

`std::map<Key, Value>` (from `<map>`) stores **key-value pairs**. Each key appears once, and the map is **always sorted by key** (smallest first; strings alphabetically).

```cpp run
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock{};
    stock["bolts"] = 40;       // [] inserts or updates
    stock["arms"] = 2;
    stock["wheels"] = 8;
    stock["bolts"] = 35;       // key exists: value replaced

    std::cout << "arms: " << stock["arms"] << '\n';
    std::cout << "size: " << stock.size() << '\n';

    for (const auto& [part, count] : stock) {   // sorted by key
        std::cout << part << " -> " << count << '\n';
    }
    return 0;
}
```
```output
arms: 2
size: 3
arms -> 2
bolts -> 35
wheels -> 8
```

`for (const auto& [part, count] : stock)` is a **structured binding**: each element of a map is a `std::pair`, and this line unpacks the pair's `.first` (the key) into `part` and `.second` (the value) into `count`.

### The [] trap, and the safe lookups

`map[key]` on a key that is **not there inserts it** with a default value (0 for `int`, `""` for a string). That is handy for counting, and a bug when you only wanted to look.

```cpp run
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

int main() {
    std::map<std::string, int> ages{{"Ana", 20}};

    std::cout << ages["Zed"] << '\n';      // inserts Zed with 0!
    std::cout << "size now " << ages.size() << '\n';

    std::cout << ages.count("Ana") << ' '  // 1 if present
              << ages.count("Bob") << '\n';  // 0 if not

    if (ages.find("Bob") == ages.end()) {
        std::cout << "Bob not found\n";
    }

    try {
        std::cout << ages.at("Bob") << '\n';   // at() never inserts
    } catch (const std::out_of_range& error) {
        std::cout << "at(Bob) threw out_of_range\n";
    }
    return 0;
}
```
```output
0
size now 2
1 0
Bob not found
at(Bob) threw out_of_range
```

To check if a key exists, use `.count(key)` (0 or 1) or `.find(key) != map.end()`. To read without inserting, use `.at(key)`.

Counting with a map is a pattern you will use in the exam over and over:

```cpp run
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> votes{"red", "blue", "red", "green",
                                   "red", "blue"};
    std::map<std::string, int> tally{};
    for (const std::string& vote : votes) {
        tally[vote] = tally[vote] + 1;   // missing key starts at 0
    }
    for (const auto& [colour, count] : tally) {
        std::cout << colour << ": " << count << '\n';
    }
    return 0;
}
```
```output
blue: 2
green: 1
red: 3
```

## Step 6: std::set and std::pair

A `std::set<T>` (from `<set>`) keeps **unique** values in **sorted** order. Adding a value that is already there does nothing.

```cpp run
#include <iostream>
#include <set>

int main() {
    std::set<int> visited{4, 1, 4, 9, 1};
    visited.insert(5);
    visited.insert(9);          // already there: ignored

    std::cout << "size: " << visited.size() << '\n';
    for (int square : visited) {
        std::cout << square << ' ';
    }
    std::cout << '\n';
    std::cout << visited.count(5) << ' ' << visited.count(2) << '\n';
    return 0;
}
```
```output
size: 4
1 4 5 9
1 0
```

A `std::pair<A, B>` (from `<utility>`) glues two values together. You read them with `.first` and `.second`. It is the easy way for a function to return two things, such as an (x, y) position.

```cpp run
#include <iostream>
#include <utility>

std::pair<int, int> stepRight(std::pair<int, int> position) {
    position.first = position.first + 1;
    return position;
}

int main() {
    std::pair<int, int> start{0, 0};
    std::pair<int, int> next = stepRight(start);
    auto made = std::make_pair(3, 4);

    std::cout << next.first << ',' << next.second << '\n';
    std::cout << made.first << ',' << made.second << '\n';
    return 0;
}
```
```output
1,0
3,4
```

Pairs compare by `.first`, then by `.second`, so a `std::set<std::pair<char, int>>` of chess squares is automatically sorted. You will see exactly that in final Sample 1 Q7.

## From the lectures

:::lecture Lecture 3.1: an enum class inside a class (the LED)
```cpp run
#include <iostream>

class LED {
public:
    enum class Color {red, green, blue};   // enum as a class member

    LED(Color color) : mColor{color} {}

    void updateColor() {
        switch (mColor) {
            case Color::red:
                mColor = Color::green;
                std::cout << "Green\n";
                break;
            case Color::green:
                mColor = Color::blue;
                std::cout << "Blue\n";
                break;
            case Color::blue:
                mColor = Color::red;
                std::cout << "Red\n";
                break;
            default:
                break;
        }
    }

private:
    Color mColor{Color::red};
};

int main() {
    LED led{LED::Color::green};
    led.updateColor();
    led.updateColor();
    led.updateColor();
    led.updateColor();
    return 0;
}
```
```output
Blue
Red
Green
Blue
```
From outside the class, the enum's full name is `LED::Color::green`. Lab 3's Flight tracker asks for the same refactor: replace `#define` city numbers with an `enum class Cities` class member.
:::

:::lecture Lecture 5.1: counting words with std::map
```cpp run
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> sentence{"this", "sentence", "is",
        "not", "a", "sentence", "this", "sentence", "is", "a",
        "hoax"};
    std::map<std::string, int> wordMap{};
    for (const auto& w : sentence) {
        ++wordMap[w];   // first time: inserts 0, then adds 1
    }
    for (const auto& w : wordMap) {
        std::cout << w.second << " occurrences of word '"
                  << w.first << "'\n";
    }
    return 0;
}
```
```output
2 occurrences of word 'a'
1 occurrences of word 'hoax'
2 occurrences of word 'is'
1 occurrences of word 'not'
3 occurrences of word 'sentence'
2 occurrences of word 'this'
```
This version uses `.first` and `.second` instead of a structured binding. Both are fine.
:::

## How it shows up in the exam

:::exam Containers and enums in the MCQs and the coding
- **Week 10 Kahoot:** "which create a vector with 3 elements?" `std::vector<int> v(3);` (three zeros) and `std::vector<int> v{1, 2, 3};`. Not `v{3}` (one element) and not `v{}` (empty).
- **2026 midterm:** `std::vector<int> vec1{1}; std::vector<int> vec2(2);` then one `push_back(3)` per element of `vec2`: `vec1.size()` is **3**.
- **Final theory sample:** `myArray.push_back(4)` on a `std::array` is a **compilation error**. Lab 3: `push_back`, `resize`, `insert`, `clear` are not `std::array` methods.
- **Midterm theory sample:** in `enum class collection {A, B, C, D=4};`, C is **2**. **2026 midterm:** in `{A=4, B=3, C, D=1}`, C is **4** (previous plus one).
- **Final theory sample:** with `enum class collection {Monday, Tuesday, ...}`, only `int i {static_cast<int>(collection::Tuesday)};` is valid.
- **Lab 5:** a restaurant name to its patron count is a `std::map<std::string, int>`; carriages in order is a `std::vector<int>`.
- **2026 midterm coding:** Vector Swapper (`void swapper(std::vector<int>& vec)` swapping first and last, doing nothing when empty), Travelling Robots (`getPosition()` returns `std::pair<int, int>`) and Holiday Planner (cities stored in a map so `printCities()` comes out alphabetical).
:::

A worked mini exam question in the Holiday Planner style:

> Implement `class Atlas` with `void addCity(const std::string& name, int x, int y)` and `void printCities() const`, printing each city as `<name> at <x>, <y>` on its own line, in alphabetical order.

```cpp run
#include <iostream>
#include <map>
#include <string>
#include <utility>

class Atlas {
public:
    void addCity(const std::string& name, int x, int y) {
        cities[name] = std::make_pair(x, y);
    }

    void printCities() const {
        for (const auto& [name, location] : cities) {
            std::cout << name << " at " << location.first << ", "
                      << location.second << '\n';
        }
    }

private:
    std::map<std::string, std::pair<int, int>> cities{};
};

int main() {
    Atlas atlas{};
    atlas.addCity("Sydney", 0, 0);
    atlas.addCity("Brisbane", 0, 8);
    atlas.addCity("Melbourne", 3, 4);
    atlas.printCities();
    return 0;
}
```
```output
Brisbane at 0, 8
Melbourne at 3, 4
Sydney at 0, 0
```

The "sorted by name" requirement came for free from `std::map`. `printCities` is `const`, and it loops with `const auto&`, so it never changes the map (using `cities[name]` inside a `const` function would not even compile, because `[]` can insert).

## Traps

:::trap v(3) versus v{3}
Round brackets: a count (three zeros). Curly braces: the values themselves (one element, 3).
:::

:::trap map[key] inserts
Reading `m["missing"]` adds `"missing"` with a default value. Use `count`, `find` or `at` when you only want to look. And `[]` cannot be used on a `const` map at all.
:::

:::trap std::array cannot grow
No `push_back`. If the question adds items one at a time, you want a `std::vector`.
:::

:::trap Range-for copies by default
`for (int x : v) { x = 0; }` leaves `v` unchanged. Add `&` to change elements.
:::

:::trap enum class needs its name and a cast
Write `Mode::Chase`, not `Chase`, and `static_cast<int>(Mode::Chase)` to get the number.
:::

:::trap Empty vector edge cases
`v[0]`, `v.back()` and `v.front()` on an empty vector are undefined behaviour. Check `v.empty()` (or `v.size() == 0`) first, the way the Vector Swapper spec says "if vec is empty, do nothing".
:::

## Practice

:::try Traffic light
Write `enum class Light {Red, Green, Yellow}` and a function `Light nextLight(Light current)` (Red to Green, Green to Yellow, Yellow to Red). Starting from Red, print the number of each light for 4 steps.
```cpp run
#include <iostream>

// TODO: enum class Light and nextLight

int main() {
    // Light light = Light::Red;
    // for (int i{0}; i < 4; ++i) {
    //     light = nextLight(light);
    //     std::cout << static_cast<int>(light) << ' ';
    // }
    // std::cout << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

enum class Light {Red, Green, Yellow};

Light nextLight(Light current) {
    if (current == Light::Red) {
        return Light::Green;
    } else if (current == Light::Green) {
        return Light::Yellow;
    }
    return Light::Red;
}

int main() {
    Light light = Light::Red;
    for (int i{0}; i < 4; ++i) {
        light = nextLight(light);
        std::cout << static_cast<int>(light) << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
```output
1 2 0 1
```
Red is 0, Green 1, Yellow 2. From Red the sequence is Green, Yellow, Red, Green, so `1 2 0 1`.
:::
:::

:::try Move the biggest to the front
Implement `void moveMaxToFront(std::vector<int>& vec)` that swaps the largest element with the first element. If the vector is empty, do nothing. If the largest value appears more than once, use the first one.
```cpp run
#include <iostream>
#include <vector>

void moveMaxToFront(std::vector<int>& vec) {
    // TODO
}

void print(const std::vector<int>& vec) {
    for (int value : vec) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> a{3, 9, 4, 9};
    std::vector<int> b{};
    moveMaxToFront(a);
    moveMaxToFront(b);
    print(a);
    std::cout << b.size() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <vector>

void moveMaxToFront(std::vector<int>& vec) {
    if (vec.empty()) {
        return;
    }
    int maxIndex = 0;
    for (int i{1}; i < static_cast<int>(vec.size()); ++i) {
        if (vec[i] > vec[maxIndex]) {
            maxIndex = i;
        }
    }
    int temp = vec[0];
    vec[0] = vec[maxIndex];
    vec[maxIndex] = temp;
}

void print(const std::vector<int>& vec) {
    for (int value : vec) {
        std::cout << value << ' ';
    }
    std::cout << '\n';
}

int main() {
    std::vector<int> a{3, 9, 4, 9};
    std::vector<int> b{};
    moveMaxToFront(a);
    moveMaxToFront(b);
    print(a);
    std::cout << b.size() << '\n';
    return 0;
}
```
```output
9 3 4 9
0
```
Guard first (empty vector), then find the index of the biggest. Using `>` (not `>=`) keeps the first of two equal maximums. The `&` in the parameter is what makes the swap visible to the caller. `static_cast<int>(vec.size())` avoids comparing a signed `int` with the unsigned `size()`.
:::
:::

:::try Exam style: election results
Implement `class Election` with `void vote(const std::string& candidate)`, `int votesFor(const std::string& candidate) const` (0 if never voted for, and it must not insert), and `void printResults() const` printing `<name>: <votes>` lines in alphabetical order.
```cpp run
#include <iostream>
#include <map>
#include <string>

class Election {
public:
    // TODO: vote, votesFor, printResults

private:
    std::map<std::string, int> tally{};
};

int main() {
    Election election{};
    // election.vote("Wu");
    // election.vote("Ahmed");
    // election.vote("Wu");
    // std::cout << election.votesFor("Wu") << ' '
    //           << election.votesFor("Nobody") << '\n';
    // election.printResults();
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <map>
#include <string>

class Election {
public:
    void vote(const std::string& candidate) {
        tally[candidate] = tally[candidate] + 1;
    }

    int votesFor(const std::string& candidate) const {
        if (tally.count(candidate) == 0) {
            return 0;
        }
        return tally.at(candidate);
    }

    void printResults() const {
        for (const auto& [name, votes] : tally) {
            std::cout << name << ": " << votes << '\n';
        }
    }

private:
    std::map<std::string, int> tally{};
};

int main() {
    Election election{};
    election.vote("Wu");
    election.vote("Ahmed");
    election.vote("Wu");
    std::cout << election.votesFor("Wu") << ' '
              << election.votesFor("Nobody") << '\n';
    election.printResults();
    return 0;
}
```
```output
2 0
Ahmed: 1
Wu: 2
```
`votesFor` is `const`, so it cannot use `tally[...]` (that might insert). `count` then `at` reads safely. This is the same idea as `count()` in final Sample 2 Q4, Frequency Table.
:::
:::

## Cheat sheet

| Container | Make | Key operations | Notes |
|---|---|---|---|
| `std::vector<T>` | `v{1,2,3}`, `v(3)`, `v(3, 7)` | `push_back`, `pop_back`, `size`, `[]`, `at`, `back`, `empty` | `at` throws `out_of_range` |
| `std::array<T, N>` | `std::array<int, 3> a{};` | `size`, `[]`, `at`, `fill` | fixed size, no `push_back` |
| `std::map<K, V>` | `m["key"] = v;` | `[]` (inserts), `at` (throws), `count`, `find`, `size` | sorted by key |
| `std::set<T>` | `s{3, 1, 3}` | `insert`, `count`, `size` | unique and sorted |
| `std::pair<A, B>` | `{1, 2}`, `std::make_pair(1, 2)` | `.first`, `.second` | |
| `std::string` | `"text"` | `size`, `[]`, `+`, `find`, `substr`, `npos` | |

| enum fact | Example |
|---|---|
| counts from 0 | `{A, B, C}` gives 0, 1, 2 |
| unset = previous + 1 | `{A=4, B=3, C}`: C is 4 |
| scoped name | `Colour::Red` |
| to int | `static_cast<int>(Colour::Red)` |
| prefer | `enum class` over plain `enum` |
