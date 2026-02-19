import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clear existing topics
  await prisma.dsaTopic.deleteMany();

  // Seed DSA Topics
  const topics = [
    // Level 1 - Basics
    {
      topicName: 'Arrays - Introduction',
      category: 'array',
      difficultyLevel: 'beginner',
      description: 'Introduction to arrays, basic operations, and traversal',
      learningObjectives: ['Understand array basics', 'Learn traversal techniques', 'Practice basic operations'],
      prerequisites: [],
    },
    {
      topicName: 'Time Complexity Analysis',
      category: 'fundamentals',
      difficultyLevel: 'beginner',
      description: 'Understanding Big O notation and analyzing algorithm efficiency',
      learningObjectives: ['Learn Big O notation', 'Analyze time complexity', 'Compare algorithms'],
      prerequisites: [],
    },
    {
      topicName: 'Space Complexity',
      category: 'fundamentals',
      difficultyLevel: 'beginner',
      description: 'Understanding memory usage in algorithms',
      learningObjectives: ['Learn space complexity', 'Optimize memory usage'],
      prerequisites: ['Time Complexity Analysis'],
    },

    // Level 2 - Sorting Algorithms
    {
      topicName: 'Bubble Sort',
      category: 'sorting',
      difficultyLevel: 'beginner',
      description: 'Simple comparison-based sorting algorithm',
      learningObjectives: ['Implement bubble sort', 'Understand swapping', 'Analyze complexity'],
      prerequisites: ['Arrays - Introduction'],
    },
    {
      topicName: 'Selection Sort',
      category: 'sorting',
      difficultyLevel: 'beginner',
      description: 'Selection-based sorting technique',
      learningObjectives: ['Implement selection sort', 'Find minimum elements', 'Compare with bubble sort'],
      prerequisites: ['Bubble Sort'],
    },
    {
      topicName: 'Insertion Sort',
      category: 'sorting',
      difficultyLevel: 'beginner',
      description: 'Insertion-based sorting for nearly sorted data',
      learningObjectives: ['Implement insertion sort', 'Handle sorted subarrays'],
      prerequisites: ['Selection Sort'],
    },
    {
      topicName: 'Merge Sort',
      category: 'sorting',
      difficultyLevel: 'intermediate',
      description: 'Divide and conquer sorting algorithm',
      learningObjectives: ['Implement merge sort', 'Understand recursion', 'Merge sorted arrays'],
      prerequisites: ['Insertion Sort'],
    },
    {
      topicName: 'Quick Sort',
      category: 'sorting',
      difficultyLevel: 'intermediate',
      description: 'Efficient partitioning-based sorting',
      learningObjectives: ['Implement quick sort', 'Choose pivot', 'Partition arrays'],
      prerequisites: ['Merge Sort'],
    },

    // Level 3 - Stack and Queue
    {
      topicName: 'Stack - Introduction',
      category: 'stack',
      difficultyLevel: 'beginner',
      description: 'LIFO data structure and basic operations',
      learningObjectives: ['Implement stack', 'Push and pop operations', 'Stack applications'],
      prerequisites: ['Arrays - Introduction'],
    },
    {
      topicName: 'Stack Applications',
      category: 'stack',
      difficultyLevel: 'intermediate',
      description: 'Real-world applications of stacks',
      learningObjectives: ['Expression evaluation', 'Parentheses matching', 'Function calls'],
      prerequisites: ['Stack - Introduction'],
    },
    {
      topicName: 'Queue - Introduction',
      category: 'queue',
      difficultyLevel: 'beginner',
      description: 'FIFO data structure and operations',
      learningObjectives: ['Implement queue', 'Enqueue and dequeue', 'Queue applications'],
      prerequisites: ['Stack - Introduction'],
    },
    {
      topicName: 'Circular Queue',
      category: 'queue',
      difficultyLevel: 'intermediate',
      description: 'Efficient queue implementation using circular array',
      learningObjectives: ['Implement circular queue', 'Handle wraparound', 'Optimize space'],
      prerequisites: ['Queue - Introduction'],
    },

    // Level 4 - Linked Lists
    {
      topicName: 'Singly Linked List',
      category: 'linked_list',
      difficultyLevel: 'intermediate',
      description: 'Dynamic data structure with nodes and pointers',
      learningObjectives: ['Implement linked list', 'Insert and delete nodes', 'Traverse list'],
      prerequisites: ['Arrays - Introduction'],
    },
    {
      topicName: 'Doubly Linked List',
      category: 'linked_list',
      difficultyLevel: 'intermediate',
      description: 'Bidirectional linked list',
      learningObjectives: ['Implement doubly linked list', 'Bidirectional traversal'],
      prerequisites: ['Singly Linked List'],
    },
    {
      topicName: 'Circular Linked List',
      category: 'linked_list',
      difficultyLevel: 'intermediate',
      description: 'Linked list with circular connection',
      learningObjectives: ['Implement circular list', 'Handle circular references'],
      prerequisites: ['Doubly Linked List'],
    },

    // Level 5 - Trees
    {
      topicName: 'Binary Tree - Introduction',
      category: 'tree',
      difficultyLevel: 'intermediate',
      description: 'Hierarchical tree structure with two children',
      learningObjectives: ['Understand tree terminology', 'Tree traversals', 'Implement binary tree'],
      prerequisites: ['Singly Linked List'],
    },
    {
      topicName: 'Binary Search Tree (BST)',
      category: 'tree',
      difficultyLevel: 'intermediate',
      description: 'Ordered binary tree for efficient searching',
      learningObjectives: ['Implement BST', 'Insert and search', 'Delete nodes'],
      prerequisites: ['Binary Tree - Introduction'],
    },
    {
      topicName: 'Tree Traversals',
      category: 'tree',
      difficultyLevel: 'intermediate',
      description: 'Inorder, Preorder, Postorder traversals',
      learningObjectives: ['Implement traversals', 'Recursive vs iterative', 'Applications'],
      prerequisites: ['Binary Search Tree (BST)'],
    },
    {
      topicName: 'AVL Trees',
      category: 'tree',
      difficultyLevel: 'advanced',
      description: 'Self-balancing binary search tree',
      learningObjectives: ['Understand rotations', 'Balance factor', 'Maintain balance'],
      prerequisites: ['Tree Traversals'],
    },

    // Level 6 - Graphs
    {
      topicName: 'Graph - Introduction',
      category: 'graph',
      difficultyLevel: 'intermediate',
      description: 'Vertices and edges representation',
      learningObjectives: ['Graph terminology', 'Adjacency matrix', 'Adjacency list'],
      prerequisites: ['Binary Tree - Introduction'],
    },
    {
      topicName: 'Breadth-First Search (BFS)',
      category: 'graph',
      difficultyLevel: 'intermediate',
      description: 'Level-order graph traversal',
      learningObjectives: ['Implement BFS', 'Use queue', 'Find shortest path'],
      prerequisites: ['Graph - Introduction', 'Queue - Introduction'],
    },
    {
      topicName: 'Depth-First Search (DFS)',
      category: 'graph',
      difficultyLevel: 'intermediate',
      description: 'Deep exploration of graph paths',
      learningObjectives: ['Implement DFS', 'Recursive DFS', 'Detect cycles'],
      prerequisites: ['Breadth-First Search (BFS)'],
    },
    {
      topicName: "Dijkstra's Algorithm",
      category: 'graph',
      difficultyLevel: 'advanced',
      description: 'Shortest path algorithm for weighted graphs',
      learningObjectives: ['Implement Dijkstra', 'Priority queue usage', 'Find shortest paths'],
      prerequisites: ['Depth-First Search (DFS)'],
    },

    // Advanced Topics
    {
      topicName: 'Dynamic Programming - Introduction',
      category: 'dynamic_programming',
      difficultyLevel: 'advanced',
      description: 'Optimization technique using memoization',
      learningObjectives: ['Understand DP', 'Memoization', 'Tabulation'],
      prerequisites: ['Time Complexity Analysis'],
    },
    {
      topicName: 'Greedy Algorithms',
      category: 'greedy',
      difficultyLevel: 'advanced',
      description: 'Making locally optimal choices',
      learningObjectives: ['Greedy strategy', 'Activity selection', 'Huffman coding'],
      prerequisites: ['Time Complexity Analysis'],
    },
    {
      topicName: 'Binary Search',
      category: 'searching',
      difficultyLevel: 'beginner',
      description: 'Efficient searching in sorted arrays',
      learningObjectives: ['Implement binary search', 'Divide and conquer', 'Analyze complexity'],
      prerequisites: ['Arrays - Introduction'],
    },
    {
      topicName: 'Hashing',
      category: 'hashing',
      difficultyLevel: 'intermediate',
      description: 'Hash tables and collision handling',
      learningObjectives: ['Implement hash table', 'Hash functions', 'Handle collisions'],
      prerequisites: ['Arrays - Introduction'],
    },
    {
      topicName: 'Heap Data Structure',
      category: 'heap',
      difficultyLevel: 'intermediate',
      description: 'Priority queue implementation',
      learningObjectives: ['Implement min/max heap', 'Heapify operation', 'Heap sort'],
      prerequisites: ['Binary Tree - Introduction'],
    },
    {
      topicName: 'Trie Data Structure',
      category: 'trie',
      difficultyLevel: 'advanced',
      description: 'Prefix tree for string operations',
      learningObjectives: ['Implement trie', 'Insert and search strings', 'Autocomplete'],
      prerequisites: ['Binary Tree - Introduction'],
    },
    {
      topicName: 'Backtracking',
      category: 'backtracking',
      difficultyLevel: 'advanced',
      description: 'Systematic solution search',
      learningObjectives: ['N-Queens problem', 'Sudoku solver', 'Permutations'],
      prerequisites: ['Depth-First Search (DFS)'],
    },
  ];

  for (const topic of topics) {
    await prisma.dsaTopic.create({
      data: topic,
    });
  }

  console.log(`Seeded ${topics.length} DSA topics`);
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
