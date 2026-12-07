# Classes: your own types

:::idea
A class lets you invent a new type that bundles data (what the thing knows) with functions (what the thing can do). Most final exam coding questions say "implement the class X with this interface", so this lesson is the core of the coding half.
:::

:::analogy
A class is a blueprint for a robot; an object is one robot built from it. Every robot built from the same blueprint has the same parts (a name, a speed) and the same buttons (drive, stop), but each robot has its own values. The private parts are inside the shell, and the public buttons are the only way to change them.
:::

## Step 1: a class with public data

Here is the smallest useful class. It groups two variables under one type name. You make an object of the class and reach inside it with the **dot operator** `.`.

```cpp run
#include <iostream>
#include <string>

class Robot {
public:
    std::string name{"unnamed"};
    int speed{0};
};

int main() {
    Robot first{};          // an object: one robot
    first.name = "Epuck";
    first.speed = 3;

    Robot second{};         // another object, its own values
    std::cout << first.name << ' ' << first.speed << '\n';
    std::cout << second.name << ' ' << second.speed << '\n';
    return 0;
}
```
```output
Epuck 3
unnamed 0
```

New words:

- The **class** is the type (`Robot`). Class names use PascalCase.
- An **object** (or **instance**) is one variable of that type (`first`, `second`).
- **Member variables** (data members) are the variables inside the class. `{"unnamed"}` and `{0}` are **brace defaults**: the starting values every new object gets.
- The class definition ends with `};`. Forgetting that semicolon is a classic compile error.

## Step 2: private data, public member functions

Public data means anyone can set `speed` to `-500`. Good classes hide their data with `private:` and offer **member functions** (functions inside the class) as the only way in. This hiding is called **encapsulation**.

```cpp run
#include <iostream>

class Motor {
public:
    // Setter: checks the value before storing it
    void setSpeed(int newSpeed) {
        if (newSpeed < 0) {
            speed = 0;
        } else if (newSpeed > 100) {
            speed = 100;
        } else {
            speed = newSpeed;
        }
    }

    // Getter: hands back a copy of the value
    int getSpeed() const {
        return speed;
    }

private:
    int speed{0};
};

int main() {
    Motor leftMotor{};
    leftMotor.setSpeed(250);
    std::cout << leftMotor.getSpeed() << '\n';
    leftMotor.setSpeed(40);
    std::cout << leftMotor.getSpeed() << '\n';
    // leftMotor.speed = 5;   // error: speed is private
    return 0;
}
```
```output
100
40
```

- `public:` members can be used from anywhere, including `main`.
- `private:` members can only be used by the class's own member functions.
- A **getter** (`getSpeed`) returns a private value. A **setter** (`setSpeed`) changes it, and can refuse or fix bad values.
- Member functions can use member variables directly by name (`speed`), even private ones.
- The `const` after `getSpeed()` is explained in Step 5. Put `public:` first and `private:` last; that is the course style.

## Step 3: constructors

A **constructor** is a special member function that runs automatically when an object is created. It has the same name as the class and **no return type**, not even `void`. It lets the caller set the starting values.

```cpp run
#include <iostream>
#include <string>

class Robot {
public:
    // Constructor with a member initialiser list
    Robot(const std::string& robotName, int robotSpeed)
        : name{robotName}, speed{robotSpeed} {
        std::cout << "Built " << name << '\n';
    }

    void printStatus() const {
        std::cout << name << " at speed " << speed << '\n';
    }

private:
    std::string name{"unnamed"};
    int speed{0};
};

int main() {
    Robot scout{"Scout", 4};
    Robot tank{"Tank", 1};
    scout.printStatus();
    tank.printStatus();
    return 0;
}
```
```output
Built Scout
Built Tank
Scout at speed 4
Tank at speed 1
```

The part after the colon, `: name{robotName}, speed{robotSpeed}`, is the **member initialiser list**. It sets each member before the constructor's body `{ ... }` runs. The lecture's best practice is to set every member this way. List them in the same order you declared them.

You could also assign inside the body (`name = robotName;`). That works too; the initialiser list is just the preferred way.

:::tip Names in this site versus the slides
The slides prefix members with `m` (`mName`, `mGrade`) so they never clash with parameter names. These lessons give the parameter a different name instead (`robotName` goes into `name`). Both styles compile the same way.
:::

