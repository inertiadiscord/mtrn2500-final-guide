# Polymorphism

:::idea
Polymorphism lets one line of code, like `sensor.read(raw)`, run a different function depending on what kind of object is really there. You get it by pointing a base-class reference or pointer at a derived object and marking the function `virtual`; the exam tests it in a coding question (Sensor, Actuator) and in several theory questions.
:::

:::analogy
A universal TV remote. The power button is the same button for every brand, but a Sony turns on the Sony way and a Samsung the Samsung way. The remote is the base-class reference; each TV is a derived object with its own version of "power on".
:::

## Step 1: the problem

Say every animal can `speak()`. A function `introduce` should work for any animal and make it speak its own way. A first try:

```cpp run
#include <iostream>
#include <string>

class Animal {
public:
    std::string speak() const {
        return "...";
    }
};

class Dog : public Animal {
public:
    std::string speak() const {
        return "Woof";
    }
};

void introduce(Animal animal) {
    std::cout << "It says " << animal.speak() << '\n';
}

int main() {
    Dog rex{};
    std::cout << "Direct: " << rex.speak() << '\n';
    introduce(rex);
    return 0;
}
```
```output
Direct: Woof
It says ...
```

Called directly, `rex` says Woof. Passed to `introduce`, he says `...`. Two things went wrong, and the next two steps fix them one at a time.

## Step 2: slicing and upcasting

**Problem 1: slicing.** `introduce(Animal animal)` takes the parameter **by value**, so it makes a brand new `Animal` and copies only the Animal part of `rex` into it. The Dog part is sliced off, like cutting the top off a cake. This is called **object slicing**.

**Fix: upcasting.** Take a reference (`Animal&`) or pointer (`Animal*`) instead. Then no copy is made: the base-class name refers to the real Dog. Pointing a base reference or pointer at a derived object is called **upcasting** ("up" the family tree). It is automatic and always safe with public inheritance, because a Dog *is an* Animal.

```cpp
void introduce(const Animal& animal) { ... }  // upcasting, no copy
void introduce(const Animal* animal) { ... }  // also upcasting
```

But upcasting alone is not enough. Without `virtual`, C++ picks the function from the **type of the reference** (Animal), decided at compile time. That is called **static binding**. So it would still say `...`.

## Step 3: virtual turns it on

Mark the base function `virtual`. Now C++ waits until the program runs, looks at the **real object**, and calls its version. That is **dynamic binding**.

```cpp run
#include <iostream>
#include <string>

class Animal {
public:
    virtual std::string speak() const {
        return "...";
    }
};

class Dog : public Animal {
public:
    std::string speak() const override {
        return "Woof";
    }
};

void introduceByValue(Animal animal) {
    std::cout << "By value: " << animal.speak() << '\n';
}

void introduceByRef(const Animal& animal) {
    std::cout << "By reference: " << animal.speak() << '\n';
}

int main() {
    Dog rex{};
    introduceByValue(rex);   // sliced: still "..."
    introduceByRef(rex);     // upcast + virtual: "Woof"

    Animal* pointer = &rex;  // a pointer works too
    std::cout << "By pointer: " << pointer->speak() << '\n';
    return 0;
}
```
```output
By value: ...
By reference: Woof
By pointer: Woof
```

:::tip Polymorphism needs BOTH
1. Upcasting: a base **reference or pointer** to the derived object (not a copy).
2. The function is **virtual** in the base.

Miss either one and you get the base version.
:::

## Step 4: override and final

`override` after a derived function says "this is meant to replace a virtual function from the base". If it doesn't actually match one, the compiler stops with an error instead of silently doing the wrong thing. The best practice from Lecture 9.1: `virtual` on the base function, `override` (and no `virtual`) on the derived ones.

```cpp
class Cat : public Animal {
public:
    // error: 'speak' marked 'override' but does not override
    std::string speak() override { return "Meow"; }  // no const!
};
```

`final` stops any further override: `std::string speak() const final` means no class below this one may override `speak`.

## Step 5: virtual all the way down

Two rules from Lecture 9.1:

- **Once virtual, always virtual.** If the base marks a function `virtual`, every matching function below it is virtual too, with or without the keyword.
- **The most-derived version wins.** Through a base reference, C++ calls the version from the lowest class, between the reference's type and the real object, that has one.

