# Q7 skills: BFS and ordering

:::idea
Both sample papers end with a question that is really a search: the fewest chess moves from one square to another (Sample 1 Q7) and a study plan where every course comes after its prerequisites (Sample 2 Q7). Two short patterns, breadth-first search and "pick the smallest ready item", solve both.
:::

:::analogy
Breadth-first search is a ripple in a pond. Drop a stone at the start: the first ring is everything one step away, the next ring everything two steps away, and so on. The first ring that touches the goal tells you the fewest steps.
:::

## Step 1: a graph is a map of neighbours

A **graph** is a set of places (called **nodes**) and the links between them (called **edges**). In C++ the simplest way to store one is a map from each node to the list of nodes you can reach in one step:

```cpp run
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // node -> where you can go from there
    std::map<std::string, std::vector<std::string>> neighbours{};
    neighbours["A"] = {"B", "C"};
    neighbours["B"] = {"A", "D"};
    neighbours["C"] = {"A", "D"};
    neighbours["D"] = {"B", "C", "E"};
    neighbours["E"] = {"D"};

    for (auto const& [node, nextList] : neighbours) {
        std::cout << node << " ->";
        for (const std::string& next : nextList) {
            std::cout << ' ' << next;
        }
        std::cout << '\n';
    }
    return 0;
}
```
```output
A -> B C
B -> A D
C -> A D
D -> B C E
E -> D
```

Drawn out, this graph is:

```text
    B
   / \
  A   D --- E
   \ /
    C
```

## Step 2: BFS by hand

**Breadth-first search (BFS)** visits nodes in order of distance from the start. It needs two things:

- a **queue** (`std::queue`): a line where you join at the back and leave from the front, so the oldest waiting node is handled first;
- a **distance map**: the fewest steps to each node seen so far. A node already in the map has been seen, so it is never added twice.

