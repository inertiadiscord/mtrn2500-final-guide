# Inheritance and access

:::idea
Inheritance lets a new class start with everything an existing class has, then add or change parts. You write `class Circle : public Shape`, and a `Circle` "is a" `Shape` with extra features.
:::

:::analogy
A new car model is built on an existing chassis. The engineers do not redesign the wheels and engine; they take the base platform and add a sunroof. The base platform is built first on the assembly line, then the extras go on top. When the car is scrapped, the extras come off first, then the platform.
:::

## Step 1: a base class and a derived class

The existing class is the **base class** (also called the parent or superclass). The new one is the **derived class** (child or subclass). The derived class gets all the base class's members for free.

```cpp run
#include <iostream>
#include <string>

class Shape {
public:
    std::string getColour() const {
        return colour;
    }
    void setColour(const std::string& newColour) {
        colour = newColour;
    }
private:
    std::string colour{"orange"};
};

class Circle : public Shape {      // Circle inherits from Shape
public:
    double getRadius() const {
        return radius;
    }
private:
    double radius{2.0};
};

int main() {
    Circle circle{};
    circle.setColour("blue");      // from Shape
    std::cout << circle.getColour() << ' '
              << circle.getRadius() << '\n';
    return 0;
}
```
```output
blue 2
```

`class Circle : public Shape` reads "Circle inherits publicly from Shape". `Circle` never declared `getColour`, yet it has one. Inheritance models an **is-a** relationship: a circle is a shape. If A inherits from B, then A is-a B.

Why bother? Shared code (the colour) is written once in the base, and each derived class only adds what is special about it. Fixing a bug in `Shape` fixes it for every shape.

## Step 2: private, protected and public members

The base class's `private` members are still **inside** every derived object, but the derived class's code **cannot touch them**. If the derived class needs direct access, the base marks them `protected`.

| Base member is... | Base class itself | Derived class code | Outside code (`main`) |
|---|---|---|---|
| `public` | yes | yes | yes |
| `protected` | yes | yes | no |
| `private` | yes | **no** | no |

```cpp run
#include <iostream>

class Vehicle {
public:
    int getWheels() const {
        return wheels;
    }
protected:
    int speed{0};          // derived classes may use this
private:
    int wheels{4};         // only Vehicle may use this
};

class Car : public Vehicle {
public:
    void accelerate() {
        speed = speed + 10;               // fine: protected
        // wheels = 3;                    // error: private in Vehicle
        std::cout << "speed " << speed
                  << ", wheels " << getWheels() << '\n';
    }
};

int main() {
    Car car{};
    car.accelerate();
    car.accelerate();
    // car.speed = 99;    // error: protected, not public
    return 0;
}
```
```output
speed 10, wheels 4
speed 20, wheels 4
```

The derived class reaches the private `wheels` only through the public getter `getWheels()`. That is the normal way to use private base data.

## Step 3: public, protected and private inheritance

The word after the colon (`: public Base`) is the **inheritance access specifier**. It can lower (never raise) how visible the base's members are once they arrive in the derived class:

| Member in Base | `: public Base` | `: protected Base` | `: private Base` |
|---|---|---|---|
| public | public | protected | private |
| protected | protected | protected | private |
| private | inaccessible | inaccessible | inaccessible |

Read a column top to bottom. With `public` inheritance, everything keeps its level. With `protected`, public members drop to protected. With `private`, everything drops to private. A base's `private` members are **never** reachable from the derived class, whatever you write.

```cpp
class Base {
public:
    int a{};
protected:
    int b{};
private:
    int c{};
};

class Derived : protected Base {
public:
    void foo() {
        a = 1;     // fine: a is now protected inside Derived
        b = 2;     // fine: protected
        // c = 3;  // ERROR: private in Base
    }
};

int main() {
    Derived d{};
    // d.a = 5;    // ERROR: protected inheritance made a protected
}
```

If you leave the word out, a `class` inherits **privately** and a `struct` inherits **publicly** (the same default as their members). The course rule: **always write `public`**, it is what the exam wants.

## Step 4: construction and destruction order

A derived object has a base part and a derived part. Building it goes from the inside out:

1. the **base** class constructor runs first,
2. then the derived class's **member variables** are initialised (in the order they are declared),
3. then the body of the **derived** constructor runs.

Destruction is the exact **reverse**: derived destructor body, then members, then base.