```cpp run
#include <iostream>
#include <string>

class A {
public:
    virtual std::string getName() const { return "A"; }
};
class B : public A {
public:
    std::string getName() const override { return "B"; }
};
class C : public B {
public:
    std::string getName() const override { return "C"; }
};
class D : public C {
public:
    std::string getName() const override { return "D"; }
};

int main() {
    C c{};
    A& rBase{c};
    std::cout << "rBase is a " << rBase.getName() << '\n';

    D d{};
    B& another{d};
    std::cout << "another is a " << another.getName() << '\n';
    return 0;
}
```
```output
rBase is a C
another is a D
```

`rBase` is an `A&` but the object is a C, so C's version runs. D's version is never considered for `c`, because `c` is not a D.

## Step 6: the const trap

`getName() const` and `getName()` (no const) are **different functions**. A non-const version in a child does not override a const virtual one in the parent; it is a new, separate function. This was a Week 10 Kahoot question.

```cpp run
#include <iostream>
#include <string>

class A {
public:
    virtual std::string getName() const { return "A"; }
};
class B : public A {
public:
    // No const: a NEW function, not an override of A's
    virtual std::string getName() { return "B"; }
};

int main() {
    B b{};
    A& rBase{b};
    std::cout << "rBase is a " << rBase.getName() << '\n';
    return 0;
}
```
```output
rBase is a A
```

Many compilers even warn that B's function hides A's. Had B written `override`, it would have been a hard error, which is exactly why you should always write `override`.

## Step 7: virtual destructors

If you `delete` a derived object through a base pointer, only the base destructor runs unless the base destructor is `virtual`. The derived part never gets cleaned up (a memory leak). Rule: **if a class is meant to be inherited from, give it a virtual destructor.**

```cpp run
#include <iostream>

class Base {
public:
    virtual ~Base() {
        std::cout << "Calling ~Base()\n";
    }
};

class Derived : public Base {
public:
    Derived(int length) {
        array = new int[length];
    }
    ~Derived() override {
        std::cout << "Calling ~Derived()\n";
        delete[] array;
    }

private:
    int* array{nullptr};
};

int main() {
    Base* base = new Derived{5};
    delete base;   // virtual: both destructors run
    return 0;
}
```
```output
Calling ~Derived()
Calling ~Base()
```

Destruction goes child first, then parent (the reverse of construction). In the exam a one-liner is enough: `virtual ~Sensor() = default;`.

## Step 8: pure virtual and abstract classes

Sometimes the base class has no sensible version at all ("what does a generic Animal say?"). Write `= 0` instead of a body. That is a **pure virtual function**.

- A class with at least one pure virtual function is **abstract**: you cannot create an object of it.
- You **can** still have `Animal&` and `Animal*`, which is the whole point.
- A child that doesn't override every pure virtual function is abstract too.

```cpp run
#include <iostream>
#include <string>
#include <vector>

class Animal {
public:
    Animal(const std::string& name) {
        animalName = name;
    }
    virtual ~Animal() = default;

    std::string getName() const {
        return animalName;
    }

    virtual std::string speak() const = 0;  // pure virtual

private:
    std::string animalName{};
};

class Cat : public Animal {
public:
    Cat(const std::string& name) : Animal{name} {}
    std::string speak() const override { return "Meow"; }
};

class Duck : public Animal {
public:
    Duck(const std::string& name) : Animal{name} {}
    std::string speak() const override { return "Quack"; }
};

int main() {
    // Animal thing{"thing"};  // error: Animal is abstract
    Cat cat{"kitty"};
    Duck duck{"ducky"};

    std::vector<Animal*> animals{&cat, &duck};
    for (Animal* animal : animals) {
        std::cout << animal->getName() << " says "
                  << animal->speak() << '\n';
    }
    return 0;
}
```
```output
kitty says Meow
ducky says Quack
```

`Cat(const std::string& name) : Animal{name} {}` passes the name up to the Animal constructor. You must do this whenever the base class has no default constructor, and the base has to be built in that `:` list (it runs before the body).

## Step 9: dynamic_cast, going back down

Upcasting (child to base) is automatic. **Downcasting** (base back to child) is not safe in general, because the base pointer might point at a different child. `dynamic_cast` checks at run time:

- With a pointer: `dynamic_cast<Duck*>(animal)` gives the Duck pointer, or `nullptr` if it is not a Duck.
- With a reference: `dynamic_cast<Duck&>(animal)` throws `std::bad_cast` if it is not a Duck.

```cpp run
#include <iostream>
#include <string>
#include <typeinfo>
#include <vector>

class Animal {
public:
    virtual ~Animal() = default;
    virtual std::string speak() const { return "???"; }
};

class Dog : public Animal {
public:
    std::string speak() const override { return "Woof"; }
};

class Duck : public Animal {
public:
    std::string speak() const override { return "Quack"; }
    void swim() const { std::cout << "  I'm swimming!\n"; }
};

int main() {
    Dog dog{};
    Duck duck{};
    std::vector<Animal*> animals{&dog, &duck};

    for (Animal* animal : animals) {
        std::cout << animal->speak() << '\n';
        Duck* swimmingDuck = dynamic_cast<Duck*>(animal);
        if (swimmingDuck != nullptr) {
            swimmingDuck->swim();   // only for the duck
        }
    }

    Animal& someAnimal = dog;
    try {
        Duck& notADuck = dynamic_cast<Duck&>(someAnimal);
        notADuck.swim();
    } catch (const std::bad_cast& e) {
        std::cout << "bad_cast: the dog is not a duck\n";
    }
    return 0;
}
```
```output
Woof
Quack
  I'm swimming!
bad_cast: the dog is not a duck
```

`swim()` is not in Animal, so `animal->swim()` would not compile. You need the downcast first. (`std::bad_cast` is in `<typeinfo>`.)

## From the lectures

:::lecture Lecture 9.1: the A/B/C/D getName variations
The lecture ran six versions of the same four classes (A, then B : A, C : B, D : C, each with `getName()` returning its letter), with `C c{}; A& rBase{c};` and printed `rBase.getName()`. Step 5 above is version 1. Predict each of the others before revealing.

:::predict
```cpp
// Version 2: all virtual and const, but C has NO getName()
C c{};
A& rBase{c};
rBase.getName();
```
???
`B`. C has no version of its own, so the most-derived version between A and C is B's. D's is ignored because the object is a C.
:::

:::predict
```cpp
// Version 3: all virtual and const, reference is a B& this time
C c{};
B& rBase{c};
rBase.getName();
```
???
`C`. The reference type doesn't change the answer: the object is a C and the function is virtual.
:::

:::predict
```cpp
// Version 4: A's getName is NOT virtual; B, C, D say virtual
C c{};
A& rBase{c};
rBase.getName();
```
???
`A`. Through an `A&`, C++ looks at A's function. It isn't virtual, so static binding picks A's version. "virtual" lower down doesn't help a call made through A.
:::

:::predict
```cpp
// Version 5: only A says virtual; B, C, D have no keyword
C c{};
A& rBase{c};
rBase.getName();
```
???
`C`. Once virtual, always virtual: B, C and D's matching functions are virtual automatically.
:::

:::predict
```cpp
// Version 6: A has virtual getName() const;
//            B, C, D have virtual getName() with NO const
C c{};
A& rBase{c};
rBase.getName();
```
???
`A`. The non-const functions are different functions, so nothing overrides A's const one (Step 6, and the Week 10 Kahoot).
:::
:::

:::lecture Final theory sample Q13
A and B have a plain `print()`, C makes it `virtual`, D overrides it. What prints?

```cpp run
#include <iostream>

class A {
public:
    void print() { std::cout << "A!" << std::endl; }
};
class B : public A {
public:
    void print() { std::cout << "B!" << std::endl; }
};
class C : public B {
public:
    virtual void print() { std::cout << "C!" << std::endl; }
};
class D : public C {
public:
    void print() override { std::cout << "D!" << std::endl; }
};

int main() {
    D d{};
    A& rBase{d};
    rBase.print();
    C& rMiddle{d};
    rMiddle.print();
    return 0;
}
```
```output
A!
D!
```

Through `A&`, `print` is not virtual (virtual only starts at C), so A's runs: answer **A!**. Through a `C&` it would be D!.
:::

## How it shows up in the exam

