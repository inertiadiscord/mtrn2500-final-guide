# Pointers, the heap and destructors

:::idea
A pointer is a variable that stores the address of another variable, and `new` puts an object on the heap, where it lives until you `delete` it. Every object is destroyed at a predictable moment, and its destructor runs then: knowing that order is final theory question 1.
:::

:::analogy
Memory is a street of numbered houses. A normal variable is a house with a name on it. A pointer is a sticky note with a house number written on it: it is not the house, it tells you where the house is. The stack is a hotel that checks you out automatically when your stay (scope) ends. The heap is a house you buy: it stays yours until you sell it with `delete`, and if you lose the address, it is wasted forever (a memory leak).
:::

## Step 1: addresses and pointers

Every variable lives at an **address** in memory. `&x` (in an expression) gives the address of `x`. A **pointer** is a variable that stores an address. Its type is written with a `*`: an `int*` points to an `int`.

```cpp run
#include <iostream>

int main() {
    int score = 88;
    int* pointer = &score;    // pointer holds the address of score

    std::cout << *pointer << '\n';  // follow the address: 88

    *pointer = 100;              // change score THROUGH the pointer
    std::cout << score << '\n';
    return 0;
}
```
```output
88
100
```

- `int* pointer` in a declaration means "pointer is a pointer to int".
- `*pointer` in an expression means **dereference**: go to the address and use the value there.
- So `*` means two things, and `&` means two things:

| Symbol | In a declaration | In an expression |
|---|---|---|
| `*` | `int* p` makes a pointer | `*p` gets the value it points to |
| `&` | `int& r = x` makes a reference | `&x` gets the address of `x` |

A pointer that points to nothing should hold `nullptr`. Always check before you dereference a pointer that might be null.

```cpp run
#include <iostream>

int main() {
    int* target = nullptr;     // points to nothing yet

    if (target == nullptr) {
        std::cout << "no target\n";
    }

    int distance = 42;
    target = &distance;   // a pointer can move, a reference cannot
    if (target != nullptr) {
        std::cout << "target: " << *target << '\n';
    }
    return 0;
}
```
```output
no target
target: 42
```

Pointers versus references: a pointer can be `nullptr`, can be left uninitialised, and can be pointed somewhere else later. A reference can do none of those. The course rule is to prefer references and only use pointers when you need them.

## Step 2: pointers to objects and the arrow ->

With a pointer to an object, you reach its members with the **arrow operator** `->`. `p->f()` is exactly the same as `(*p).f()`: dereference first, then use the dot. The brackets matter, because `.` binds tighter than `*`.

```cpp run
#include <iostream>

class Robot {
public:
    void print() const {
        std::cout << "Robot " << id << '\n';
    }
    int id{7};
};

int main() {
    Robot robot1{};
    Robot* robot2 = &robot1;    // pointer to robot1
    Robot& robot3 = robot1;     // reference to robot1

    robot1.print();
    robot2->print();            // arrow for a pointer
    (*robot2).print();          // same thing, written long
    robot3.print();             // dot for a reference

    robot2->id = 9;             // changes robot1
    std::cout << robot1.id << '\n';
    return 0;
}
```
```output
Robot 7
Robot 7
Robot 7
Robot 7
9
```

Rule of thumb: object or reference, use `.`; pointer, use `->`.

## Step 3: the stack and the heap

There are two places your objects can live.

| | Stack | Heap |
|---|---|---|
| How you make it | normal variable: `Robot r{};` | `new Robot{}` |
| When it is freed | automatically at the end of its scope | only when you `delete` it |
| Speed | fast | slower (bookkeeping needed) |
| Who cleans up | the compiler | you |

`new` creates an object on the heap and gives back a **pointer** to it. The object has no name; the pointer is how you reach it. `delete` destroys it and frees the memory. For an array, use `new[]` and `delete[]` as a pair.

```cpp run
#include <iostream>

int main() {
    int* single = new int{5};        // one int on the heap
    std::cout << *single << '\n';
    delete single;                   // free it

    int size = 4;
    int* readings = new int[size];   // array of 4 ints on the heap
    for (int i{0}; i < size; ++i) {
        readings[i] = i * 10;
    }
    std::cout << readings[3] << '\n';
    delete[] readings;               // array form: delete[]
    return 0;
}
```
```output
5
30
```

A **memory leak** is heap memory you never `delete`. The program cannot reuse it, and a long-running robot slowly runs out of memory. If the only pointer to it goes out of scope, it is lost for good:

```cpp
void leaky() {
    int* data = new int[1000];
    // ... use data ...
}   // data (the pointer) is gone, the 1000 ints are leaked
```

Match them exactly: `new` with `delete`, `new[]` with `delete[]`.

## Step 4: destructors

A **destructor** is the opposite of a constructor. It runs automatically when an object is destroyed. It is named `~` plus the class name, takes no parameters and has no return type. A class has exactly one destructor; if you do not write one, the compiler provides one that does nothing special.

```cpp run
#include <iostream>
#include <string>

class Lamp {
public:
    Lamp(const std::string& lampName) : name{lampName} {
        std::cout << name << " on\n";
    }
    ~Lamp() {
        std::cout << name << " off\n";
    }
private:
    std::string name{};
};

int main() {
    std::cout << "start\n";
    {
        Lamp desk{"desk"};
        std::cout << "inside the block\n";
    }   // desk goes out of scope here
    std::cout << "end\n";
    return 0;
}
```
```output
start
desk on
inside the block
desk off
end
```

The main job of a destructor: if the constructor did `new`, the destructor does `delete`. Then the memory is always freed, automatically, when the object dies. This pattern is called **RAII** (Resource Acquisition Is Initialisation).

## Step 5: scope and destruction order

This is what final theory question 1 tests. The rules:

1. A stack variable is destroyed at the closing brace `}` of the scope it was made in.
2. Within one scope, objects are destroyed in **reverse order of creation** (last made, first destroyed), like a stack of plates.
3. A function's local variables are destroyed when that function returns.
4. A global variable (made outside every function) is made before `main` starts and destroyed after `main` ends.
5. A heap object is destroyed only when you `delete` it.

```cpp run
#include <iostream>
#include <string>

class Tracker {
public:
    Tracker(const std::string& trackerName) : name{trackerName} {
        std::cout << "make " << name << '\n';
    }
    ~Tracker() {
        std::cout << "destroy " << name << '\n';
    }
private:
    std::string name{};
};

Tracker a{"a"};              // global

void foo() {
    Tracker d{"d"};          // local to foo
}

int main() {
    Tracker b{"b"};
    {
        Tracker c{"c"};
        foo();
    }                        // c dies here
    Tracker e{"e"};
    return 0;
}                            // e, then b die here; a after main
```
```output
make a
make b
make c
make d
destroy d
destroy c
make e
destroy e
destroy b
destroy a
```

Walk through it: `d` dies when `foo` returns. `c` dies at the end of the inner block. At the end of `main`, the two left are `b` and `e`; `e` was made last, so it dies first. The global `a` dies after `main` ends. The second one destroyed is `c`.

### Heap objects and delete

A heap object ignores scope. Its destructor only runs when you `delete` the pointer. Forget the `delete` and the destructor never runs at all.

```cpp run
#include <iostream>

class Probe {
public:
    Probe(int probeId) : id{probeId} {
        std::cout << "probe " << id << " made\n";
    }
    ~Probe() {
        std::cout << "probe " << id << " destroyed\n";
    }
    int getId() const {
        return id;
    }
private:
    int id{0};
};

int main() {
    Probe* first = new Probe{1};
    Probe* second = new Probe{2};
    {
        Probe local{3};
    }                       // local dies here
    delete first;           // first dies when YOU say so
    std::cout << "probe " << second->getId() << " still here\n";
    std::cout << "end of main\n";
    return 0;
}                           // second is never deleted: a leak
```
```output
probe 1 made
probe 2 made
probe 3 made
probe 3 destroyed
probe 1 destroyed
probe 2 still here
end of main
```

Probe 2 never prints "destroyed". That missing line is what a memory leak looks like.

:::tip Copying classes that own memory
If a class does `new` in its constructor and `delete` in its destructor, copying an object of it causes a double delete. The fix (a copy constructor that makes a deep copy) is **not assessed** in this course. Just avoid copying such objects; pass them by reference. Modern C++ also offers smart pointers such as `std::unique_ptr` (Lecture 2.2, optional) that delete for you.
:::

## From the lectures