### Overloaded constructors and default parameters

A class can have several constructors (constructor overloading), and constructors can have default arguments, just like normal functions.

```cpp run
#include <iostream>
#include <string>

class Student {
public:
    Student() : name{"Leo Wu"}, grade{2.5} {}
    Student(const std::string& studentName, double studentGrade)
        : name{studentName}, grade{studentGrade} {}

    void printGrade() const {
        std::cout << name << "'s grade is " << grade << '\n';
    }

private:
    std::string name{};
    double grade{};
};

int main() {
    Student paul{};                  // calls Student()
    Student peter{"Peter Tan", 3.9}; // calls the two-argument one
    paul.printGrade();
    peter.printGrade();
    return 0;
}
```
```output
Leo Wu's grade is 2.5
Peter Tan's grade is 3.9
```

## Step 4: default constructors

A **default constructor** is any constructor that can be called with **no arguments**. There are exactly three ways to have one:

```cpp
class Circle {
public:
    Circle();                        // 1. no parameters
    Circle() = default;              // 2. ask the compiler for one
    Circle(double radius = 1.0);     // 3. every parameter defaulted
};
// (a class has ONE of these: two together clash)
```

If you write **no constructor at all**, the compiler gives you a free default one. But as soon as you write **any** constructor, the free one disappears:

```cpp
class Pet {
public:
    Pet(const std::string& petName) : name{petName} {}
private:
    std::string name{};
};

Pet rex{"Rex"};   // fine
Pet spot{};       // ERROR: no default constructor any more
```

The fix is to add one of the three ways, for example `Pet() = default;`. Then `spot` uses the brace default for `name`.

```cpp run
#include <iostream>
#include <string>

class Pet {
public:
    Pet() = default;
    Pet(const std::string& petName) : name{petName} {}

    std::string getName() const {
        return name;
    }

private:
    std::string name{"Bits"};
};

int main() {
    Pet rex{"Rex"};
    Pet spot{};        // default constructor, name stays "Bits"
    Pet fido;          // also the default constructor
    std::cout << rex.getName() << ' ' << spot.getName() << ' '
              << fido.getName() << '\n';
    return 0;
}
```
```output
Rex Bits Bits
```

Which lines call the default constructor? `Pet spot{};` and `Pet fido;` do. `Pet spot();` with round brackets does **not**: C++ reads it as declaring a function called `spot` that returns a `Pet`. This is called the "most vexing parse".

## Step 5: const member functions and const objects

A `const` at the end of a member function's first line promises "this function does not change any member variable". The compiler enforces it.

Rule: a `const` object (or a `const` reference to an object) can **only** call `const` member functions.

```cpp run
#include <iostream>

class Counter {
public:
    void increment() {          // changes count: not const
        count = count + 1;
    }

    int getCount() const {      // only reads: const
        return count;
    }

private:
    int count{0};
};

void report(const Counter& counter) {
    std::cout << "Count: " << counter.getCount() << '\n';
    // counter.increment();   // error: counter is const
}

int main() {
    Counter clicks{};
    clicks.increment();
    clicks.increment();
    report(clicks);

    const Counter frozen{};
    std::cout << frozen.getCount() << '\n';  // fine
    // frozen.increment();                   // error
    return 0;
}
```
```output
Count: 2
0
```

Best practice (and a Kahoot answer): **make every member function `const` if it does not modify a data member.** Getters and print functions are const; setters are not. This matters in the exam: final Sample 1 Q2 says the classes "must work correctly when accessed through a `const Sensor*` or `const Sensor&`". If a test calls a non-const function through a `const` reference, the whole test file fails to compile.

## Step 6: struct versus class, and header-only classes

In C++ a `struct` is almost the same as a `class`. There are exactly two differences, both about defaults:

| | `class` | `struct` |
|---|---|---|
| default member access | **private** | **public** |
| default inheritance access (lesson 7) | **private** | **public** |

```cpp run
#include <iostream>

struct Point {        // members public by default
    int x{0};
    int y{0};
};

class Secret {        // members private by default
    int code{1234};
public:
    int firstDigit() const {
        return code / 1000;
    }
};

int main() {
    Point corner{};
    corner.x = 3;     // fine: public
    Secret box{};
    // box.code = 1;  // error: private
    std::cout << corner.x << ',' << corner.y << '\n';
    std::cout << box.firstDigit() << '\n';
    return 0;
}
```
```output
3,0
1
```