:::exam
- **Sample 1 Q2** Sensor: abstract `Sensor` with pure virtual `read(double raw) const` and `getType() const`, a virtual destructor, and two children. "Your classes must work correctly when accessed through a `const Sensor*` or `const Sensor&`."
- **Sample 2 Q5** Actuator: pure virtual `command(int delta)` and `report() const`, a base constructor `Actuator(int initialPos)`, and two children that must pass `initialPos` up.
- **Sample 1 Q7** Grandmaster: `Bishop` and `Knight` override the virtual `getType()` and `getPossibleMoves()` of `IChessPiece`.
- Theory: valid upcasting (final sample Q12: only `B b{}; A* a{&b};` and `B b{}; A& a{b};`), non-virtual through a base reference (Q13, A!), the const-mismatch Kahoot, abstract classes can't be instantiated.
:::

### Worked example: Sample 1 Q2, Sensors

Recipe: copy each base signature **exactly** (same `const`), add `override`, fill in the body.

```cpp run
#include <iostream>
#include <string>

class Sensor {
public:
    // Pure virtual: children must provide these
    virtual double read(double raw) const = 0;
    virtual std::string getType() const = 0;
    virtual ~Sensor() = default;
};

class LinearSensor : public Sensor {
public:
    LinearSensor(double scale, double offset) {
        scaleFactor = scale;
        offsetAmount = offset;
    }
    double read(double raw) const override {
        double calibrated = scaleFactor * raw + offsetAmount;
        return calibrated;
    }
    std::string getType() const override {
        return "Linear";
    }

private:
    double scaleFactor{0.0};
    double offsetAmount{0.0};
};

class ClampedSensor : public Sensor {
public:
    ClampedSensor(double minVal, double maxVal) {
        lowerBound = minVal;
        upperBound = maxVal;
    }
    double read(double raw) const override {
        if (raw < lowerBound) {
            return lowerBound;
        }
        if (raw > upperBound) {
            return upperBound;
        }
        return raw;
    }
    std::string getType() const override {
        return "Clamped";
    }

private:
    double lowerBound{0.0};
    double upperBound{0.0};
};

int main() {
    LinearSensor ls{2.0, -5.0};
    const Sensor& s1 = ls;
    std::cout << s1.getType() << ": " << s1.read(10.0) << '\n';

    ClampedSensor cs{0.0, 100.0};
    const Sensor& s2 = cs;
    std::cout << s2.getType() << ": " << s2.read(125.5) << '\n';
    std::cout << s2.read(-10.0) << ", " << s2.read(42.5) << '\n';
    return 0;
}
```
```output
Linear: 15
Clamped: 100
0, 42.5
```

The test uses `const Sensor&`, so only `const` member functions can be called through it. If `read` were missing its `const`, the call would not compile (and it would not override either).

## Traps

:::trap Missing const on the override
The base says `double read(double raw) const`. Writing `double read(double raw)` in the child makes a new function, so the class stays abstract and nothing works through `const Sensor&`. Copy the signature and add `override`: the compiler then catches any mismatch.
:::

:::trap Passing by value
`void report(Sensor s)` or `std::vector<Animal>` copies and slices. Polymorphism only works through `Base&` or `Base*` (`std::vector<Animal*>`). With an abstract base, the by-value version won't even compile.
:::

:::trap Base constructor not called
If the base has only `Actuator(int initialPos)`, the child must write `ServoMotor(int initialPos, int minAngle, int maxAngle) : Actuator(initialPos) { ... }`. Without it the compiler complains that there is no matching constructor `Actuator()`, because it tries to build the base with no arguments.
:::

:::trap Creating an abstract object
`Sensor s{};` does not compile when Sensor has a pure virtual function. `Sensor& s = linear;` and `Sensor* p = &linear;` are fine.
:::

:::trap Child-only functions through a base pointer
`animal->swim()` fails if `swim` is only in Duck. Either add it to the base as virtual, or `dynamic_cast` and check for `nullptr`.
:::

## Practice