:::lecture Lecture 2.2: MyCharVec, new[] in the constructor and delete[] in the destructor
The lecture's RAII example. The `char` array lives on the heap; the pointer `mValue` lives inside the object on the stack.
```cpp run
#include <iostream>

class MyCharVec {
public:
    MyCharVec(int n)          // constructor
        : mCapacity{n}
        , mValue{new char[n]} {   // allocate resources
        std::cout << "Constructor is called!\n";
    }
    ~MyCharVec() {            // destructor
        delete[] mValue;      // deallocate resources
        std::cout << "Destructor is called!\n";
    }
    void fill(char m) {
        for (int i {0}; i < mCapacity; ++i) {
            mValue[i] = m;
        }
    }
    void print() const {
        for (int i {0}; i < mCapacity; ++i) {
            std::cout << mValue[i] << '\n';
        }
    }
private:
    int mCapacity{};
    char* mValue{};
};

int main() {
    MyCharVec myCharVec {3};
    myCharVec.fill('a');
    myCharVec.print();
    return 0;
}
```
```output
Constructor is called!
a
a
a
Destructor is called!
```
Nobody calls `~MyCharVec()` by hand. It runs at the closing brace of `main`, and frees the array.
:::

:::lecture Lecture 2.2: (*p). versus ->, and new/delete for one object
```cpp run
#include <iostream>

class Circle {
public:
    Circle(double x, double y, double radius)
        : mX{x}, mY{y}, mRadius{radius} {}
    double getRadius() const {
        return mRadius;
    }
    double getX() const {
        return mX;
    }
    double getY() const {
        return mY;
    }
private:
    double mX{};
    double mY{};
    double mRadius{};
};

int main() {
    Circle circle{0.0, 0.0, 3.0};
    Circle* pCircle{&circle};
    std::cout << "Using (*). : " << (*pCircle).getRadius() << '\n';
    std::cout << "Using -> : " << pCircle->getRadius() << '\n';

    Circle* dpCircle{new Circle(1.0, 2.0, 4.0)};  // on the heap
    std::cout << "Heap circle: " << dpCircle->getRadius() << '\n';
    delete dpCircle;   // remember to free memory
    return 0;
}
```
```output
Using (*). : 3
Using -> : 3
Heap circle: 4
```
:::

## How it shows up in the exam

:::exam Final theory sample, question 1: destruction order
"What variable will be the SECOND destroyed among a, b, c, d and e?" with a global `a`, `b` in `main`, `c` in an inner block that calls `foo()`, `d` inside `foo`, and `e` after the block. The answer is **c**. Full order: d, c, e, b, a. It is exactly the Step 5 program.

Other memory MCQs you have seen:
- **Week 10 Kahoot:** with `Robot* robot2 = &robot1;` and `Robot& robot3 = robot1;`, the valid calls are `robot2->print()` and `robot3.print()`. The lecturer's follow-up: `robot2->print()` equals `(*robot2).print()`.
- **2026 midterm:** after `MyClass myClass1{};`, valid lines are `MyClass* myClass2 {&myClass1};` and `MyClass& myClass2 {myClass1};`. A pointer needs an address; a reference binds to the object itself.
- **Lab 2:** "heap is faster than stack" is **false**. A pointer stores a memory address (on stack or heap). Dereferencing gets the value at the address. `*ptr` dereferences; `&ptr` gets the address of the pointer itself.
:::

Try the same skill on a fresh layout before revealing:

:::predict
```cpp
Tracker x{"x"};            // global
void helper() {
    Tracker y{"y"};
}
int main() {
    Tracker p{"p"};
    helper();
    {
        Tracker q{"q"};
        Tracker r{"r"};
    }
    Tracker s{"s"};
}
```
Which is destroyed FIRST, and which THIRD?
???
Order of destruction: y (when `helper` returns), r, q (reverse order at the end of the inner block), s, p (reverse order at the end of `main`), then x (global, after `main`). So FIRST is **y** and THIRD is **q**.
:::

## Traps

:::trap new[] needs delete[]
`int* a = new int[5];` must be freed with `delete[] a;`. Plain `delete a;` on an array is undefined behaviour.
:::

:::trap Reverse order, not creation order
Within one scope the last object created is the first destroyed. People often answer in creation order by mistake.
:::

:::trap Function locals die before the caller's block ends
A local inside a called function dies when that function returns, which is earlier than any variable of the block that called it.
:::

:::trap Dereferencing nullptr crashes
`int* p = nullptr; std::cout << *p;` compiles but crashes (or worse). Check `p != nullptr` first.
:::

:::trap . versus -> 
`ptr.getRadius()` is an error when `ptr` is a pointer. Use `ptr->getRadius()` or `(*ptr).getRadius()`. Note `*ptr.getRadius()` is also wrong: the dot runs before the star.
:::

