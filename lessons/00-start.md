# Start here: the exam and your plan

:::idea
This site teaches the whole MTRN2500 final from zero, one idea at a time, with real code you can run on every page. Work through the lessons in order, follow the 4-day plan, and finish each day by practising the way the exam marks you.
:::

## The exam in one table

| What | Detail |
|---|---|
| When | Wednesday 9 December. Arrive 1:00 pm, start 1:10 pm |
| Where | J17 room 203, seat 52 |
| Bring | UNSW ID and your phone (for the login code) |
| Reading time | 15 minutes, shared by both sections |
| Theory | 15 multiple-choice questions, 20 minutes, 11 marks. On paper, closed book |
| Coding | 7 questions, 120 minutes, 19 marks. On Ed inside Safe Exam Browser, semi-open book with a printed booklet |
| Compiler | `g++ -std=c++17`, the same as the Run button on this site |

Questions 1 to 6 are worth 2.7 marks each and question 7 is worth 2.8. They get harder in order, so aim for about 10 minutes each on Q1 to Q3 and save around 30 minutes for Q7.

:::exam What the lecturers said
At least one coding question will ask you to write a template. Webots is not examined, and deep copy or copy constructors are not assessed. You get partial marks even when your code does not compile, and your best Test run counts, so click Test every time it compiles.
:::

## How the theory section is marked

Single-select questions: tick exactly one box. Ticking two boxes scores zero.

Multi-select questions use this rule:

```text
mark = max(0, right ticked / total right - wrong ticked / total wrong)
```

So a wrong tick costs you part of what your right ticks earned. Only tick what you are sure of. The **Check yourself** boxes and the **Practice** page on this site mark you with exactly this rule.

:::trap Losing marks you already earned
In the coding section, never `#include <bits/stdc++.h>`: Ed may reject it. Include exactly what you use, such as `<stdexcept>`, `<fstream>`, `<sstream>`, `<iomanip>`, `<map>` and `<algorithm>`. Keep each class whole inside its header unless the question tells you to split it.
:::

## How to use this site

Each lesson starts with the big idea, then builds up one concept at a time. Every concept comes with a tiny program you can edit and run.

Try it now. Change the message, then press **Run** (or Ctrl+Enter, Cmd+Enter on a Mac):

```cpp run
#include <iostream>

int main() {
    // change this line and press Run
    std::cout << "Ready for the final" << std::endl;
    return 0;
}
```

```output
Ready for the final
```

The code runs on a real g++ compiler through Compiler Explorer, so you need an internet connection. Errors show in red with the line they point at. Reset puts the original code back.

Some programs read input with `std::cin`. Those editors show an Input box already filled in, and you can change it:

```cpp run stdin=3 4
#include <iostream>

int main() {
    int width = 0;
    int height = 0;
    std::cin >> width >> height;
    std::cout << "Area: " << width * height << std::endl;
    return 0;
}
```

```output
Area: 12
```

:::tip Keyboard
Inside an editor, Tab indents. Press Esc first if you want Tab to move to the next button instead.
:::

You will also meet these boxes:

:::analogy Analogy
An everyday comparison that makes a new idea feel familiar.
:::

:::trap Trap
A mistake that loses marks in the exam. These are worth rereading on exam morning.
:::

:::lecture From the lectures
An example taken from the lecture slides, a lab or a tutorial, so you recognise it in the exam.
:::

:::predict
```cpp
int count = 7;
count = count + 1;
std::cout << count;
```
???
It prints `8`. Predict boxes ask you to guess first, then reveal. Guessing before you look is what makes it stick.
:::

:::try Your first exercise
Make the program print your seat number on its own line, under the room.
```cpp run
#include <iostream>

int main() {
    std::cout << "Room: J17 203" << std::endl;
    return 0;
}
```
:::solution
```cpp run
#include <iostream>

int main() {
    std::cout << "Room: J17 203" << std::endl;
    std::cout << "Seat: 52" << std::endl;
    return 0;
}
```
Each `std::cout` line with `std::endl` prints one line of text.
:::
:::

## Your four days

| Day | Focus |
|---|---|
| Sat 5 Dec | Lessons 01 to 05 quickly (you did these for the midterm), then 09 Exceptions and 10 Streams |
| Sun 6 Dec | Lessons 06 to 08, then 11 Operators and 12 Polymorphism |
| Mon 7 Dec | 13 Templates and 14 Graphs and BFS |
| Tue 8 Dec | 15 Exam technique, then a full timed rehearsal |
| Wed 9 Dec | Warm up with one timed MCQ mock, reread the red trap boxes, leave early |

The **Plan** page has every task with a time estimate and a tick box. Ticks are saved in this browser.

## The other pages

- **Practice**: every theory question from the labs, the sample papers and the midterm, plus a timed mock of 15 questions in 20 minutes.
- **Past papers**: both official coding samples, question by question, with a timer, a plan, where marks are lost and a tested solution.
- **Drills**: the 20 laptop drills and the 7-question mock final in `~/Desktop/UNSW-T3-2026/MTRN2500/final`, with the exact commands to run and test them.

When you finish a lesson, press **Mark lesson as done** at the bottom. The home page then shows your progress and where to pick up next.