:::try Shapes through const Shape&
Make `Shape` abstract with pure virtual `double area() const` and `std::string name() const`, plus a virtual destructor. Write `Rectangle(double width, double height)` and `Circle(double radius)` (use 3.14 for pi). `printShape` must work for both.
```cpp run
#include <iostream>
#include <string>

// TODO: Shape, Rectangle, Circle

int main() {
    std::cout << "start\n";
    // Uncomment when ready:
    // Rectangle rect{3.0, 4.0};
    // Circle circle{2.0};
    // printShape(rect);
    // printShape(circle);
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>

class Shape {
public:
    virtual double area() const = 0;
    virtual std::string name() const = 0;
    virtual ~Shape() = default;
};

class Rectangle : public Shape {
public:
    Rectangle(double width, double height) {
        rectWidth = width;
        rectHeight = height;
    }
    double area() const override {
        return rectWidth * rectHeight;
    }
    std::string name() const override {
        return "Rectangle";
    }

private:
    double rectWidth{0.0};
    double rectHeight{0.0};
};

class Circle : public Shape {
public:
    Circle(double radius) {
        circleRadius = radius;
    }
    double area() const override {
        return 3.14 * circleRadius * circleRadius;
    }
    std::string name() const override {
        return "Circle";
    }

private:
    double circleRadius{0.0};
};

void printShape(const Shape& shape) {
    std::cout << shape.name() << " area " << shape.area() << '\n';
}

int main() {
    std::cout << "start\n";
    Rectangle rect{3.0, 4.0};
    Circle circle{2.0};
    printShape(rect);
    printShape(circle);
    return 0;
}
```
```output
start
Rectangle area 12
Circle area 12.56
```
`printShape` never mentions Rectangle or Circle. Add a Triangle tomorrow and `printShape` works with no changes: that is the payoff of polymorphism.
:::
:::

:::try Actuators (Sample 2 Q5)
`Actuator(int initialPos)`, `getPosition()`, pure virtual `command(int delta)` and `report() const`, virtual destructor. `ServoMotor(initialPos, minAngle, maxAngle)`: command adds delta then clamps to [minAngle, maxAngle]; report prints `Servo at <pos> deg`. `StepperMotor(initialPos, stepSize)`: moves `delta * stepSize`, but on every 3rd call it misses one step (towards zero: `delta - 1` if positive, `delta + 1` if negative, 0 if zero); report prints `Stepper at <pos> steps`.
```cpp run
#include <iostream>

// TODO: Actuator, ServoMotor, StepperMotor

int main() {
    std::cout << "start\n";
    // Uncomment when ready:
    // ServoMotor servo{90, 0, 180};
    // servo.command(120);
    // servo.report();
    // StepperMotor step{0, 5};
    // step.command(2);
    // step.command(3);
    // step.command(2);
    // step.command(-1);
    // step.report();
    // Actuator& any = servo;
    // any.command(-500);
    // any.report();
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class Actuator {
public:
    Actuator(int initialPos) {
        position = initialPos;
    }
    virtual ~Actuator() = default;

    int getPosition() const {
        return position;
    }

    virtual void command(int delta) = 0;
    virtual void report() const = 0;

protected:
    int position{0};  // protected so the children can move it
};

class ServoMotor : public Actuator {
public:
    ServoMotor(int initialPos, int minAngle, int maxAngle)
        : Actuator(initialPos) {
        lowestAngle = minAngle;
        highestAngle = maxAngle;
    }

    void command(int delta) override {
        position = position + delta;
        if (position < lowestAngle) {
            position = lowestAngle;
        } else if (position > highestAngle) {
            position = highestAngle;
        }
    }

    void report() const override {
        std::cout << "Servo at " << position << " deg\n";
    }

private:
    int lowestAngle{0};
    int highestAngle{0};
};

class StepperMotor : public Actuator {
public:
    StepperMotor(int initialPos, int stepSize)
        : Actuator(initialPos) {
        stepDistance = stepSize;
    }

    void command(int delta) override {
        commandCount++;
        int steps = delta;

        // Every 3rd call misses one step
        if (commandCount % 3 == 0) {
            if (delta > 0) {
                steps = delta - 1;
            } else if (delta < 0) {
                steps = delta + 1;
            } else {
                steps = 0;
            }
        }
        position = position + steps * stepDistance;
    }

    void report() const override {
        std::cout << "Stepper at " << position << " steps\n";
    }

private:
    int stepDistance{0};
    int commandCount{0};
};

int main() {
    std::cout << "start\n";
    ServoMotor servo{90, 0, 180};
    servo.command(120);
    servo.report();
    StepperMotor step{0, 5};
    step.command(2);
    step.command(3);
    step.command(2);
    step.command(-1);
    step.report();
    Actuator& any = servo;
    any.command(-500);
    any.report();
    return 0;
}
```
```output
start
Servo at 180 deg
Stepper at 25 steps
Servo at 0 deg
```
`: Actuator(initialPos)` is required because Actuator has no default constructor. `protected` lets the children change `position` while outside code still can't. `commandCount` counts every call, including `delta == 0` ones.
:::
:::