The course uses `struct` only for plain bundles of data, and `class` for everything with behaviour.

**Header-only classes.** Exam questions say things like "implement your entire solution in `FootballMatch.hpp`". That means the whole class, including every function body, goes **inside the class** in the header file. The tests' `main.cpp` then `#include`s your header:

```cpp
// Robot.hpp
#pragma once           // header guard: include this file only once
#include <string>

class Robot {
public:
    Robot(const std::string& robotName) : name{robotName} {}
    std::string getName() const {
        return name;
    }
private:
    std::string name{};
};
```

```cpp
// main.cpp
#include <iostream>
#include "Robot.hpp"   // quotes for your own files

int main() {
    Robot scout{"Scout"};
    std::cout << scout.getName() << '\n';
}
```

A **header guard** (`#pragma once`, or the `#ifndef ROBOT_HPP` / `#define ROBOT_HPP` / `#endif` trio) stops the header being pasted in twice. Remember to `#include` everything your header uses (`<string>`, `<vector>`, ...) at the top of the header itself. The editors on this site are a single file, so the examples just put the class above `main`.

## From the lectures

:::lecture Lecture 2.1: the Student class with a validating setter
The lecture splits this across `Student.hpp` and `Student.cpp` with `Student::` in front of each function. Here it is written inline, the way the exam wants it.
```cpp run
#include <iostream>
#include <string>

class Student {
public:
    Student(std::string name, double grade)
        : mName{name}, mGrade{grade} {}

    std::string getName() const {
        return mName;
    }

    void setGrade(double grade) {
        if (grade >= 0 and grade <= 5) {
            mGrade = grade;
        }
    }

    void printGrade() const {
        std::cout << mName << "'s grade is " << mGrade << '\n';
    }

private:
    std::string mName{};
    double mGrade{};
};

int main() {
    Student paul{"Paul Lee", 3.5};
    paul.printGrade();
    paul.setGrade(4.8);
    std::cout << paul.getName() << "'s grade has been set!\n";
    paul.printGrade();
    paul.setGrade(-1.0);      // rejected by the setter
    std::cout << paul.getName() << "'s grade has been set!\n";
    paul.printGrade();
    return 0;
}
```
```output
Paul Lee's grade is 3.5
Paul Lee's grade has been set!
Paul Lee's grade is 4.8
Paul Lee's grade has been set!
Paul Lee's grade is 4.8
```
The setter quietly ignores `-1.0`, so the grade stays `4.8`. That is encapsulation doing its job.
:::

:::lecture Lecture 2.1: default parameters beat brace defaults
When a constructor has default arguments, they are what the members get, not the brace defaults.
```cpp run
#include <iostream>
#include <string>

class Student {
public:
    Student(std::string name = "Leo Wu", double grade = 2.5)
        : mName{name}, mGrade{grade} {}

    void printGrade() const {
        std::cout << mName << ": " << mGrade << '\n';
    }

private:
    std::string mName{"Isaac Newton"};
    double mGrade{5.0};
};

int main() {
    Student paul{"Paul Lee", 3.5};
    Student peter{"Peter Lee"};   // grade = 2.5
    Student leo{};                // both defaults
    paul.printGrade();
    peter.printGrade();
    leo.printGrade();
    return 0;
}
```
```output
Paul Lee: 3.5
Peter Lee: 2.5
Leo Wu: 2.5
```
Nobody gets "Isaac Newton": every path through this constructor sets `mName`, so the brace default is never used.
:::

## How it shows up in the exam

