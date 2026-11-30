require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const LearningPath = require('./src/models/LearningPath');
const Stage = require('./src/models/Stage');
const Topic = require('./src/models/Topic');
const Resource = require('./src/models/Resource');
const Quiz = require('./src/models/Quiz');
const QuizAttempt = require('./src/models/QuizAttempt');
const UserProgress = require('./src/models/UserProgress');
const SEED_QUIZZES_BY_TOPIC_KEY = require('./src/data/seedQuizzes');

const PATHS_DATA = [
  {
    title: 'Full-Stack Web Development',
    description:
      'Master modern web engineering from semantic HTML and responsive CSS to React, Node.js, Express, and MongoDB.',
    category: 'Career Track',
    difficulty: 'Beginner',
    stages: [
      {
        title: 'Stage 1: Web Foundations',
        description: 'Build a strong foundation in browser standards, layout systems, and core JavaScript.',
        order: 1,
        topics: [
          {
            key: 'html',
            title: 'HTML5 & Semantic Markup',
            description:
              'Structure accessible web documents using semantic tags, forms, tables, and modern metadata.',
            order: 1,
            prerequisiteKeys: [],
            passingScore: 60,
            resources: [
              {
                title: 'MDN HTML: HyperText Markup Language',
                url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
                type: 'documentation',
              },
              {
                title: 'web.dev — Learn HTML',
                url: 'https://web.dev/learn/html',
                type: 'course',
              },
              {
                title: 'HTML Full Course for Beginners (freeCodeCamp)',
                url: 'https://www.youtube.com/watch?v=kUMe1FH4CHE',
                type: 'video',
              },
            ],
          },
          {
            key: 'css',
            title: 'Modern CSS & Responsive Layouts',
            description:
              'Design adaptive interfaces with CSS Flexbox, Grid, custom properties, and mobile-first media queries.',
            order: 2,
            prerequisiteKeys: ['html'],
            passingScore: 60,
            resources: [
              {
                title: 'MDN CSS Layout Guide',
                url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout',
                type: 'documentation',
              },
              {
                title: 'CSS-Tricks: A Complete Guide to Flexbox',
                url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
                type: 'article',
              },
              {
                title: 'Flexbox Froggy Interactive Practice',
                url: 'https://flexboxfroggy.com/',
                type: 'practice',
              },
            ],
          },
          {
            key: 'js',
            title: 'JavaScript Fundamentals & DOM',
            description:
              'Understand variables, closures, array methods, ES modules, events, and DOM manipulation.',
            order: 3,
            prerequisiteKeys: ['html', 'css'],
            passingScore: 60,
            resources: [
              {
                title: 'javascript.info — The Modern JavaScript Tutorial',
                url: 'https://javascript.info/',
                type: 'course',
              },
              {
                title: 'MDN JavaScript Reference',
                url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
                type: 'documentation',
              },
              {
                title: 'JavaScript30 — 30 Day Vanilla JS Challenge',
                url: 'https://javascript30.com/',
                type: 'practice',
              },
            ],
          },
        ],
      },
      {
        title: 'Stage 2: Frontend Engineering with React',
        description: 'Create modular, stateful single-page applications with React and modern tooling.',
        order: 2,
        topics: [
          {
            key: 'react_basics',
            title: 'React Components, Props & Hooks',
            description:
              'Compose declarative UI with JSX, props, useState, useEffect, and reusable custom hooks.',
            order: 1,
            prerequisiteKeys: ['js'],
            passingScore: 60,
            resources: [
              {
                title: 'React Official Docs — Quick Start',
                url: 'https://react.dev/learn',
                type: 'documentation',
              },
              {
                title: 'React Hooks Explained (Net Ninja)',
                url: 'https://www.youtube.com/watch?v=O6P86uwfdR0',
                type: 'video',
              },
              {
                title: 'Thinking in React',
                url: 'https://react.dev/learn/thinking-in-react',
                type: 'article',
              },
            ],
          },
          {
            key: 'react_routing',
            title: 'Client-Side Routing & Context State',
            description:
              'Implement multi-view navigation, protected routes, and shared application state with React Router and Context.',
            order: 2,
            prerequisiteKeys: ['react_basics'],
            passingScore: 60,
            resources: [
              {
                title: 'React Router Official Documentation',
                url: 'https://reactrouter.com/home',
                type: 'documentation',
              },
              {
                title: 'React Docs — Scaling Up with Reducer and Context',
                url: 'https://react.dev/learn/scaling-up-with-reducer-and-context',
                type: 'article',
              },
            ],
          },
          {
            key: 'async_api',
            title: 'Asynchronous JS & REST API Integration',
            description:
              'Master Promises, async/await, Axios interceptors, loading/error states, and RESTful data fetching.',
            order: 3,
            prerequisiteKeys: ['js', 'react_basics'],
            passingScore: 65,
            resources: [
              {
                title: 'MDN — Asynchronous JavaScript',
                url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS',
                type: 'documentation',
              },
              {
                title: 'Axios Request & Interceptor Guide',
                url: 'https://axios-http.com/docs/intro',
                type: 'documentation',
              },
              {
                title: 'Async/Await in JavaScript (freeCodeCamp)',
                url: 'https://www.freecodecamp.org/news/javascript-async-await-tutorial/',
                type: 'article',
              },
            ],
          },
        ],
      },
      {
        title: 'Stage 3: Backend & Database Systems',
        description: 'Build secure, persistent APIs with Node.js, Express, MongoDB, and JWT authentication.',
        order: 3,
        topics: [
          {
            key: 'node_express',
            title: 'Node.js & Express REST APIs',
            description:
              'Architect modular REST controllers, middleware pipelines, validation, and centralized error handling.',
            order: 1,
            prerequisiteKeys: ['async_api'],
            passingScore: 60,
            resources: [
              {
                title: 'Express.js Routing & Middleware Guide',
                url: 'https://expressjs.com/en/guide/routing.html',
                type: 'documentation',
              },
              {
                title: 'Node.js Learn Official Portal',
                url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
                type: 'article',
              },
              {
                title: 'Node & Express Tutorial (freeCodeCamp)',
                url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
                type: 'video',
              },
            ],
          },
          {
            key: 'mongodb',
            title: 'MongoDB & Mongoose Data Modeling',
            description:
              'Design normalized schemas, compound indexes, population queries, and aggregation pipelines.',
            order: 2,
            prerequisiteKeys: ['node_express'],
            passingScore: 60,
            resources: [
              {
                title: 'Mongoose Official Documentation',
                url: 'https://mongoosejs.com/docs/guide.html',
                type: 'documentation',
              },
              {
                title: 'MongoDB University — Data Modeling Basics',
                url: 'https://learn.mongodb.com/',
                type: 'course',
              },
            ],
          },
          {
            key: 'jwt_auth',
            title: 'JWT Authentication & Role-Based Access Control',
            description:
              'Hash passwords with bcrypt, sign and verify JSON Web Tokens, and enforce student/admin authorization.',
            order: 3,
            prerequisiteKeys: ['react_routing', 'mongodb'],
            passingScore: 70,
            resources: [
              {
                title: 'JWT.io — Introduction to JSON Web Tokens',
                url: 'https://jwt.io/introduction',
                type: 'article',
              },
              {
                title: 'OWASP Authentication Cheat Sheet',
                url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
                type: 'documentation',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Data Structures & Algorithms',
    description:
      'Develop systematic problem-solving skills across linear data structures, trees, graphs, and dynamic programming.',
    category: 'Core CS',
    difficulty: 'Intermediate',
    stages: [
      {
        title: 'Stage 1: Complexity & Linear Structures',
        description: 'Analyze algorithm efficiency and master foundational sequential containers.',
        order: 1,
        topics: [
          {
            key: 'big_o',
            title: 'Asymptotic Complexity (Big-O)',
            description:
              'Evaluate time and space trade-offs using Big-O, Omega, and Theta notation and recurrence relations.',
            order: 1,
            prerequisiteKeys: [],
            passingScore: 60,
            resources: [
              {
                title: 'Big-O Cheat Sheet',
                url: 'https://www.bigocheatsheet.com/',
                type: 'article',
              },
              {
                title: 'MIT OCW — Asymptotic Notation',
                url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
                type: 'course',
              },
            ],
          },
          {
            key: 'arrays',
            title: 'Arrays, Sliding Window & Two Pointers',
            description:
              'Solve contiguous subarray and sorted pair problems efficiently in O(n) time.',
            order: 2,
            prerequisiteKeys: ['big_o'],
            passingScore: 60,
            resources: [
              {
                title: 'NeetCode — Arrays & Hashing Roadmap',
                url: 'https://neetcode.io/roadmap',
                type: 'practice',
              },
              {
                title: 'Sliding Window Technique Explained',
                url: 'https://www.geeksforgeeks.org/window-sliding-technique/',
                type: 'article',
              },
            ],
          },
          {
            key: 'linked_lists',
            title: 'Linked Lists, Stacks & Queues',
            description:
              'Implement pointer manipulation, cycle detection, monotonic stacks, and FIFO queues.',
            order: 3,
            prerequisiteKeys: ['arrays'],
            passingScore: 60,
            resources: [
              {
                title: 'VisuAlgo — Linked List, Stack & Queue Visualizations',
                url: 'https://visualgo.net/en/list',
                type: 'practice',
              },
              {
                title: 'Data Structures Easy to Advanced (freeCodeCamp)',
                url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
                type: 'video',
              },
            ],
          },
        ],
      },
      {
        title: 'Stage 2: Recursion, Hashing & Trees',
        description: 'Transition from linear structures to divide-and-conquer, constant-time lookups, and hierarchies.',
        order: 2,
        topics: [
          {
            key: 'recursion',
            title: 'Recursion & Backtracking',
            description:
              'Model state-space search trees for permutations, combinations, and constraint-satisfaction puzzles.',
            order: 1,
            prerequisiteKeys: ['linked_lists'],
            passingScore: 60,
            resources: [
              {
                title: 'CS50 — Recursion Study Notes',
                url: 'https://cs50.harvard.edu/x/',
                type: 'course',
              },
              {
                title: 'Backtracking Algorithms Guide',
                url: 'https://www.geeksforgeeks.org/backtracking-algorithms/',
                type: 'article',
              },
            ],
          },
          {
            key: 'hashing',
            title: 'Hash Tables & Sets',
            description:
              'Understand hash functions, collision resolution, load factors, and frequency-counting patterns.',
            order: 2,
            prerequisiteKeys: ['arrays'],
            passingScore: 60,
            resources: [
              {
                title: 'VisuAlgo — Hash Table Visualization',
                url: 'https://visualgo.net/en/hashtable',
                type: 'practice',
              },
              {
                title: 'CP-Algorithms — Hashing Concepts',
                url: 'https://cp-algorithms.com/string/string-hashing.html',
                type: 'article',
              },
            ],
          },
          {
            key: 'trees',
            title: 'Binary Trees & Binary Search Trees',
            description:
              'Traverse hierarchical data using preorder, inorder, postorder, level-order, and BST invariants.',
            order: 3,
            prerequisiteKeys: ['recursion', 'linked_lists'],
            passingScore: 65,
            resources: [
              {
                title: 'VisuAlgo — Binary Search Tree',
                url: 'https://visualgo.net/en/bst',
                type: 'practice',
              },
              {
                title: 'Binary Tree Algorithms (freeCodeCamp)',
                url: 'https://www.youtube.com/watch?v=fAAZixBzIAI',
                type: 'video',
              },
            ],
          },
        ],
      },
      {
        title: 'Stage 3: Graphs & Dynamic Programming',
        description: 'Tackle priority queues, network traversal algorithms, and overlapping subproblems.',
        order: 3,
        topics: [
          {
            key: 'heaps',
            title: 'Heaps & Priority Queues',
            description:
              'Maintain min/max heaps for top-K queries, streaming medians, and greedy scheduling.',
            order: 1,
            prerequisiteKeys: ['trees'],
            passingScore: 65,
            resources: [
              {
                title: 'VisuAlgo — Binary Heap',
                url: 'https://visualgo.net/en/heap',
                type: 'practice',
              },
              {
                title: 'GeeksforGeeks — Heap Data Structure',
                url: 'https://www.geeksforgeeks.org/heap-data-structure/',
                type: 'article',
              },
            ],
          },
          {
            key: 'graphs',
            title: 'Graph Traversals (BFS, DFS & Shortest Paths)',
            description:
              'Represent adjacency lists and run BFS, DFS, topological sort, and Dijkstra shortest-path algorithms.',
            order: 2,
            prerequisiteKeys: ['hashing', 'trees', 'heaps'],
            passingScore: 65,
            resources: [
              {
                title: 'CP-Algorithms — Breadth-First Search',
                url: 'https://cp-algorithms.com/graph/breadth-first-search.html',
                type: 'documentation',
              },
              {
                title: 'Graph Algorithms for Technical Interviews',
                url: 'https://www.youtube.com/watch?v=tWVWeAqZ0WU',
                type: 'video',
              },
            ],
          },
          {
            key: 'dp',
            title: 'Dynamic Programming Foundations',
            description:
              'Identify optimal substructure and overlapping subproblems using memoization and bottom-up tabulation.',
            order: 3,
            prerequisiteKeys: ['recursion', 'graphs'],
            passingScore: 70,
            resources: [
              {
                title: 'Dynamic Programming — Learn to Solve Algorithmic Problems',
                url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
                type: 'video',
              },
              {
                title: 'AtCoder Educational DP Contest Practice',
                url: 'https://atcoder.jp/contests/dp',
                type: 'practice',
              },
            ],
          },
        ],
      },
    ],
  },
];

async function seed() {
  try {
    await connectDB();

    console.log('Clearing existing users, paths, stages, topics, resources, progress, and quizzes...');
    await Promise.all([
      QuizAttempt.deleteMany({}),
      Quiz.deleteMany({}),
      UserProgress.deleteMany({}),
      Resource.deleteMany({}),
      Topic.deleteMany({}),
      Stage.deleteMany({}),
      LearningPath.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [adminPasswordHash, studentPasswordHash] = await Promise.all([
      bcrypt.hash('Admin@123', 10),
      bcrypt.hash('Student@123', 10),
    ]);

    const [adminUser, studentUser] = await User.create([
      {
        name: 'Dr. Kavita Rao (Admin)',
        email: 'admin@learnpath.dev',
        passwordHash: adminPasswordHash,
        role: 'admin',
        learningGoal: 'Curriculum Management',
      },
      {
        name: 'Aarav Sharma',
        email: 'student@learnpath.dev',
        passwordHash: studentPasswordHash,
        role: 'student',
        learningGoal: 'Full-Stack Web Developer',
        phone: '+91 9876543210',
        bio: 'Final-year CSE student building full-stack MERN projects.',
        enrollment: {
          enrollmentNumber: 'LP-2026-001',
          institution: 'National Institute of Engineering',
          department: 'CSE',
          semester: 7,
        },
      },
    ]);

    let totalStages = 0;
    let totalTopics = 0;
    let totalResources = 0;
    let totalQuizzes = 0;

    for (const pathInput of PATHS_DATA) {
      const pathDoc = await LearningPath.create({
        title: pathInput.title,
        description: pathInput.description,
        category: pathInput.category,
        difficulty: pathInput.difficulty,
        isPublished: true,
      });

      const topicIdByKey = new Map();

      for (const stageInput of pathInput.stages) {
        const stageDoc = await Stage.create({
          pathId: pathDoc._id,
          title: stageInput.title,
          description: stageInput.description,
          order: stageInput.order,
        });
        totalStages += 1;

        for (const topicInput of stageInput.topics) {
          const prerequisiteIds = topicInput.prerequisiteKeys
            .map((key) => topicIdByKey.get(key))
            .filter(Boolean);

          const topicDoc = await Topic.create({
            pathId: pathDoc._id,
            stageId: stageDoc._id,
            title: topicInput.title,
            description: topicInput.description,
            order: topicInput.order,
            prerequisites: prerequisiteIds,
            passingScore: topicInput.passingScore,
          });
          topicIdByKey.set(topicInput.key, topicDoc._id);
          totalTopics += 1;

          if (topicInput.resources.length > 0) {
            await Resource.insertMany(
              topicInput.resources.map((res) => ({
                topicId: topicDoc._id,
                title: res.title,
                url: res.url,
                type: res.type,
              }))
            );
            totalResources += topicInput.resources.length;
          }

          const quizData = SEED_QUIZZES_BY_TOPIC_KEY[topicInput.key];
          if (quizData) {
            await Quiz.create({
              topicId: topicDoc._id,
              title: quizData.title,
              questions: quizData.questions,
            });
            totalQuizzes += 1;
          }
        }
      }
    }

    console.log('Seed complete!');
    console.log(`- Users: 2 (${adminUser.email}, ${studentUser.email})`);
    console.log(`- Learning Paths: ${PATHS_DATA.length}`);
    console.log(`- Stages: ${totalStages}`);
    console.log(`- Topics: ${totalTopics}`);
    console.log(`- Resources: ${totalResources}`);
    console.log(`- Quizzes: ${totalQuizzes}`);
    console.log('\nDemo Credentials:');
    console.log('  Admin:   admin@learnpath.dev / Admin@123');
    console.log('  Student: student@learnpath.dev / Student@123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