## Practice

:::try Change through a pointer
Write `void setToZero(int* value)` that sets the pointed-to int to 0, but does nothing if the pointer is `nullptr`. Call it on `reading` and on a `nullptr`.
```cpp run
#include <iostream>

void setToZero(int* value) {
    // TODO: guard against nullptr, then set *value to 0
}

int main() {
    int reading = 55;
    setToZero(&reading);
    setToZero(nullptr);
    std::cout << reading << '\n';
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

void setToZero(int* value) {
    if (value == nullptr) {
        return;
    }
    *value = 0;
}

int main() {
    int reading = 55;
    setToZero(&reading);
    setToZero(nullptr);
    std::cout << reading << '\n';
    return 0;
}
```
```output
0
```
`&reading` passes the address, and `*value = 0` writes to that address. The guard makes the `nullptr` call safe. This is "pass by pointer", the third option next to by value and by reference (Lab 2 "Passing by").
:::
:::

:::try Plug the leak
`makeReport` creates a `Report` on the heap but never frees it, so "report closed" is never printed. Fix it with one line, so the output becomes `report opened`, `working`, `report closed`.
```cpp run
#include <iostream>

class Report {
public:
    Report() {
        std::cout << "report opened\n";
    }
    ~Report() {
        std::cout << "report closed\n";
    }
};

void makeReport() {
    Report* report = new Report{};
    std::cout << "working\n";
}

int main() {
    makeReport();
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class Report {
public:
    Report() {
        std::cout << "report opened\n";
    }
    ~Report() {
        std::cout << "report closed\n";
    }
};

void makeReport() {
    Report* report = new Report{};
    std::cout << "working\n";
    delete report;
}

int main() {
    makeReport();
    return 0;
}
```
```output
report opened
working
report closed
```
`delete report;` runs the destructor and frees the memory. Even simpler: make it a stack object, `Report report{};`, and its destructor runs automatically at the closing brace.
:::
:::

:::try Exam style: a class that owns a heap array
Implement `class ScoreBoard` with `ScoreBoard(int size)` that allocates `size` ints on the heap, all 0; `void set(int index, int value)`; `int total() const`; and a destructor that frees the array and prints `freed`. Use `new[]` and `delete[]`.
```cpp run
#include <iostream>

class ScoreBoard {
public:
    // TODO: constructor, set, total, destructor

private:
    int count{0};
    int* scores{nullptr};
};

int main() {
    // {
    //     ScoreBoard board{3};
    //     board.set(0, 5);
    //     board.set(2, 7);
    //     std::cout << board.total() << '\n';
    // }
    std::cout << "done\n";
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

class ScoreBoard {
public:
    ScoreBoard(int size) : count{size}, scores{new int[size]} {
        for (int i{0}; i < count; ++i) {
            scores[i] = 0;
        }
    }

    ~ScoreBoard() {
        delete[] scores;
        std::cout << "freed\n";
    }

    void set(int index, int value) {
        scores[index] = value;
    }

    int total() const {
        int sum = 0;
        for (int i{0}; i < count; ++i) {
            sum = sum + scores[i];
        }
        return sum;
    }

private:
    int count{0};
    int* scores{nullptr};
};

int main() {
    {
        ScoreBoard board{3};
        board.set(0, 5);
        board.set(2, 7);
        std::cout << board.total() << '\n';
    }
    std::cout << "done\n";
    return 0;
}
```
```output
12
freed
done
```
`new int[size]` in the initialiser list, `delete[]` in the destructor: RAII. `freed` prints before `done` because `board` dies at the end of its block. In real code you would use `std::vector<int>` (next lesson) and need no destructor at all.
:::
:::

## Cheat sheet

| Fact | Example |
|---|---|
| Address of | `&x` |
| Pointer | `int* p = &x;` |
| Dereference | `*p` (the value at the address) |
| Empty pointer | `nullptr`; check before using |
| Arrow | `p->f()` equals `(*p).f()` |
| Object or reference | use `.` |
| Heap | `new T{...}` returns a pointer; `delete p;` |
| Heap array | `new T[n]` with `delete[] p;` |
| Leak | heap memory never deleted |
| Destructor | `~ClassName()`, runs automatically, one per class |
| Destruction order | reverse of creation in each scope |
| Function locals | die when the function returns |
| Globals | made before `main`, destroyed after `main` |
| Heap objects | destroyed only by `delete` |
| Not assessed | copy constructors, deep copy |