:::exam Classes are in nearly every coding question, and many MCQs
- **2026 midterm coding, World Cup:** implement `FootballMatch(const std::string& teamA, const std::string& teamB)` with score getters, two "goal" functions and `getWinner()` returning a name or `"Tie!"`. Pure Step 2 to Step 5 material.
- **2026 midterm MCQ:** which declare a default constructor for `Pet`? `Pet();`, `Pet() = default;` and `Pet(const std::string& name = "Bits");`. Not `Pet(const std::string& name);` and not `~Pet();` (that is the destructor).
- **Week 10 Kahoot:** "Line 3 defines the default constructor" was true, because every parameter had a default. The lecturer then asked for the other two ways.
- **2026 midterm MCQ:** which member functions should be `const`? The getter and the print function; not the setter or the one that reads into the member with `std::cin`.
- **Final theory sample:** in a class with `void f1(std::string s);`, `void f2(const std::string& s);` and `void f3(std::string s) const;`, only **f1 and f2** can change the member `mStr`. The `const` on f2's parameter protects `s`, not the object.
- **Midterm theory sample:** `MyClass myObject {};`, `MyClass myObject;` and `MyClass myObject{MyClass()};` call the default constructor; `MyClass myObject ();` declares a function.
- **Week 10 Kahoot and Lab 2:** struct members and struct inheritance are public by default; class members and class inheritance are private by default. Members written before any label in a `class` are private.
:::

A worked mini exam question, in the style of the midterm:

> Implement a class `Thermostat` with `Thermostat(double target)`, `void record(double reading)`, `double getLatest() const` and `std::string getAction() const`, which returns `"Heat"` if the latest reading is below the target, `"Cool"` if above, and `"Hold"` if equal. Before any reading, the latest reading is the target.

```cpp run
#include <iostream>
#include <string>

class Thermostat {
public:
    Thermostat(double target) : targetTemp{target}, latest{target} {}

    void record(double reading) {
        latest = reading;
    }

    double getLatest() const {
        return latest;
    }

    std::string getAction() const {
        if (latest < targetTemp) {
            return "Heat";
        } else if (latest > targetTemp) {
            return "Cool";
        }
        return "Hold";
    }

private:
    double targetTemp{0.0};
    double latest{0.0};
};

int main() {
    Thermostat lab{21.0};
    std::cout << lab.getAction() << '\n';
    lab.record(18.5);
    std::cout << lab.getLatest() << ' ' << lab.getAction() << '\n';
    lab.record(24.0);
    std::cout << lab.getAction() << '\n';
    return 0;
}
```
```output
Hold
18.5 Heat
Cool
```

Exam habits shown here: copy every signature exactly (including `const`), keep all data private with brace defaults, and read the spec for the starting state ("before any reading...").

## Traps

:::trap Writing a constructor kills the free default constructor
If the tests do `X thing{};` and you only wrote `X(int value)`, the file will not compile. Add `X() = default;` (or default every parameter) whenever the spec lists a default constructor.
:::

:::trap Missing const on getters
If the spec says `int getScore() const`, write the `const`. Tests that use a `const` object will not compile without it, and you lose every test, not just one.
:::

:::trap X thing(); is not an object
Round brackets with nothing inside declare a function. Use `X thing{};` or `X thing;`.
:::

:::trap Forgetting the semicolon after the class
`class Robot { ... };` needs the final `;`. The error message often points at the next line, which is confusing.
:::

:::trap Private by default in a class
In `class A { int x{}; public: ... };`, `x` is private because a class starts private. In a `struct` it would be public.
:::

## Practice

:::try Bank account
Write a class `BankAccount` with a constructor taking a starting balance, `void deposit(double amount)` (ignore amounts of 0 or less), `bool withdraw(double amount)` (refuse and return `false` if there is not enough money, otherwise take it and return `true`). `double getBalance() const` is done for you. Then uncomment `main`.
```cpp run
#include <iostream>

class BankAccount {
public:
    // TODO: constructor, deposit, withdraw

    double getBalance() const {
        return balance;
    }

private:
    double balance{0.0};
};

int main() {
    // BankAccount account{100.0};
    // account.deposit(50.0);
    // account.deposit(-20.0);
    // std::cout << account.withdraw(500.0) << '\n';
    // std::cout << account.withdraw(30.0) << '\n';
    // std::cout << account.getBalance() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class BankAccount {
public:
    BankAccount(double startBalance) : balance{startBalance} {}

    void deposit(double amount) {
        if (amount <= 0) {
            return;
        }
        balance = balance + amount;
    }

    bool withdraw(double amount) {
        if (amount > balance) {
            return false;
        }
        balance = balance - amount;
        return true;
    }

    double getBalance() const {
        return balance;
    }

private:
    double balance{0.0};
};

int main() {
    BankAccount account{100.0};
    account.deposit(50.0);
    account.deposit(-20.0);
    std::cout << account.withdraw(500.0) << '\n';
    std::cout << account.withdraw(30.0) << '\n';
    std::cout << account.getBalance() << '\n';
    return 0;
}
```
```output
0
1
120
```
Guard checks go first (`amount <= 0`, `amount > balance`), then the real work. `bool` prints as `0` or `1`. Only `getBalance` is `const`, because it is the only one that does not change `balance`.
:::
:::