```cpp run
#include <iostream>

class Engine {
public:
    Engine() {
        std::cout << "  Engine (member) built\n";
    }
    ~Engine() {
        std::cout << "  Engine (member) removed\n";
    }
};

class Vehicle {
public:
    Vehicle() {
        std::cout << "  Vehicle (base) built\n";
    }
    ~Vehicle() {
        std::cout << "  Vehicle (base) removed\n";
    }
};

class Truck : public Vehicle {
public:
    Truck() {
        std::cout << "  Truck (derived) built\n";
    }
    ~Truck() {
        std::cout << "  Truck (derived) removed\n";
    }
private:
    Engine engine{};
};

int main() {
    std::cout << "make truck:\n";
    {
        Truck truck{};
        std::cout << "end of block:\n";
    }
    return 0;
}
```
```output
make truck:
  Vehicle (base) built
  Engine (member) built
  Truck (derived) built
end of block:
  Truck (derived) removed
  Engine (member) removed
  Vehicle (base) removed
```

The order is fixed by the language, not by the order you write things in the constructor.

## Step 5: calling a base constructor

If the base class needs arguments, the derived constructor passes them on by calling the base constructor **first in its member initialiser list**:

```cpp run
#include <iostream>
#include <string>

class Shape {
public:
    Shape(const std::string& shapeColour) : colour{shapeColour} {}
    std::string getColour() const {
        return colour;
    }
private:
    std::string colour{};
};

class Circle : public Shape {
public:
    Circle(const std::string& circleColour, double circleRadius)
        : Shape{circleColour}, radius{circleRadius} {}

    void describe() const {
        std::cout << getColour() << " circle, r = " << radius << '\n';
    }
private:
    double radius{0.0};
};

int main() {
    Circle sun{"yellow", 5.0};
    sun.describe();
    return 0;
}
```
```output
yellow circle, r = 5
```

`: Shape{circleColour}` hands the colour to the base constructor. The derived class could not set `colour` itself, because it is private in `Shape`; passing it to the base constructor is the clean way.

If you do not call a base constructor, the compiler calls the base's **default** constructor. If the base has no default constructor (because it only has `Shape(const std::string&)`), that is a compile error, so you **must** call it in the list.

## Step 6: redefining a base function, and a preview of upcasting

A derived class can define a function with the same name as one in the base. Calls on a derived object then use the derived version. You can still reach the base version with `Base::`.

```cpp run
#include <iostream>
#include <string>

class Animal {
public:
    std::string sound() const {
        return "...";
    }
};

class Dog : public Animal {
public:
    std::string sound() const {
        return "Woof";
    }
};

int main() {
    Dog rex{};
    std::cout << rex.sound() << '\n';           // Dog's version
    std::cout << rex.Animal::sound() << '\n';   // Animal's version

    Animal& asAnimal = rex;      // upcast: a Dog seen as an Animal
    std::cout << asAnimal.sound() << '\n';      // Animal's version!
    return 0;
}
```
```output
Woof
...
...
```

The last line is the interesting one. `Animal& asAnimal = rex;` is called **upcasting**: treating a derived object through a base reference (or pointer). This is allowed because a Dog is-an Animal. It is how you keep many different shapes or sensors in one list, such as a `std::vector<Animal*>`.

But without extra help, a call through the base reference uses the **base** version, so the dog says "...". The fix is the keyword `virtual`, which is lesson 12 (polymorphism). Both final sample papers use exactly this: a base class with `virtual` functions, derived classes that override them, and calls through `const Sensor&` or `Actuator*`.

## From the lectures

:::lecture Lecture 4.1: order of construction down a chain
```cpp run
#include <iostream>

class A {
public:
    A() { std::cout << "A\n"; }
};
class B : public A {
public:
    B() { std::cout << "B\n"; }
};
class C : public B {
public:
    C() { std::cout << "C\n"; }
};
class D : public C {
public:
    D() { std::cout << "D\n"; }
};

int main() {
    std::cout << "Constructing A: \n";
    A a {};
    std::cout << "Constructing B: \n";
    B b {};
    std::cout << "Constructing C: \n";
    C c {};
    std::cout << "Constructing D: \n";
    D d {};
    return 0;
}
```
```output
Constructing A: 
A
Constructing B: 
A
B
Constructing C: 
A
B
C
Constructing D: 
A
B
C
D
```
Each object builds its whole ancestry from the top. A `D` is an A, then a B, then a C, then a D.
:::

