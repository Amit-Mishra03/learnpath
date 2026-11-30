const SEED_QUIZZES_BY_TOPIC_KEY = {
  html: {
    title: 'HTML5 & Semantic Markup Quiz',
    questions: [
      {
        questionText: 'Which HTML5 element best represents the dominant, unique content of a document body?',
        options: ['<section>', '<main>', '<div class="content">', '<article>'],
        correctOptionIndex: 1,
        explanation: '<main> identifies the primary content unique to the document and aids screen reader navigation.',
      },
      {
        questionText: 'What is the purpose of the "for" attribute on a <label> element?',
        options: [
          'It sets the form submission method',
          'It associates the label with a form control matching its id',
          'It validates required input fields',
          'It specifies CSS grid placement',
        ],
        correctOptionIndex: 1,
        explanation: 'Matching <label for="x"> with <input id="x"> improves accessibility and lets clicking the label focus the input.',
      },
      {
        questionText: 'Which attribute provides alternative text when an <img> fails to load or is read by assistive technology?',
        options: ['title', 'caption', 'alt', 'aria-role'],
        correctOptionIndex: 2,
        explanation: 'The alt attribute supplies a textual alternative for images.',
      },
    ],
  },
  css: {
    title: 'Modern CSS & Responsive Layouts Quiz',
    questions: [
      {
        questionText: 'In CSS Flexbox, which property aligns flex items along the main axis?',
        options: ['align-items', 'justify-content', 'flex-wrap', 'place-self'],
        correctOptionIndex: 1,
        explanation: 'justify-content distributes space along the main axis, while align-items aligns along the cross axis.',
      },
      {
        questionText: 'Which CSS Grid unit represents a fraction of the available space in the grid container?',
        options: ['em', 'vh', 'fr', 'ch'],
        correctOptionIndex: 2,
        explanation: 'The fr unit allocates a fraction of the remaining available space within a grid track.',
      },
      {
        questionText: 'What does "box-sizing: border-box" change about an element’s width and height?',
        options: [
          'Padding and border are included inside the specified width and height',
          'Margins are excluded from layout calculations',
          'The element automatically becomes a flex container',
          'Borders are hidden on mobile viewports',
        ],
        correctOptionIndex: 0,
        explanation: 'With border-box, declared width and height include content, padding, and border.',
      },
    ],
  },
  js: {
    title: 'JavaScript Fundamentals & DOM Quiz',
    questions: [
      {
        questionText: 'Which array method returns a new array containing only elements that pass a predicate test?',
        options: ['map()', 'forEach()', 'filter()', 'reduce()'],
        correctOptionIndex: 2,
        explanation: 'Array.prototype.filter() creates a shallow copy containing elements for which the callback returns truthy.',
      },
      {
        questionText: 'What is a closure in JavaScript?',
        options: [
          'A syntax error caused by missing braces',
          'A function bundled together with references to its lexical outer scope',
          'A method for closing HTTP connections',
          'A loop that terminates immediately',
        ],
        correctOptionIndex: 1,
        explanation: 'A closure allows an inner function to retain access to variables from its enclosing lexical scope.',
      },
      {
        questionText: 'Which DOM method attaches an event handler without overwriting existing listeners of the same type?',
        options: ['element.onclick =', 'element.addEventListener()', 'document.watch()', 'element.trigger()'],
        correctOptionIndex: 1,
        explanation: 'addEventListener() registers multiple listeners on the same element and event type.',
      },
      {
        questionText: 'What does "const" guarantee for a declared object reference?',
        options: [
          'The object properties become deeply immutable',
          'The variable identifier cannot be reassigned',
          'The object is stored in localStorage',
          'The variable is hoisted with value undefined',
        ],
        correctOptionIndex: 1,
        explanation: 'const prevents reassignment of the binding, though properties of a referenced object remain mutable.',
      },
    ],
  },
  react_basics: {
    title: 'React Components, Props & Hooks Quiz',
    questions: [
      {
        questionText: 'Why must list items rendered with .map() in React include a stable "key" prop?',
        options: [
          'To encrypt component props',
          'To help React identify which items changed, were added, or removed during reconciliation',
          'To apply Tailwind classes automatically',
          'To bypass JSX compilation',
        ],
        correctOptionIndex: 1,
        explanation: 'Keys give React a stable identity across renders so DOM updates remain accurate and efficient.',
      },
      {
        questionText: 'When does a useEffect hook with an empty dependency array [] run?',
        options: [
          'Before every state update',
          'Only after the initial mount (and its cleanup on unmount)',
          'Never during runtime',
          'Whenever any sibling component renders',
        ],
        correctOptionIndex: 1,
        explanation: 'An empty dependency array tells React the effect depends on no reactive values, so it runs once on mount.',
      },
      {
        questionText: 'How should state derived from the previous state value be updated in React?',
        options: [
          'Mutate the state variable directly',
          'Pass an updater function like setCount(prev => prev + 1)',
          'Call window.location.reload()',
          'Modify props inside the child component',
        ],
        correctOptionIndex: 1,
        explanation: 'Updater functions receive the pending state safely even when updates are batched.',
      },
    ],
  },
  react_routing: {
    title: 'Client-Side Routing & Context State Quiz',
    questions: [
      {
        questionText: 'Which React Router component redirects users declaratively during render?',
        options: ['<Link>', '<Navigate>', '<Outlet>', '<BrowserRouter>'],
        correctOptionIndex: 1,
        explanation: '<Navigate to="..." replace /> performs a declarative redirect when rendered.',
      },
      {
        questionText: 'What problem does React Context primarily solve?',
        options: [
          'Direct SQL querying from JSX',
          'Sharing global state like auth or theme without prop drilling through every intermediate level',
          'Compiling CSS modules',
          'Replacing Node.js servers',
        ],
        correctOptionIndex: 1,
        explanation: 'Context lets deeply nested components read shared values without passing props manually down every level.',
      },
      {
        questionText: 'Why should role-based UI routes also be backed by server-side authorization checks?',
        options: [
          'Client-side route guards can be bypassed by calling API endpoints directly',
          'React Router cannot read localStorage',
          'JWT tokens only work on port 3000',
          'Browsers disable protected routes in incognito mode',
        ],
        correctOptionIndex: 0,
        explanation: 'Client routing improves UX, while backend middleware enforces real security boundaries.',
      },
    ],
  },
  async_api: {
    title: 'Asynchronous JS & REST API Integration Quiz',
    questions: [
      {
        questionText: 'What does an "async" function always return in JavaScript?',
        options: ['An EventEmitter', 'A Promise', 'A raw JSON string', 'An array of callbacks'],
        correctOptionIndex: 1,
        explanation: 'Any value returned from an async function is wrapped in a resolved Promise (and thrown errors become rejections).',
      },
      {
        questionText: 'Why are Axios request interceptors commonly used with JWT authentication?',
        options: [
          'To automatically attach the Authorization Bearer header to outgoing API requests',
          'To hash user passwords on the frontend',
          'To replace MongoDB indexes',
          'To disable CORS headers',
        ],
        correctOptionIndex: 0,
        explanation: 'A request interceptor centralizes attaching the stored JWT token across every API call.',
      },
      {
        questionText: 'Which HTTP status code indicates an unauthenticated request lacking valid credentials?',
        options: ['200 OK', '201 Created', '401 Unauthorized', '404 Not Found'],
        correctOptionIndex: 2,
        explanation: '401 Unauthorized signals missing or invalid authentication credentials.',
      },
    ],
  },
  node_express: {
    title: 'Node.js & Express REST APIs Quiz',
    questions: [
      {
        questionText: 'In Express, what is the role of calling next(err) inside an async controller catch block?',
        options: [
          'It restarts the Node process',
          'It forwards the error to the centralized Express error-handling middleware',
          'It sends a 200 OK response',
          'It clears all database collections',
        ],
        correctOptionIndex: 1,
        explanation: 'Passing an error to next(err) skips normal route handlers and invokes the 4-argument error middleware.',
      },
      {
        questionText: 'What does app.use(express.json()) enable in an Express application?',
        options: [
          'Serving static HTML files',
          'Parsing incoming JSON request bodies into req.body',
          'Compressing MongoDB collections',
          'Signing JWT tokens automatically',
        ],
        correctOptionIndex: 1,
        explanation: 'express.json() parses JSON payloads and populates req.body for downstream handlers.',
      },
      {
        questionText: 'Which HTTP method is semantically intended for partial updates to an existing resource?',
        options: ['GET', 'POST', 'PATCH', 'DELETE'],
        correctOptionIndex: 2,
        explanation: 'PATCH applies partial modifications to a resource, whereas PUT replaces the entire representation.',
      },
    ],
  },
  mongodb: {
    title: 'MongoDB & Mongoose Data Modeling Quiz',
    questions: [
      {
        questionText: 'Why do we place a unique compound index on { userId: 1, topicId: 1 } in UserProgress?',
        options: [
          'To ensure each student can have at most one progress record per topic and speed up lookups',
          'To allow duplicate progress entries per topic',
          'To encrypt topic titles',
          'To auto-delete records after 24 hours',
        ],
        correctOptionIndex: 0,
        explanation: 'A unique compound index enforces one progress document per (userId, topicId) pair and accelerates queries.',
      },
      {
        questionText: 'What does Mongoose’s .populate("prerequisites") do during a query?',
        options: [
          'Deletes referenced documents',
          'Replaces ObjectId references with the matching documents from the referenced collection',
          'Converts JSON into XML',
          'Creates a new database user',
        ],
        correctOptionIndex: 1,
        explanation: 'populate() performs a lookup to hydrate ObjectId fields with the referenced Topic documents.',
      },
      {
        questionText: 'Why is .lean() often chained on read-only Mongoose queries?',
        options: [
          'It returns plain JavaScript objects without Mongoose document overhead, improving read performance',
          'It skips schema validation on writes',
          'It bypasses MongoDB authentication',
          'It drops unused indexes',
        ],
        correctOptionIndex: 0,
        explanation: '.lean() skips Mongoose hydration (getters/setters/change tracking), making read queries faster and lighter.',
      },
    ],
  },
  jwt_auth: {
    title: 'JWT Authentication & RBAC Quiz',
    questions: [
      {
        questionText: 'Why should passwords be stored using bcryptjs hashes rather than plain text or reversible encryption?',
        options: [
          'bcrypt is a salted, intentionally slow one-way hash that resists rainbow tables and brute-force attacks',
          'bcrypt allows admins to read users’ plaintext passwords',
          'JWT tokens require plaintext passwords',
          'MongoDB cannot store strings shorter than 60 characters',
        ],
        correctOptionIndex: 0,
        explanation: 'Salted adaptive hashing via bcrypt protects stored credentials even if a database backup is exposed.',
      },
      {
        questionText: 'What HTTP status code should requireAdmin return when a valid student user attempts to call an admin route?',
        options: ['200 OK', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
        correctOptionIndex: 2,
        explanation: 'The user is authenticated (not 401), but lacks the required admin role permission (403 Forbidden).',
      },
      {
        questionText: 'Which three dot-separated parts make up a standard JSON Web Token?',
        options: [
          'Username, Password, Salt',
          'Header, Payload, Signature',
          'Route, Method, Status',
          'Collection, Document, Index',
        ],
        correctOptionIndex: 1,
        explanation: 'A JWT consists of Base64Url-encoded Header, Payload, and cryptographic Signature segments.',
      },
    ],
  },
  big_o: {
    title: 'Asymptotic Complexity (Big-O) Quiz',
    questions: [
      {
        questionText: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 1,
        explanation: 'Binary search halves the search interval at each comparison, taking O(log n) steps.',
      },
      {
        questionText: 'Which time complexity grows slowest as input size n becomes very large?',
        options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(log n)'],
        correctOptionIndex: 3,
        explanation: 'Logarithmic growth O(log n) grows much more slowly than linear, linearithmic, or quadratic complexities.',
      },
      {
        questionText: 'If an algorithm uses a fixed number of scalar variables regardless of input size n, what is its auxiliary space complexity?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctOptionIndex: 0,
        explanation: 'Constant extra memory independent of input size is O(1) space.',
      },
    ],
  },
  arrays: {
    title: 'Arrays & Two-Pointer Techniques Quiz',
    questions: [
      {
        questionText: 'When finding two numbers in a sorted array that sum to a target, what is the optimal two-pointer time complexity?',
        options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(1)'],
        correctOptionIndex: 2,
        explanation: 'Moving left and right pointers inward inspects each element at most once, yielding O(n) time and O(1) space.',
      },
      {
        questionText: 'Which problem pattern is best suited for the Sliding Window technique?',
        options: [
          'Finding shortest paths in weighted negative graphs',
          'Computing aggregates over contiguous subarrays or substrings',
          'Balancing AVL trees',
          'Topological sorting',
        ],
        correctOptionIndex: 1,
        explanation: 'Sliding window maintains a contiguous range [left, right] and updates window state incrementally in O(n).',
      },
      {
        questionText: 'What is the time complexity of accessing an element by index in a contiguous array?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctOptionIndex: 0,
        explanation: 'Direct address offset calculation gives O(1) random access.',
      },
    ],
  },
  linked_lists: {
    title: 'Linked Lists, Stacks & Queues Quiz',
    questions: [
      {
        questionText: 'Which ordering principle does a Stack follow?',
        options: ['FIFO (First-In, First-Out)', 'LIFO (Last-In, First-Out)', 'Priority order', 'Random order'],
        correctOptionIndex: 1,
        explanation: 'A stack pushes and pops from the same top end, following Last-In, First-Out (LIFO).',
      },
      {
        questionText: 'How does Floyd’s Tortoise and Hare algorithm detect a cycle in a singly linked list in O(1) space?',
        options: [
          'By storing every visited node in a HashSet',
          'By advancing a slow pointer by 1 step and a fast pointer by 2 steps until they meet or hit null',
          'By sorting node values first',
          'By reversing the linked list twice',
        ],
        correctOptionIndex: 1,
        explanation: 'If a cycle exists, the fast pointer gains one node per iteration inside the loop and must meet the slow pointer.',
      },
      {
        questionText: 'Which linear data structure is standard for Breadth-First Search (BFS) traversal?',
        options: ['Stack', 'Queue', 'Min-Heap', 'Binary Search Tree'],
        correctOptionIndex: 1,
        explanation: 'BFS explores vertices level by level in FIFO discovery order using a Queue.',
      },
    ],
  },
  recursion: {
    title: 'Recursion & Backtracking Quiz',
    questions: [
      {
        questionText: 'What happens if a recursive function lacks a reachable base case?',
        options: [
          'It compiles into a faster loop',
          'It causes infinite recursion leading to a stack overflow',
          'It automatically returns null after 10 calls',
          'It converts into dynamic programming',
        ],
        correctOptionIndex: 1,
        explanation: 'Every recursive call pushes a frame onto the call stack; without a base case, stack memory exhausts.',
      },
      {
        questionText: 'What characterizes a backtracking algorithm?',
        options: [
          'Building candidates incrementally and undoing choices when a partial candidate cannot lead to a valid solution',
          'Always sorting the input in O(n log n)',
          'Using two pointers on a sorted list',
          'Computing hash collisions',
        ],
        correctOptionIndex: 0,
        explanation: 'Backtracking explores a decision tree and reverts state ("un-chooses") upon returning from dead ends.',
      },
      {
        questionText: 'How many subsets exist for a set of n distinct elements?',
        options: ['n', 'n^2', '2^n', 'n!'],
        correctOptionIndex: 2,
        explanation: 'Each of the n elements can either be included or excluded, yielding 2^n subsets.',
      },
    ],
  },
  hashing: {
    title: 'Hash Tables & Sets Quiz',
    questions: [
      {
        questionText: 'What is the average-case time complexity for lookup, insert, and delete in a well-sized hash table?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 0,
        explanation: 'With a uniform hash function and bounded load factor, operations take O(1) expected time.',
      },
      {
        questionText: 'What is a hash collision?',
        options: [
          'Two keys mapping to the same bucket index in a hash table',
          'Running out of RAM',
          'A syntax error in a Set constructor',
          'Deleting a key that does not exist',
        ],
        correctOptionIndex: 0,
        explanation: 'Collisions occur when distinct keys produce the same bucket index and are resolved via chaining or open addressing.',
      },
      {
        questionText: 'Why is a HashSet ideal for checking whether an array contains duplicates?',
        options: [
          'It sorts the array in place',
          'It supports O(1) average-time membership checks in a single O(n) pass',
          'It guarantees O(1) worst-case space without storing elements',
          'It only accepts integers',
        ],
        correctOptionIndex: 1,
        explanation: 'Checking membership and inserting each item into a Set runs in O(n) average total time.',
      },
    ],
  },
  trees: {
    title: 'Binary Trees & BSTs Quiz',
    questions: [
      {
        questionText: 'Which traversal of a valid Binary Search Tree visits node values in sorted ascending order?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
        correctOptionIndex: 1,
        explanation: 'Inorder traversal visits Left -> Root -> Right, producing ascending sorted order in a BST.',
      },
      {
        questionText: 'What is the worst-case search time in an unbalanced Binary Search Tree of n nodes?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 2,
        explanation: 'A skewed BST degenerates into a linked list of height n, resulting in O(n) search time.',
      },
      {
        questionText: 'Which traversal visits tree nodes depth-by-depth starting from the root?',
        options: ['Level-order (BFS)', 'Postorder', 'Inorder', 'Reverse preorder'],
        correctOptionIndex: 0,
        explanation: 'Level-order traversal uses a queue to process all nodes at depth d before depth d + 1.',
      },
    ],
  },
  heaps: {
    title: 'Heaps & Priority Queues Quiz',
    questions: [
      {
        questionText: 'What is the time complexity of inserting an element into a binary heap of size n?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 1,
        explanation: 'Appending at the end and sifting up takes at most the height of the complete binary tree, O(log n).',
      },
      {
        questionText: 'Which heap operation runs in O(1) time?',
        options: [
          'Peeking at the minimum (or maximum) root element',
          'Deleting an arbitrary element by value',
          'Extracting the root and restoring the heap property',
          'Searching for the median element',
        ],
        correctOptionIndex: 0,
        explanation: 'The extreme element always sits at index 0 (the root), so reading it is O(1).',
      },
      {
        questionText: 'To find the K largest elements in a stream of n numbers efficiently, which heap is preferred?',
        options: [
          'A min-heap of size K',
          'A max-heap of size K',
          'A linked list of size K',
          'A stack of size n',
        ],
        correctOptionIndex: 0,
        explanation: 'Maintaining a min-heap of size K keeps the Kth largest element at the root so smaller items can be discarded in O(log K).',
      },
    ],
  },
  graphs: {
    title: 'Graph Traversals (BFS & DFS) Quiz',
    questions: [
      {
        questionText: 'Which algorithm finds the shortest path (fewest edges) in an unweighted graph?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Topological Sort', 'Prim’s Algorithm'],
        correctOptionIndex: 1,
        explanation: 'BFS explores vertices in increasing distance from the source, guaranteeing shortest paths in unweighted graphs.',
      },
      {
        questionText: 'What is the time complexity of BFS/DFS on a graph with V vertices and E edges using an adjacency list?',
        options: ['O(V + E)', 'O(V * E)', 'O(V^2)', 'O(E log V)'],
        correctOptionIndex: 0,
        explanation: 'Each vertex is visited once and each adjacency list entry is inspected once (or twice if undirected), giving O(V + E).',
      },
      {
        questionText: 'Why must Dijkstra’s algorithm not be used directly on graphs with negative edge weights?',
        options: [
          'It cannot represent directed graphs',
          'Once a vertex is finalized, a later path through a negative edge could still lower its distance',
          'It requires an adjacency matrix',
          'It only works on trees',
        ],
        correctOptionIndex: 1,
        explanation: 'Dijkstra assumes path costs never decrease as edges are added; negative edges break that greedy invariant.',
      },
    ],
  },
  dp: {
    title: 'Dynamic Programming Foundations Quiz',
    questions: [
      {
        questionText: 'Which two properties indicate a problem is a strong candidate for Dynamic Programming?',
        options: [
          'Sorted input and two pointers',
          'Optimal substructure and overlapping subproblems',
          'Constant space and O(1) hashing',
          'Acyclic graphs and greedy-only choices',
        ],
        correctOptionIndex: 1,
        explanation: 'DP avoids recomputing overlapping subproblems while combining optimal sub-solutions.',
      },
      {
        questionText: 'What is the main difference between top-down memoization and bottom-up tabulation?',
        options: [
          'Memoization caches recursive subproblem results on demand; tabulation fills an iterative table from base cases upward',
          'Tabulation cannot solve 2D problems',
          'Memoization always uses O(1) space',
          'Tabulation uses exponential time',
        ],
        correctOptionIndex: 0,
        explanation: 'Top-down memoization recurses and caches; bottom-up tabulation iterates from base states without recursion stack overhead.',
      },
      {
        questionText: 'What is the time complexity of computing the nth Fibonacci number using DP memoization?',
        options: ['O(2^n)', 'O(n)', 'O(n^2)', 'O(log n) only'],
        correctOptionIndex: 1,
        explanation: 'Each state from 0 to n is computed once and cached, reducing O(2^n) recursion to O(n).',
      },
    ],
  },
};

module.exports = SEED_QUIZZES_BY_TOPIC_KEY;