:::try Add the missing default constructor
The class `Sensor` only has a constructor taking a name. Make `Sensor spare{};` work so that its name is `"spare"`, then uncomment the two lines in `main`.
```cpp run
#include <iostream>
#include <string>

class Sensor {
public:
    Sensor(const std::string& sensorName) : name{sensorName} {}

    std::string getName() const {
        return name;
    }

private:
    std::string name{};
};

int main() {
    Sensor lidar{"lidar"};
    std::cout << lidar.getName() << '\n';
    // Sensor spare{};
    // std::cout << spare.getName() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>

class Sensor {
public:
    Sensor() = default;
    Sensor(const std::string& sensorName) : name{sensorName} {}

    std::string getName() const {
        return name;
    }

private:
    std::string name{"spare"};
};

int main() {
    Sensor lidar{"lidar"};
    std::cout << lidar.getName() << '\n';
    Sensor spare{};
    std::cout << spare.getName() << '\n';
    return 0;
}
```
```output
lidar
spare
```
`Sensor() = default;` brings the default constructor back, and the brace default `{"spare"}` gives the name. Another valid answer is one constructor with a defaulted parameter: `Sensor(const std::string& sensorName = "spare")`.
:::
:::

:::try Exam style: tug of war
Implement `TugOfWar(const std::string& teamA, const std::string& teamB)`. The rope marker starts at 0. `void pullA()` moves it by -1 and `void pullB()` by +1. `int getMarker() const` returns it. `std::string getWinner() const` returns team A's name if the marker is -3 or less, team B's name if it is 3 or more, otherwise `"Still pulling"`.
```cpp run
#include <iostream>
#include <string>

// TODO: class TugOfWar

int main() {
    // TugOfWar game{"Red", "Blue"};
    // game.pullB();
    // game.pullA();
    // game.pullA();
    // std::cout << game.getMarker() << ' '
    //           << game.getWinner() << '\n';
    // game.pullA();
    // game.pullA();
    // std::cout << game.getMarker() << ' '
    //           << game.getWinner() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>

class TugOfWar {
public:
    TugOfWar(const std::string& teamA, const std::string& teamB)
        : nameA{teamA}, nameB{teamB} {}

    void pullA() {
        marker = marker - 1;
    }

    void pullB() {
        marker = marker + 1;
    }

    int getMarker() const {
        return marker;
    }

    std::string getWinner() const {
        if (marker <= -3) {
            return nameA;
        } else if (marker >= 3) {
            return nameB;
        }
        return "Still pulling";
    }

private:
    std::string nameA{};
    std::string nameB{};
    int marker{0};
};

int main() {
    TugOfWar game{"Red", "Blue"};
    game.pullB();
    game.pullA();
    game.pullA();
    std::cout << game.getMarker() << ' '
              << game.getWinner() << '\n';
    game.pullA();
    game.pullA();
    std::cout << game.getMarker() << ' '
              << game.getWinner() << '\n';
    return 0;
}
```
```output
-1 Still pulling
-3 Red
```
Store the two names from the constructor, keep the changing state (`marker`) as a private member starting at `0`, and make the two read-only functions `const`. This is the same shape as the midterm's FootballMatch.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| Define a class | `class Robot { public: ... private: ... };` |
| Brace defaults | `int speed{0};` |
| Dot operator | `robot.getSpeed()` |
| Constructor | same name, no return type |
| Initialiser list | `Robot(int s) : speed{s} {}` |
| Default constructor (3 ways) | `X();` / `X() = default;` / all parameters defaulted |
| Any constructor written | free default one is gone |
| `X a();` | declares a function, not an object |
| Const member function | `int get() const { ... }` cannot change members |
| Const object | can only call const member functions |
| struct vs class | struct: public members and public inheritance by default |
| Header-only | whole class with bodies inside, in the `.hpp` |