:::lecture Lecture 4.1: base constructed first, destroyed last
```cpp run
#include <iostream>
#include <string>

class Shape {
public:
    Shape(const std::string& color = "orange") : mColor{color} {
        std::cout << "Base constructed.\n";
    }
    ~Shape() {
        std::cout << "Base destructed.\n";
    }
private:
    std::string mColor{};
};

class Circle : public Shape {
public:
    Circle(double radius = 2.0) : mRadius{radius} {
        std::cout << "Derived constructed.\n";
    }
    ~Circle() {
        std::cout << "Derived destructed.\n";
    }
    double getRadius() const {
        return mRadius;
    }
private:
    double mRadius{};
};

int main() {
    Shape shape{};
    Circle circle{};
    return 0;
}
```
```output
Base constructed.
Base constructed.
Derived constructed.
Derived destructed.
Base destructed.
Base destructed.
```
Line by line: `shape` prints one "Base constructed". `circle` prints "Base constructed" then "Derived constructed". At the end of `main`, `circle` (made last) dies first: "Derived destructed", "Base destructed". Then `shape`: "Base destructed".
:::

## How it shows up in the exam

:::exam Inheritance in both halves of the exam
- **2026 midterm MCQ:** `class B : public A` with constructors and destructors printing; `B b{};` prints **`A B ~B ~A`**.
- **Week 10 Kahoot:** construction is base then derived, destruction is the reverse. **Protected** member data is visible to the base class and its derived classes. **Private** member data is visible to the base class only.
- **Midterm theory sample:** in `class A { double mData{}; public: ... };` with `class B : public A`, `mData` is visible to **class A (and its friends) only**: it was private by default.
- **Lab 4:** with `class Derived : protected Base`, a member function of `Derived` can use `a`, `b`, `d`, `e`, `f`, but not `c` (private in Base). Outside code holding a `Derived` can only use `d` (Derived's own public member).
- **Lab 4:** inheritance means "A is-a B"; reasons to use it are specialising a general class, adding features without rewriting, and reusing common code.
- **2026 midterm coding, Travelling Robots:** `TeleportingRobot` derives from `TravellingRobot`, gets all the move functions, adds a constructor `TeleportingRobot(int x, int y)` and `teleport(int x, int y)`. The position had to be reachable from the derived class (protected, or set through a base constructor).
:::

A worked example in that style: a base `Lamp` and a derived `DimmableLamp`.

```cpp run
#include <iostream>

class Lamp {
public:
    Lamp() = default;
    Lamp(bool startOn) : isOn{startOn} {}

    void toggle() {
        isOn = !isOn;
    }
    bool getIsOn() const {
        return isOn;
    }

protected:
    bool isOn{false};
};

class DimmableLamp : public Lamp {
public:
    DimmableLamp(int startLevel) : Lamp{true}, level{startLevel} {}

    void dim() {
        if (isOn && level > 0) {
            level = level - 1;
        }
        if (level == 0) {
            isOn = false;      // protected, so the derived class can
        }
    }
    int getLevel() const {
        return level;
    }

private:
    int level{0};
};

int main() {
    DimmableLamp lamp{2};
    std::cout << lamp.getIsOn() << ' ' << lamp.getLevel() << '\n';
    lamp.dim();
    lamp.dim();
    std::cout << lamp.getIsOn() << ' ' << lamp.getLevel() << '\n';
    lamp.toggle();                       // inherited from Lamp
    std::cout << lamp.getIsOn() << '\n';
    return 0;
}
```
```output
1 2
0 0
1
```

Checklist used: `public` inheritance; base constructor called first in the list (`Lamp{true}`); shared state the child must change is `protected`; inherited functions (`toggle`, `getIsOn`) are not rewritten.

## Traps

:::trap Forgetting public
`class Car : Vehicle` is **private** inheritance for a class. Every inherited public function becomes private, and `car.getWheels()` in `main` fails. Write `: public Vehicle`.
:::

:::trap Private base members are not reachable
Even with public inheritance, derived code cannot use the base's `private` members. Use `protected`, a getter, or the base constructor.
:::

:::trap Base needs arguments but you did not pass them
If the base has only `Base(int x)`, the derived constructor must call `Base{...}` in its initialiser list, or it does not compile.
:::

:::trap Destruction is reverse
Base constructor first, base destructor **last**. `A B ~A ~B` is a classic wrong option.
:::

:::trap Redefining is not overriding
Without `virtual`, a call through a base reference or pointer uses the base version. That is lesson 12; for now, just know `Base& b = derived; b.f();` calls `Base::f`.
:::

## Practice

:::try Construction order with a member
Predict the output, then run it. `Kit` is a member of `Robot`, and `Robot` derives from `Machine`.
```cpp run
#include <iostream>

class Machine {
public:
    Machine() { std::cout << "Machine\n"; }
    ~Machine() { std::cout << "~Machine\n"; }
};

class Kit {
public:
    Kit() { std::cout << "Kit\n"; }
    ~Kit() { std::cout << "~Kit\n"; }
};

class Robot : public Machine {
public:
    Robot() { std::cout << "Robot\n"; }
    ~Robot() { std::cout << "~Robot\n"; }
private:
    Kit kit{};
};

int main() {
    Robot robot{};
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class Machine {
public:
    Machine() { std::cout << "Machine\n"; }
    ~Machine() { std::cout << "~Machine\n"; }
};

class Kit {
public:
    Kit() { std::cout << "Kit\n"; }
    ~Kit() { std::cout << "~Kit\n"; }
};

class Robot : public Machine {
public:
    Robot() { std::cout << "Robot\n"; }
    ~Robot() { std::cout << "~Robot\n"; }
private:
    Kit kit{};
};

int main() {
    Robot robot{};
    return 0;
}
```
```output
Machine
Kit
Robot
~Robot
~Kit
~Machine
```
Base first, then members, then the derived body. Destruction mirrors it exactly.
:::
:::

:::try Pass the name to the base
`Employee` stores a name and has `getName()`. Write `Manager : public Employee` with a constructor `Manager(const std::string& name, int teamSize)` that passes the name to `Employee`, plus `void describe() const` printing `<name> manages <teamSize>`.
```cpp run
#include <iostream>
#include <string>

class Employee {
public:
    Employee(const std::string& employeeName) : name{employeeName} {}
    std::string getName() const {
        return name;
    }
private:
    std::string name{};
};

// TODO: class Manager

int main() {
    // Manager boss{"Leo", 12};
    // boss.describe();
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <string>

class Employee {
public:
    Employee(const std::string& employeeName) : name{employeeName} {}
    std::string getName() const {
        return name;
    }
private:
    std::string name{};
};

class Manager : public Employee {
public:
    Manager(const std::string& name, int teamSize)
        : Employee{name}, team{teamSize} {}

    void describe() const {
        std::cout << getName() << " manages " << team << '\n';
    }
private:
    int team{0};
};

int main() {
    Manager boss{"Leo", 12};
    boss.describe();
    return 0;
}
```
```output
Leo manages 12
```
`Employee` has no default constructor, so `Manager` must call `Employee{name}`. `name` is private in `Employee`, so `describe` reads it through the public `getName()`.
:::
:::

:::try Exam style: a resettable ticker
`Ticker` has a default constructor (count 0), `void tick()` adding 1, and `int getCount() const`. Write `ResettableTicker`, deriving from `Ticker`, with a constructor `ResettableTicker(int start)` that starts the count at `start` and `void reset(int value)` that sets the count. You may change `Ticker`'s `private:` to `protected:`.
```cpp run
#include <iostream>

class Ticker {
public:
    void tick() {
        count = count + 1;
    }
    int getCount() const {
        return count;
    }
private:
    int count{0};
};

// TODO: class ResettableTicker

int main() {
    Ticker plain{};
    plain.tick();
    std::cout << plain.getCount() << '\n';
    // ResettableTicker fancy{10};
    // fancy.tick();
    // std::cout << fancy.getCount() << '\n';
    // fancy.reset(3);
    // fancy.tick();
    // std::cout << fancy.getCount() << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class Ticker {
public:
    void tick() {
        count = count + 1;
    }
    int getCount() const {
        return count;
    }
protected:
    int count{0};
};

class ResettableTicker : public Ticker {
public:
    ResettableTicker(int start) {
        count = start;
    }
    void reset(int value) {
        count = value;
    }
};

int main() {
    Ticker plain{};
    plain.tick();
    std::cout << plain.getCount() << '\n';
    ResettableTicker fancy{10};
    fancy.tick();
    std::cout << fancy.getCount() << '\n';
    fancy.reset(3);
    fancy.tick();
    std::cout << fancy.getCount() << '\n';
    return 0;
}
```
```output
1
11
4
```
`count` must be `protected` so the derived constructor and `reset` can write it. The `Ticker` part is built first (count 0), then the `ResettableTicker` body sets it to `start`. `tick` and `getCount` are inherited unchanged. A second valid design adds a `Ticker(int start)` constructor and calls `Ticker{start}` from the derived list.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| Inherit | `class Circle : public Shape { ... };` |
| Relationship | derived is-a base |
| `protected` | base and derived can use; outside cannot |
| Base `private` | never reachable from derived (still exists inside it) |
| public inheritance | levels kept |
| protected inheritance | public becomes protected |
| private inheritance | public and protected become private |
| Default | `class`: private inheritance; `struct`: public |
| Build order | base, then members, then derived body |
| Destroy order | derived body, then members, then base |
| Call base constructor | `Circle(...) : Shape{colour}, radius{r} {}` |
| Base version | `obj.Base::f()` |
| Upcast | `Base& b = derived;` (needs `virtual` to call derived versions) |