:::try Payroll with a vector of base pointers (Tutorial 9)
`Employee` has a name and pure virtual `double getPay() const`. `FullTimeEmployee(name, salary)` is paid the salary; `PartTimeEmployee(name, hours, rate)` is paid hours times rate. Finish `printTotalPayroll` so it prints each payslip as `<name> is owed $<pay>` and then `Total payroll: $<total>`.
```cpp run
#include <iostream>
#include <string>
#include <vector>

class Employee {
public:
    Employee(const std::string& name) {
        employeeName = name;
    }
    virtual ~Employee() = default;
    std::string getName() const {
        return employeeName;
    }
    virtual double getPay() const = 0;

private:
    std::string employeeName{};
};

// TODO: FullTimeEmployee, PartTimeEmployee

void printTotalPayroll(const std::vector<Employee*>& staff) {
    // TODO
}

int main() {
    std::vector<Employee*> staff{};
    // Uncomment when ready:
    // FullTimeEmployee f{"F", 50000};
    // PartTimeEmployee p{"P", 40, 12};
    // staff.push_back(&f);
    // staff.push_back(&p);
    printTotalPayroll(staff);
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>
#include <vector>

class Employee {
public:
    Employee(const std::string& name) {
        employeeName = name;
    }
    virtual ~Employee() = default;
    std::string getName() const {
        return employeeName;
    }
    virtual double getPay() const = 0;

private:
    std::string employeeName{};
};

class FullTimeEmployee : public Employee {
public:
    FullTimeEmployee(const std::string& name, double salary)
        : Employee{name} {
        yearlySalary = salary;
    }
    double getPay() const override {
        return yearlySalary;
    }

private:
    double yearlySalary{0.0};
};

class PartTimeEmployee : public Employee {
public:
    PartTimeEmployee(const std::string& name, double hours,
                     double rate)
        : Employee{name} {
        hoursWorked = hours;
        hourlyRate = rate;
    }
    double getPay() const override {
        return hoursWorked * hourlyRate;
    }

private:
    double hoursWorked{0.0};
    double hourlyRate{0.0};
};

void printTotalPayroll(const std::vector<Employee*>& staff) {
    double total = 0.0;
    for (Employee* person : staff) {
        double pay = person->getPay();
        std::cout << person->getName() << " is owed $" << pay << '\n';
        total = total + pay;
    }
    std::cout << "Total payroll: $" << total << '\n';
}

int main() {
    std::vector<Employee*> staff{};
    FullTimeEmployee f{"F", 50000};
    PartTimeEmployee p{"P", 40, 12};
    staff.push_back(&f);
    staff.push_back(&p);
    printTotalPayroll(staff);
    return 0;
}
```
```output
F is owed $50000
P is owed $480
Total payroll: $50480
```
The loop calls `getPay()` on each `Employee*` without knowing which kind it is: virtual dispatch picks the right one.
:::
:::

## Cheat sheet

| Word | Meaning |
|---|---|
| Upcasting | base `&` or `*` to a derived object. Automatic, safe. |
| Slicing | copying a derived object into a base **value**: the child part is lost |
| Static binding | non-virtual: the reference's type picks the function, at compile time |
| Dynamic binding | virtual: the real object picks, at run time |
| `virtual` | on the base function: turns on dynamic binding |
| `override` | on the child function: compiler checks it really overrides |
| `final` | no further overrides allowed |
| `= 0` | pure virtual: no body, class becomes abstract |
| Abstract class | can't create one; can use `Base&` and `Base*` |
| `virtual ~Base() = default;` | so `delete basePtr` runs the child destructor too |
| `dynamic_cast<D*>(p)` | D pointer, or `nullptr` if p isn't a D |
| `dynamic_cast<D&>(r)` | D reference, or throws `std::bad_cast` |

- Polymorphism needs both: base reference/pointer AND virtual.
- Once virtual, always virtual. The most-derived version (up to the real object) wins.
- `f() const` and `f()` are different functions: a missing const means no override.
- Non-virtual through a base reference: the base version runs (Q13: A!).
- Child constructors pass base arguments in the `:` list: `: Actuator(initialPos)`.