The loop: take the front node off the queue; for each neighbour not yet seen, record its distance as (this node's distance + 1) and add it to the back of the queue.

From A on the graph above:

| Step | Take | New neighbours (distance) | Queue after |
|---|---|---|---|
| start | | A (0) | [A] |
| 1 | A | B (1), C (1) | [B, C] |
| 2 | B | D (2) (A already seen) | [C, D] |
| 3 | C | none (A, D seen) | [D] |
| 4 | D | E (3) (B, C seen) | [E] |
| 5 | E | none | [] |

Final distances: A 0, B 1, C 1, D 2, E 3. The program below prints the same trace.

```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <string>
#include <vector>

int main() {
    std::map<std::string, std::vector<std::string>> neighbours{};
    neighbours["A"] = {"B", "C"};
    neighbours["B"] = {"A", "D"};
    neighbours["C"] = {"A", "D"};
    neighbours["D"] = {"B", "C", "E"};
    neighbours["E"] = {"D"};

    std::map<std::string, int> distance{};
    std::queue<std::string> toVisit{};
    distance["A"] = 0;
    toVisit.push("A");

    while (!toVisit.empty()) {
        std::string current = toVisit.front();
        toVisit.pop();
        std::cout << "take " << current << ":";

        for (const std::string& next : neighbours[current]) {
            // Only nodes we have not seen yet
            if (distance.count(next) == 0) {
                distance[next] = distance[current] + 1;
                toVisit.push(next);
                std::cout << " add " << next << "(" << distance[next]
                          << ")";
            }
        }
        std::cout << '\n';
    }
    return 0;
}
```
```output
take A: add B(1) add C(1)
take B: add D(2)
take C:
take D: add E(3)
take E:
```

## Step 3: fewest steps to a goal

Wrap it in a function. Return as soon as the goal comes off the queue. If the queue runs out first, the goal can't be reached: throw.

```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <stdexcept>
#include <string>
#include <vector>

int fewestSteps(
    std::map<std::string, std::vector<std::string>> neighbours,
    const std::string& start, const std::string& goal) {
    std::map<std::string, int> distance{};
    std::queue<std::string> toVisit{};
    distance[start] = 0;
    toVisit.push(start);

    while (!toVisit.empty()) {
        std::string current = toVisit.front();
        toVisit.pop();

        if (current == goal) {
            return distance[current];
        }

        for (const std::string& next : neighbours[current]) {
            if (distance.count(next) == 0) {
                distance[next] = distance[current] + 1;
                toVisit.push(next);
            }
        }
    }
    throw std::runtime_error("goal not reachable");
}

int main() {
    std::map<std::string, std::vector<std::string>> neighbours{};
    neighbours["A"] = {"B", "C"};
    neighbours["B"] = {"A", "D"};
    neighbours["C"] = {"A", "D"};
    neighbours["D"] = {"B", "C", "E"};
    neighbours["E"] = {"D"};
    neighbours["F"] = {};   // an island

    std::cout << fewestSteps(neighbours, "A", "E") << '\n';
    std::cout << fewestSteps(neighbours, "A", "A") << '\n';
    try {
        fewestSteps(neighbours, "A", "F");
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error: " << e.what() << '\n';
    }
    return 0;
}
```
```output
3
0
runtime_error: goal not reachable
```

Why BFS gives the **fewest** steps: it finishes every distance-1 node before any distance-2 node, so the first time the goal comes off the queue, no shorter path can exist.

## Step 4: chess squares and knight moves

In Sample 1 Q7 a square is a `std::pair<char, int>`: the column letter `'a'` to `'h'` and the row number 1 to 8. `.first` is the column, `.second` the row. Letters are numbers underneath, so `'c' + 1` is `'d'`.

A knight jumps in an L: two squares one way, one square sideways. That is 8 possible jumps; keep only the ones that stay on the board.

```cpp run
#include <iostream>
#include <set>
#include <utility>
#include <vector>

std::set<std::pair<char, int>> knightMoves(
    std::pair<char, int> position) {
    std::set<std::pair<char, int>> moves{};

    // The eight L-shaped jumps (column step, row step)
    std::vector<std::pair<int, int>> jumps{
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};

    for (const std::pair<int, int>& jump : jumps) {
        char col = position.first + jump.first;
        int row = position.second + jump.second;

        // Only keep squares still on the board
        if (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
        }
    }
    return moves;
}

int main() {
    std::set<std::pair<char, int>> fromE4 = knightMoves({'e', 4});
    for (const std::pair<char, int>& square : fromE4) {
        std::cout << square.first << square.second << '\n';
    }
    std::cout << "from a1: " << knightMoves({'a', 1}).size() << '\n';
    return 0;
}
```
```output
c3
c5
d2
d6
f2
f6
g3
g5
from a1: 2
```

A `std::set` keeps the squares sorted (by column, then row) and ignores duplicates. Those are exactly the 8 squares the paper lists for e4. From the corner a1 only 2 jumps stay on the board.

## Step 5: fewest knight moves with BFS

Same BFS as Step 3. The only changes: the node type is `std::pair<char, int>`, and the neighbours come from `knightMoves` instead of a map.

```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stdexcept>
#include <utility>
#include <vector>

std::set<std::pair<char, int>> knightMoves(
    std::pair<char, int> position) {
    std::set<std::pair<char, int>> moves{};
    std::vector<std::pair<int, int>> jumps{
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
    for (const std::pair<int, int>& jump : jumps) {
        char col = position.first + jump.first;
        int row = position.second + jump.second;
        if (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
        }
    }
    return moves;
}

int fewestKnightMoves(std::pair<char, int> start,
                      std::pair<char, int> goal) {
    std::map<std::pair<char, int>, int> distance{};
    std::queue<std::pair<char, int>> toVisit{};
    distance[start] = 0;
    toVisit.push(start);

    while (!toVisit.empty()) {
        std::pair<char, int> square = toVisit.front();
        toVisit.pop();
        if (square == goal) {
            return distance[square];
        }
        for (const std::pair<char, int>& next : knightMoves(square)) {
            if (distance.count(next) == 0) {
                distance[next] = distance[square] + 1;
                toVisit.push(next);
            }
        }
    }
    throw std::runtime_error("Impossible!");
}

int main() {
    std::cout << fewestKnightMoves({'a', 1}, {'a', 1}) << '\n';
    std::cout << fewestKnightMoves({'b', 1}, {'c', 3}) << '\n';
    std::cout << fewestKnightMoves({'a', 1}, {'c', 2}) << '\n';
    std::cout << fewestKnightMoves({'a', 1}, {'h', 8}) << '\n';
    return 0;
}
```
```output
0
1
1
6
```

These match the knight rows of the paper's table.

## Step 6: DFS, briefly

**Depth-first search (DFS)** goes as deep as it can down one path before backing up, usually with recursion (a function calling itself). It visits everything reachable, but it does **not** find the fewest steps. For "fewest moves", always use BFS.

```cpp run
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

void visitDeep(std::map<std::string, std::vector<std::string>>& graph,
               const std::string& node, std::set<std::string>& seen) {
    seen.insert(node);
    std::cout << "visit " << node << '\n';
    for (const std::string& next : graph[node]) {
        if (seen.count(next) == 0) {
            visitDeep(graph, next, seen);   // go deeper first
        }
    }
}

int main() {
    std::map<std::string, std::vector<std::string>> graph{};
    graph["A"] = {"B", "C"};
    graph["B"] = {"A", "D"};
    graph["C"] = {"A", "D"};
    graph["D"] = {"B", "C", "E"};
    graph["E"] = {"D"};

    std::set<std::string> seen{};
    visitDeep(graph, "A", seen);
    return 0;
}
```
```output
visit A
visit B
visit D
visit C
visit E
```

DFS reaches C through D (A, B, D, C), even though C is one step from A. BFS would have visited A, B, C, D, E.

## Step 7: ordering with prerequisites

Sample 2 Q7 wants a study plan: every course must come after all its prerequisites, and "whenever several courses are available, always choose the alphabetically smallest first". The recipe:

1. Store `std::map<std::string, std::set<std::string>>`: course to its direct prerequisites. Map and set are both sorted alphabetically.
2. Repeat until every course is in the plan: walk the courses in sorted order and take the **first** one that is not taken yet and whose prerequisites are all taken.

Because the walk is in sorted order, "the first ready one" is the alphabetically smallest ready one.

```cpp run
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

int main() {
    std::map<std::string, std::set<std::string>> prereqs{};
    prereqs["COMP1511"] = {};
    prereqs["MATH1131"] = {};
    prereqs["MATH1231"] = {"MATH1131"};
    prereqs["MTRN2500"] = {"COMP1511", "MATH1131"};
    prereqs["MTRN3500"] = {"MATH1231", "MTRN2500"};

    std::vector<std::string> plan{};
    std::set<std::string> taken{};

    while (plan.size() < prereqs.size()) {
        for (auto const& [course, needs] : prereqs) {
            if (taken.count(course) == 1) {
                continue;  // already in the plan
            }
            bool ready = true;
            for (const std::string& need : needs) {
                if (taken.count(need) == 0) {
                    ready = false;
                }
            }
            if (ready) {
                plan.push_back(course);
                taken.insert(course);
                break;  // start again from the smallest
            }
        }
    }

    for (const std::string& course : plan) {
        std::cout << course << '\n';
    }
    return 0;
}
```
```output
COMP1511
MATH1131
MATH1231
MTRN2500
MTRN3500
```

The `break` is the key line: after taking one course, start the scan again from the top, so a smaller course that just became ready gets picked next. (This is called a topological sort.)

## From the lectures

:::lecture Lab 5 quiz: the right container for a line
Lab 5 asked "What data structure would best represent a line of customers at a cashier?" Answer: `std::queue`, because of its `push` (join the back) and `pop` (leave from the front). BFS is exactly that line: the squares waiting to be explored. There was no BFS lecture; Q7 combines tools you already met (`std::queue`, `std::map`, `std::set`, `std::pair`, exceptions).

```cpp run
#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> line{};
    line.push("Ana");    // joins the back
    line.push("Ben");
    line.push("Cal");

    while (!line.empty()) {
        std::cout << "serving " << line.front() << '\n';
        line.pop();      // leaves from the front
    }
    return 0;
}
```
```output
serving Ana
serving Ben
serving Cal
```

First in, first out: whoever joined first is served first. That is what makes BFS finish every distance-1 square before any distance-2 square.
:::

## How it shows up in the exam

:::exam
**Sample 1 Q7 Grandmaster** (2.8 marks; its Ed build uses `-std=c++14`, so **no** `auto const& [a, b]` structured bindings: use `.first` and `.second`).

- Part A: `Bishop` and `Knight` override `getType()`, `getPossibleMoves()` (Step 4, plus the bishop's sliding version below) and `getPossibleFutureMoves(n)`: the squares reachable in **exactly** n moves. Start a set with the current square, then n times replace it with every square one move from anything in it.
- Part B: `playGame(pieceType, start, goal)`: throw `invalid_argument` for a type that is not "knight" or "bishop" (check first), BFS for the fewest moves (Step 5), throw `runtime_error` if impossible.
- A bishop slides diagonally: for each of the 4 directions, keep stepping until you leave the board, adding every square on the way.
- Spec error to know about: the example table says bishop c1 to e2 takes **2** moves. That is impossible: a bishop never changes square colour, and c1 is dark while e2 is light (add column number and row: c1 is 3 + 1 = 4, even; e2 is 5 + 2 = 7, odd). A correct BFS throws `runtime_error` there, like the a1 to b1 row.

**Sample 2 Q7 Prerequisites** (2.8 marks):

- `getAllPrerequisites(course)`: BFS backwards through the prerequisite links, collecting every course found into a set.
- `canEnrol`: not already completed, and every course from `getAllPrerequisites` is completed.
- `getStudyPlan(target)`: take the target plus all its prerequisites, then Step 7's loop over just those courses.
- Every method throws `invalid_argument` if the course is not in the handbook: guard first.
:::

### Bishop moves, sliding until the edge

```cpp run
#include <iostream>
#include <set>
#include <utility>
#include <vector>

std::set<std::pair<char, int>> bishopMoves(
    std::pair<char, int> position) {
    std::set<std::pair<char, int>> moves{};
    // The four diagonal directions (column step, row step)
    std::vector<std::pair<int, int>> directions{
        {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};

    for (const std::pair<int, int>& direction : directions) {
        char col = position.first + direction.first;
        int row = position.second + direction.second;
        // Keep sliding until we fall off the board
        while (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
            col = col + direction.first;
            row = row + direction.second;
        }
    }
    return moves;
}

int main() {
    std::set<std::pair<char, int>> fromC4 = bishopMoves({'c', 4});
    std::cout << fromC4.size() << " squares:";
    for (const std::pair<char, int>& square : fromC4) {
        std::cout << ' ' << square.first << square.second;
    }
    std::cout << '\n';
    return 0;
}
```
```output
11 squares: a2 a6 b3 b5 d3 d5 e2 e6 f1 f7 g8
```

The same 11 squares the paper lists for a bishop on c4.

## Traps

:::trap Forgetting the visited check
Without `if (distance.count(next) == 0)`, BFS keeps re-adding squares it has seen and never ends (a knight can jump back and forth forever). Mark a node as seen when you **add** it to the queue.
:::

:::trap Not staying on the board
Every new square needs `col >= 'a' && col <= 'h' && row >= 1 && row <= 8`. One missing part and you get squares like `i9` that make BFS find impossible shortcuts.
:::

:::trap Early return before the type check
`playGame("queen", a1, a1)` must throw `invalid_argument`, even though start equals goal. Type check on the first line, then BFS (which returns 0 naturally when start is the goal).
:::

:::trap Structured bindings on a C++14 build
`for (auto const& [square, steps] : distance)` needs C++17. The Grandmaster question builds with `-std=c++14`, so write `for (const auto& entry : distance)` and use `entry.first`, `entry.second`.
:::

:::trap No break in the ordering loop
Without `break` after taking a course, the scan carries on and may take a larger ready course before a smaller one that just became ready. Take one, then restart from the smallest.
:::

## Practice

:::try Fewest rooms for the robot
Rooms are numbered. `doors[r]` lists the rooms one door away from room r. Write `fewestDoors(doors, start, goal)` using BFS; throw `runtime_error` if the goal can't be reached.
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <stdexcept>
#include <vector>

int fewestDoors(std::map<int, std::vector<int>> doors, int start,
                int goal) {
    // TODO: BFS
    return -1;
}

int main() {
    std::map<int, std::vector<int>> doors{};
    doors[1] = {2, 3};
    doors[2] = {1, 4};
    doors[3] = {1};
    doors[4] = {2, 5};
    doors[5] = {4};
    doors[6] = {};
    std::cout << fewestDoors(doors, 1, 5) << '\n';
    std::cout << fewestDoors(doors, 3, 4) << '\n';
    try {
        fewestDoors(doors, 1, 6);
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <stdexcept>
#include <vector>

int fewestDoors(std::map<int, std::vector<int>> doors, int start,
                int goal) {
    std::map<int, int> distance{};
    std::queue<int> toVisit{};
    distance[start] = 0;
    toVisit.push(start);

    while (!toVisit.empty()) {
        int room = toVisit.front();
        toVisit.pop();
        if (room == goal) {
            return distance[room];
        }
        for (int next : doors[room]) {
            if (distance.count(next) == 0) {
                distance[next] = distance[room] + 1;
                toVisit.push(next);
            }
        }
    }
    throw std::runtime_error("no path");
}

int main() {
    std::map<int, std::vector<int>> doors{};
    doors[1] = {2, 3};
    doors[2] = {1, 4};
    doors[3] = {1};
    doors[4] = {2, 5};
    doors[5] = {4};
    doors[6] = {};
    std::cout << fewestDoors(doors, 1, 5) << '\n';
    std::cout << fewestDoors(doors, 3, 4) << '\n';
    try {
        fewestDoors(doors, 1, 6);
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    return 0;
}
```
```output
3
3
runtime_error
```
The BFS loop is identical to Step 3; only the node type changed to `int`. Learn this loop by heart: it is the same for rooms, strings and chess squares.
:::
:::

:::try All prerequisites (Sample 2 Q7)
Write `getAllPrerequisites(prereqs, course)`: every course that must be done before `course`, directly or indirectly. Throw `invalid_argument` if the course is not in the map. Use BFS backwards: start with the direct prerequisites in the queue, and add each one's own prerequisites as you take it.
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stdexcept>
#include <string>

std::set<std::string> getAllPrerequisites(
    const std::map<std::string, std::set<std::string>>& prereqs,
    const std::string& course) {
    // TODO
    return {};
}

int main() {
    std::map<std::string, std::set<std::string>> prereqs{};
    prereqs["COMP1511"] = {};
    prereqs["MATH1131"] = {};
    prereqs["MATH1231"] = {"MATH1131"};
    prereqs["MTRN2500"] = {"COMP1511", "MATH1131"};
    prereqs["MTRN3500"] = {"MATH1231", "MTRN2500"};

    for (const std::string& name :
         getAllPrerequisites(prereqs, "MTRN3500")) {
        std::cout << name << '\n';
    }
    try {
        getAllPrerequisites(prereqs, "MTRN9999");
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stdexcept>
#include <string>

std::set<std::string> getAllPrerequisites(
    const std::map<std::string, std::set<std::string>>& prereqs,
    const std::string& course) {
    if (prereqs.count(course) == 0) {
        throw std::invalid_argument("course not in handbook");
    }

    std::set<std::string> allPrereqs{};
    std::queue<std::string> toVisit{};
    for (const std::string& direct : prereqs.at(course)) {
        toVisit.push(direct);
    }

    while (!toVisit.empty()) {
        std::string current = toVisit.front();
        toVisit.pop();
        if (allPrereqs.count(current) == 1) {
            continue;  // already collected
        }
        allPrereqs.insert(current);
        for (const std::string& next : prereqs.at(current)) {
            toVisit.push(next);
        }
    }
    return allPrereqs;
}

int main() {
    std::map<std::string, std::set<std::string>> prereqs{};
    prereqs["COMP1511"] = {};
    prereqs["MATH1131"] = {};
    prereqs["MATH1231"] = {"MATH1131"};
    prereqs["MTRN2500"] = {"COMP1511", "MATH1131"};
    prereqs["MTRN3500"] = {"MATH1231", "MTRN2500"};

    for (const std::string& name :
         getAllPrerequisites(prereqs, "MTRN3500")) {
        std::cout << name << '\n';
    }
    try {
        getAllPrerequisites(prereqs, "MTRN9999");
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
COMP1511
MATH1131
MATH1231
MTRN2500
invalid_argument
```
MATH1131 is reached twice (through MATH1231 and MTRN2500); the `continue` skips the second visit. The function takes the map by `const&`, so it uses `.at()`, because `[]` could add a key.
:::
:::

:::try playGame for both pieces (Sample 1 Q7 Part B)
Write `playGame(pieceType, start, goal)` without classes: `invalid_argument` unless the type is "knight" or "bishop", BFS using `knightMoves` or `bishopMoves` (given), `runtime_error("Impossible!")` if unreachable. No structured bindings (C++14 build).
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

std::set<std::pair<char, int>> knightMoves(std::pair<char, int> p) {
    std::set<std::pair<char, int>> moves{};
    std::vector<std::pair<int, int>> jumps{
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
    for (const std::pair<int, int>& jump : jumps) {
        char col = p.first + jump.first;
        int row = p.second + jump.second;
        if (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
        }
    }
    return moves;
}

std::set<std::pair<char, int>> bishopMoves(std::pair<char, int> p) {
    std::set<std::pair<char, int>> moves{};
    std::vector<std::pair<int, int>> directions{
        {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    for (const std::pair<int, int>& direction : directions) {
        char col = p.first + direction.first;
        int row = p.second + direction.second;
        while (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
            col = col + direction.first;
            row = row + direction.second;
        }
    }
    return moves;
}

int playGame(const std::string& pieceType,
             const std::pair<char, int>& start,
             const std::pair<char, int>& goal) {
    // TODO
    return -1;
}

int main() {
    std::cout << playGame("knight", {'a', 1}, {'h', 8}) << '\n';
    std::cout << playGame("bishop", {'c', 1}, {'h', 6}) << '\n';
    std::cout << playGame("bishop", {'a', 1}, {'a', 1}) << '\n';
    try {
        playGame("bishop", {'a', 1}, {'b', 1});
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    try {
        playGame("queen", {'a', 1}, {'b', 1});
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
:::solution
```cpp run
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

std::set<std::pair<char, int>> knightMoves(std::pair<char, int> p) {
    std::set<std::pair<char, int>> moves{};
    std::vector<std::pair<int, int>> jumps{
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
    for (const std::pair<int, int>& jump : jumps) {
        char col = p.first + jump.first;
        int row = p.second + jump.second;
        if (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
        }
    }
    return moves;
}

std::set<std::pair<char, int>> bishopMoves(std::pair<char, int> p) {
    std::set<std::pair<char, int>> moves{};
    std::vector<std::pair<int, int>> directions{
        {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    for (const std::pair<int, int>& direction : directions) {
        char col = p.first + direction.first;
        int row = p.second + direction.second;
        while (col >= 'a' && col <= 'h' && row >= 1 && row <= 8) {
            moves.insert({col, row});
            col = col + direction.first;
            row = row + direction.second;
        }
    }
    return moves;
}

int playGame(const std::string& pieceType,
             const std::pair<char, int>& start,
             const std::pair<char, int>& goal) {
    // Type check first
    if (pieceType != "knight" && pieceType != "bishop") {
        throw std::invalid_argument("Invalid type!");
    }

    std::map<std::pair<char, int>, int> distance{};
    std::queue<std::pair<char, int>> toVisit{};
    distance[start] = 0;
    toVisit.push(start);

    while (!toVisit.empty()) {
        std::pair<char, int> square = toVisit.front();
        toVisit.pop();
        if (square == goal) {
            return distance[square];
        }

        // One-move squares, using the right piece
        std::set<std::pair<char, int>> moves{};
        if (pieceType == "knight") {
            moves = knightMoves(square);
        } else {
            moves = bishopMoves(square);
        }

        for (const std::pair<char, int>& next : moves) {
            if (distance.count(next) == 0) {
                distance[next] = distance[square] + 1;
                toVisit.push(next);
            }
        }
    }
    throw std::runtime_error("Impossible!");
}

int main() {
    std::cout << playGame("knight", {'a', 1}, {'h', 8}) << '\n';
    std::cout << playGame("bishop", {'c', 1}, {'h', 6}) << '\n';
    std::cout << playGame("bishop", {'a', 1}, {'a', 1}) << '\n';
    try {
        playGame("bishop", {'a', 1}, {'b', 1});
    } catch (const std::runtime_error& e) {
        std::cout << "runtime_error\n";
    }
    try {
        playGame("queen", {'a', 1}, {'b', 1});
    } catch (const std::invalid_argument& e) {
        std::cout << "invalid_argument\n";
    }
    return 0;
}
```
```output
6
1
0
runtime_error
invalid_argument
```
In the real question you build the moves with `Knight piece{square}; moves = piece.getPossibleMoves();` instead of the free functions, but the BFS is line for line the same.
:::
:::

## Cheat sheet

```cpp
// BFS: fewest steps from start to goal
std::map<Node, int> distance{};
std::queue<Node> toVisit{};
distance[start] = 0;
toVisit.push(start);
while (!toVisit.empty()) {
    Node current = toVisit.front();
    toVisit.pop();
    if (current == goal) {
        return distance[current];
    }
    for (const Node& next : neighboursOf(current)) {
        if (distance.count(next) == 0) {
            distance[next] = distance[current] + 1;
            toVisit.push(next);
        }
    }
}
throw std::runtime_error("unreachable");
```

- Graph: `std::map<Node, std::vector<Node>>` (or a function that lists the moves).
- Queue = BFS = fewest steps. Recursion/stack = DFS = reaches everything, not shortest.
- Chess square: `std::pair<char, int>`; on board if `'a'..'h'` and `1..8`.
- Smallest-ready ordering: sorted map/set, take the first ready one, `break`, repeat.
- Grandmaster builds with C++14: no `[a, b]` bindings; use `.first` / `.second`.
- Guards first: bad type or unknown course throws before any search.
- Bishop c1 to e2 is impossible (different colours), whatever the sample table says.
