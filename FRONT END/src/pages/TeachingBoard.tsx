import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Container,
    Typography,
    Paper,
    Button,
    IconButton,
    LinearProgress,
    Chip,
} from '@mui/material';
import {
    PlayArrow as PlayIcon,
    Pause as PauseIcon,
    Replay as ReplayIcon,
    SkipNext as NextIcon,
    SkipPrevious as PreviousIcon,
    VolumeUp as VolumeUpIcon,
    VolumeOff as VolumeOffIcon,
    ArrowBack as ArrowBackIcon,
    Videocam as VideocamIcon,
    VideocamOff as VideocamOffIcon,
    Person as PersonIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface TeachingStep {
    id: number;
    type: 'title' | 'explanation' | 'example' | 'step' | 'visual' | 'result';
    content: string;
    voiceText: string;
    duration?: number; // Duration in milliseconds for this step
}

interface TopicData {
    id: string;
    topicName: string;
    category: string;
    difficultyLevel: string;
    estimatedDuration: number;
}

const TeachingBoard: React.FC = () => {
    const { topicId } = useParams<{ topicId: string }>();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    
    const [topic, setTopic] = useState<TopicData | null>(null);
    const [teachingSteps, setTeachingSteps] = useState<TeachingStep[]>([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [displayedContent, setDisplayedContent] = useState<string[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const [loading, setLoading] = useState(true);
    const [showAvatar, setShowAvatar] = useState(true);
    
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const keepAliveRef = useRef<NodeJS.Timeout | null>(null);

    // Fetch topic data
    useEffect(() => {
        if (topicId) {
            fetchTopicData();
        }
        
        // Load voices for speech synthesis
        if ('speechSynthesis' in window) {
            // Load voices
            window.speechSynthesis.getVoices();
            
            // Some browsers need this event to load voices
            window.speechSynthesis.onvoiceschanged = () => {
                const voices = window.speechSynthesis.getVoices();
                console.log('📢 Available voices loaded:', voices.length);
            };
        }
    }, [topicId]);

    const fetchTopicData = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/courses/${topicId}`);
            setTopic(response.data.data);
            
            // Generate teaching steps for the topic
            generateTeachingSteps(response.data.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching topic:', error);
            setLoading(false);
        }
    };

    const generateTeachingSteps = (topicData: TopicData) => {
        // Generate structured teaching steps based on topic
        const steps: TeachingStep[] = [
            {
                id: 1,
                type: 'title',
                content: topicData.topicName,
                voiceText: `Welcome! Today we will learn about ${topicData.topicName}. Let's begin our lesson.`,
                duration: 4000,
            },
            {
                id: 2,
                type: 'explanation',
                content: `What is ${topicData.topicName}?`,
                voiceText: `First, let me explain what ${topicData.topicName} is.`,
                duration: 3000,
            },
            {
                id: 3,
                type: 'explanation',
                content: getTopicDefinition(topicData.topicName),
                voiceText: getTopicDefinition(topicData.topicName),
                duration: 8000,
            },
            {
                id: 4,
                type: 'example',
                content: '📝 Let\'s see a practical example:',
                voiceText: 'Now, let me show you a practical example to make this concept crystal clear.',
                duration: 3000,
            },
            ...getTopicExampleSteps(topicData.topicName),
            {
                id: 100,
                type: 'result',
                content: '✅ Excellent! You now understand the basics of this concept.',
                voiceText: 'Congratulations! You now have a solid understanding of this concept. Remember, practice is the key to mastery. Keep coding!',
                duration: 5000,
            },
        ];
        
        setTeachingSteps(steps);
    };

    const getTopicDefinition = (topicName: string): string => {
        const definitions: { [key: string]: string } = {
            'Bubble Sort': 'Bubble Sort is a simple sorting algorithm that repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted. It gets its name because smaller elements bubble to the top of the list.',
            'Arrays - Introduction': 'An Array is a data structure that stores a collection of elements in contiguous memory locations. Each element can be accessed using an index number, starting from 0. Arrays are one of the most fundamental data structures in programming.',
            'Binary Search': 'Binary Search is an efficient algorithm for finding an item in a sorted list. It works by repeatedly dividing the search interval in half. If the value of the search key is less than the item in the middle, narrow the interval to the lower half, otherwise narrow it to the upper half.',
            'Linked List': 'A Linked List is a linear data structure where elements are stored in nodes. Each node contains data and a reference, or link, to the next node in the sequence. Unlike arrays, linked list elements are not stored in contiguous memory locations.',
            'Backtracking': 'Backtracking is an algorithmic technique for solving problems recursively by trying to build a solution incrementally. If at any point the solution cannot be extended further, we backtrack and try a different path. It is like exploring a maze - if you hit a dead end, you go back and try another route.',
            'Stack': 'A Stack is a linear data structure that follows the Last In First Out principle, meaning the last element added is the first one to be removed. Think of it like a stack of plates - you can only add or remove from the top.',
            'Queue': 'A Queue is a linear data structure that follows the First In First Out principle, meaning the first element added is the first one to be removed. Think of it like a line of people waiting - the first person in line is served first.',
            'Binary Tree': 'A Binary Tree is a hierarchical data structure where each node has at most two children, referred to as the left child and right child. It is widely used for searching, sorting, and organizing data efficiently.',
            'Hash Table': 'A Hash Table is a data structure that maps keys to values using a hash function. It provides very fast insertion, deletion, and lookup operations, typically in constant time. Think of it like a dictionary where you can quickly look up definitions.',
            'Graph': 'A Graph is a non-linear data structure consisting of nodes, called vertices, connected by edges. Graphs are used to represent networks, relationships, and connections between objects.',
        };
        
        return definitions[topicName] || `${topicName} is an important concept in Data Structures and Algorithms that helps solve computational problems efficiently. It is fundamental to understanding how computer programs organize and process data.`;
    };

    const getTopicExampleSteps = (topicName: string): TeachingStep[] => {
        // BACKTRACKING - Complete Full Implementation with Solved Example
        if (topicName.includes('Backtracking')) {
            return [
                {
                    id: 5,
                    type: 'explanation',
                    content: 'Why is Backtracking Important?',
                    voiceText: 'Backtracking is extremely important because it helps us solve complex problems that have many possible solutions. Let me explain this with a real example.',
                    duration: 10000,
                },
                {
                    id: 6,
                    type: 'explanation',
                    content: 'Real-World Example: Solving a Sudoku puzzle, finding paths in a maze, or arranging items with constraints.',
                    voiceText: 'Think about solving a Sudoku puzzle. When you place a number, you might realize later it does not work. So you erase it and try a different number. This is backtracking!',
                    duration: 12000,
                },
                {
                    id: 7,
                    type: 'visual',
                    content: '📝 Complete Example: N-Queens Problem',
                    voiceText: 'Now let me show you a complete solved example. We will solve the N-Queens problem step by step.',
                    duration: 8000,
                },
                {
                    id: 8,
                    type: 'explanation',
                    content: 'Problem Statement: Place 4 queens on a 4×4 chessboard',
                    voiceText: 'The problem is simple. We have a 4 by 4 chessboard, and we need to place 4 queens. The rule is that no two queens can attack each other.',
                    duration: 10000,
                },
                {
                    id: 9,
                    type: 'explanation',
                    content: 'Queens Attack: Same row, same column, or diagonal',
                    voiceText: 'A queen can attack any piece in the same row, same column, or along any diagonal. So we must be very careful where we place each queen.',
                    duration: 10000,
                },
                {
                    id: 10,
                    type: 'visual',
                    content: 'Empty Board:\n_ _ _ _\n_ _ _ _\n_ _ _ _\n_ _ _ _',
                    voiceText: 'Let us start with an empty 4 by 4 board. We will place queens one by one, row by row.',
                    duration: 8000,
                },
                {
                    id: 11,
                    type: 'step',
                    content: 'Step 1: Place first queen in Row 0, Column 0',
                    voiceText: 'Step 1. We start with the first row. Let us try placing a queen in column 0.',
                    duration: 8000,
                },
                {
                    id: 12,
                    type: 'visual',
                    content: 'Board After Step 1:\nQ _ _ _\n_ _ _ _\n_ _ _ _\n_ _ _ _',
                    voiceText: 'Good! We placed our first queen in row 0, column 0. The board now has one queen.',
                    duration: 8000,
                },
                {
                    id: 13,
                    type: 'step',
                    content: 'Step 2: Try to place second queen in Row 1',
                    voiceText: 'Step 2. Now we move to row 1. We need to find a safe column for the second queen.',
                    duration: 8000,
                },
                {
                    id: 14,
                    type: 'step',
                    content: 'Try Column 0? ❌ Blocked by first queen (same column)',
                    voiceText: 'Can we place it in column 0? No! Because the first queen is already in column 0, and they would attack each other.',
                    duration: 10000,
                },
                {
                    id: 15,
                    type: 'step',
                    content: 'Try Column 1? ❌ Blocked by diagonal attack',
                    voiceText: 'What about column 1? No! The first queen can attack diagonally, so column 1 is also unsafe.',
                    duration: 10000,
                },
                {
                    id: 16,
                    type: 'step',
                    content: 'Try Column 2? ✅ Safe! Place queen here',
                    voiceText: 'Now let us try column 2. Yes! Column 2 is safe. The first queen cannot attack here. Let us place the second queen.',
                    duration: 10000,
                },
                {
                    id: 17,
                    type: 'visual',
                    content: 'Board After Step 2:\nQ _ _ _\n_ _ Q _\n_ _ _ _\n_ _ _ _',
                    voiceText: 'Perfect! Now we have two queens placed safely on the board. The first queen is at row 0 column 0, and the second queen is at row 1 column 2.',
                    duration: 10000,
                },
                {
                    id: 18,
                    type: 'step',
                    content: 'Step 3: Try to place third queen in Row 2',
                    voiceText: 'Step 3. Let us move to row 2 and find a safe position for the third queen.',
                    duration: 8000,
                },
                {
                    id: 19,
                    type: 'step',
                    content: 'Try all columns in Row 2... ❌ All unsafe!',
                    voiceText: 'We try column 0, column 1, column 2, column 3. But oh no! All positions in row 2 are under attack. We cannot place a queen here.',
                    duration: 12000,
                },
                {
                    id: 20,
                    type: 'explanation',
                    content: '⚠️ BACKTRACK! Go back to Row 1 and try different position',
                    voiceText: 'This is where backtracking comes in! Since row 2 has no safe position, we must go back to row 1. We will remove the queen from row 1 and try a different column.',
                    duration: 12000,
                },
                {
                    id: 21,
                    type: 'step',
                    content: 'Backtrack to Row 1: Try Column 3 instead',
                    voiceText: 'We go back to row 1. This time, let us try placing the queen in column 3 instead of column 2.',
                    duration: 10000,
                },
                {
                    id: 22,
                    type: 'visual',
                    content: 'Board After Backtracking:\nQ _ _ _\n_ _ _ Q\n_ _ _ _\n_ _ _ _',
                    voiceText: 'Good! Now the second queen is in row 1, column 3. Let us try row 2 again.',
                    duration: 10000,
                },
                {
                    id: 23,
                    type: 'step',
                    content: 'Step 3 (Retry): Place third queen in Row 2, Column 1',
                    voiceText: 'Now we try row 2 again. Let us check column 1. Yes! Column 1 is safe now. We can place the third queen here.',
                    duration: 10000,
                },
                {
                    id: 24,
                    type: 'visual',
                    content: 'Board After Step 3:\nQ _ _ _\n_ _ _ Q\n_ Q _ _\n_ _ _ _',
                    voiceText: 'Excellent! Three queens are now placed. Row 0 has a queen in column 0. Row 1 has a queen in column 3. Row 2 has a queen in column 1.',
                    duration: 12000,
                },
                {
                    id: 25,
                    type: 'step',
                    content: 'Step 4: Place fourth queen in Row 3, Column 2',
                    voiceText: 'Finally, let us place the last queen in row 3. We check each column and find that column 2 is safe!',
                    duration: 10000,
                },
                {
                    id: 26,
                    type: 'visual',
                    content: '✅ FINAL SOLUTION:\nQ _ _ _\n_ _ _ Q\n_ Q _ _\n_ _ Q _',
                    voiceText: 'Congratulations! We found the solution! All four queens are placed, and none of them can attack each other. This is the power of backtracking!',
                    duration: 12000,
                },
                {
                    id: 27,
                    type: 'explanation',
                    content: '🎯 Key Points of Backtracking:',
                    voiceText: 'Let me summarize the key points of backtracking.',
                    duration: 8000,
                },
                {
                    id: 28,
                    type: 'step',
                    content: '1. Try one option at a time',
                    voiceText: 'Point 1. Try placing queens one at a time, one row at a time.',
                    duration: 7000,
                },
                {
                    id: 29,
                    type: 'step',
                    content: '2. Check if the option is valid',
                    voiceText: 'Point 2. Check if the current placement is safe. If not, reject it immediately.',
                    duration: 8000,
                },
                {
                    id: 30,
                    type: 'step',
                    content: '3. If stuck, go back and try different option',
                    voiceText: 'Point 3. If you reach a dead end where no option works, backtrack to the previous step and try a different option.',
                    duration: 10000,
                },
                {
                    id: 31,
                    type: 'step',
                    content: '4. Repeat until solution is found',
                    voiceText: 'Point 4. Keep trying and backtracking until you find a valid solution. This is the essence of backtracking.',
                    duration: 10000,
                },
                {
                    id: 32,
                    type: 'explanation',
                    content: '📊 Time Complexity: O(N!) - Tries many combinations',
                    voiceText: 'The time complexity of backtracking is usually exponential, because we try many different combinations. But it is still better than checking every single possibility!',
                    duration: 12000,
                },
            ];
        }
        
        // BUBBLE SORT - Complete Implementation
        if (topicName.includes('Bubble Sort')) {
            return [
                {
                    id: 5,
                    type: 'visual',
                    content: 'Initial Array: [5, 3, 8, 1, 4]',
                    voiceText: 'Let\'s start with an unsorted array: 5, 3, 8, 1, 4',
                    duration: 3000,
                },
                {
                    id: 6,
                    type: 'step',
                    content: 'Pass 1 - Step 1: Compare 5 and 3',
                    voiceText: 'First pass, step 1. We compare 5 and 3. Since 5 is greater than 3, we need to swap them.',
                    duration: 4000,
                },
                {
                    id: 7,
                    type: 'visual',
                    content: 'Array: [3, 5, 8, 1, 4] ✓',
                    voiceText: 'After swapping, we get: 3, 5, 8, 1, 4',
                    duration: 3000,
                },
                {
                    id: 8,
                    type: 'step',
                    content: 'Pass 1 - Step 2: Compare 5 and 8',
                    voiceText: 'Next, we compare 5 and 8. They are in correct order, so no swap needed.',
                    duration: 3000,
                },
                {
                    id: 9,
                    type: 'step',
                    content: 'Pass 1 - Step 3: Compare 8 and 1',
                    voiceText: 'Now we compare 8 and 1. Since 8 is greater, we swap them.',
                    duration: 3000,
                },
                {
                    id: 10,
                    type: 'visual',
                    content: 'Array: [3, 5, 1, 8, 4] ✓',
                    voiceText: 'The array now looks like: 3, 5, 1, 8, 4',
                    duration: 3000,
                },
                {
                    id: 11,
                    type: 'step',
                    content: 'Pass 1 - Step 4: Compare 8 and 4',
                    voiceText: 'Finally, we compare 8 and 4. We need to swap them.',
                    duration: 3000,
                },
                {
                    id: 12,
                    type: 'visual',
                    content: 'Array: [3, 5, 1, 4, 8] ✓ (8 is in final position!)',
                    voiceText: 'After first pass: 3, 5, 1, 4, 8. Notice that 8, the largest element, has bubbled to its final position at the end!',
                    duration: 5000,
                },
                {
                    id: 13,
                    type: 'explanation',
                    content: 'Pass 2: Repeat the process for remaining elements...',
                    voiceText: 'We repeat this process for the remaining elements. Each pass moves the next largest element to its correct position.',
                    duration: 4000,
                },
                {
                    id: 14,
                    type: 'visual',
                    content: 'After Pass 2: [3, 1, 4, 5, 8] ✓',
                    voiceText: 'After the second pass, we get: 3, 1, 4, 5, 8',
                    duration: 3000,
                },
                {
                    id: 15,
                    type: 'visual',
                    content: 'After Pass 3: [1, 3, 4, 5, 8] ✓',
                    voiceText: 'After the third pass: 1, 3, 4, 5, 8',
                    duration: 3000,
                },
                {
                    id: 16,
                    type: 'visual',
                    content: 'Final Sorted Array: [1, 3, 4, 5, 8] ✅',
                    voiceText: 'And we have our final sorted array: 1, 3, 4, 5, 8. All elements are now in ascending order!',
                    duration: 4000,
                },
                {
                    id: 17,
                    type: 'explanation',
                    content: 'Time Complexity: O(n²) | Space Complexity: O(1)',
                    voiceText: 'Bubble sort has a time complexity of O of n squared, and space complexity of O of 1, meaning it sorts in place without extra memory.',
                    duration: 5000,
                },
            ];
        }
        
        // ARRAYS - Complete Implementation
        if (topicName.includes('Array')) {
            return [
                {
                    id: 5,
                    type: 'visual',
                    content: 'Array Example: [10, 20, 30, 40, 50]',
                    voiceText: 'Here is an array with 5 elements: 10, 20, 30, 40, and 50',
                    duration: 3000,
                },
                {
                    id: 6,
                    type: 'step',
                    content: 'Index:    0   1   2   3   4',
                    voiceText: 'Each element has an index starting from 0. So we have indices 0, 1, 2, 3, and 4.',
                    duration: 4000,
                },
                {
                    id: 7,
                    type: 'step',
                    content: 'Access: array[0] = 10',
                    voiceText: 'To access the first element, we use index 0, which gives us 10.',
                    duration: 3000,
                },
                {
                    id: 8,
                    type: 'step',
                    content: 'Access: array[2] = 30',
                    voiceText: 'To access the element at index 2, we get the value 30.',
                    duration: 3000,
                },
                {
                    id: 9,
                    type: 'step',
                    content: 'Access: array[4] = 50',
                    voiceText: 'And index 4 gives us the last element, 50.',
                    duration: 3000,
                },
                {
                    id: 10,
                    type: 'explanation',
                    content: 'Memory Layout: Elements stored in contiguous blocks',
                    voiceText: 'Arrays store elements in contiguous memory locations, meaning they are placed next to each other in memory, which allows for fast access.',
                    duration: 5000,
                },
                {
                    id: 11,
                    type: 'step',
                    content: 'Update: array[1] = 25',
                    voiceText: 'We can update any element directly. For example, changing index 1 to 25.',
                    duration: 3000,
                },
                {
                    id: 12,
                    type: 'visual',
                    content: 'Updated Array: [10, 25, 30, 40, 50] ✓',
                    voiceText: 'Our updated array now looks like: 10, 25, 30, 40, 50',
                    duration: 3000,
                },
                {
                    id: 13,
                    type: 'explanation',
                    content: 'Key Operations: Access O(1), Search O(n), Insert O(n), Delete O(n)',
                    voiceText: 'Arrays provide constant time access, meaning O of 1, but searching, inserting, and deleting take linear time, or O of n.',
                    duration: 6000,
                },
            ];
        }
        
        // Default fallback with generic content
        return [
            {
                id: 5,
                type: 'step',
                content: 'Let me walk you through the key concepts step by step.',
                voiceText: 'Let me walk you through the key concepts of this topic step by step.',
                duration: 3000,
            },
            {
                id: 6,
                type: 'explanation',
                content: 'This concept is fundamental to understanding data structures and algorithms.',
                voiceText: 'This concept is fundamental to understanding how data structures and algorithms work in computer science.',
                duration: 4000,
            },
            {
                id: 7,
                type: 'step',
                content: 'Practice problems will help you master this topic.',
                voiceText: 'To truly master this topic, practice is essential. Try solving related problems and implementing the concept yourself.',
                duration: 5000,
            },
        ];
    };

    // Play teaching
    const handlePlay = () => {
        if (currentStepIndex >= teachingSteps.length) {
            handleReplay();
            return;
        }
        
        setIsPlaying(true);
        playCurrentStep();
    };

    // Pause teaching
    const handlePause = () => {
        setIsPlaying(false);
        stopVoice();
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

    // Replay from beginning
    const handleReplay = () => {
        setCurrentStepIndex(0);
        setDisplayedContent([]);
        setIsPlaying(false);
        stopVoice();
    };

    // Next step
    const handleNext = () => {
        if (currentStepIndex < teachingSteps.length - 1) {
            // Stop current speech and timeout
            stopVoice();
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            
            // Move to next step
            setCurrentStepIndex(prev => prev + 1);
        }
    };

    // Previous step
    const handlePrevious = () => {
        if (currentStepIndex > 0) {
            // Stop current speech and timeout
            stopVoice();
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            
            // Move to previous step and remove last content
            setCurrentStepIndex(prev => prev - 1);
            setDisplayedContent(prev => prev.slice(0, -1));
        }
    };

    // Play current step
    const playCurrentStep = () => {
        // Clear any existing timeout first
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        
        // Stop any ongoing speech
        stopVoice();
        
        if (currentStepIndex >= teachingSteps.length) {
            setIsPlaying(false);
            return;
        }

        const step = teachingSteps[currentStepIndex];
        
        // Add content to board
        setDisplayedContent(prev => [...prev, step.content]);
        
        // Speak the voice text with delay to ensure clean state
        if (voiceEnabled) {
            setTimeout(() => {
                speakText(step.voiceText);
            }, 300);
        }
        
        // Move to next step after duration
        const duration = step.duration || 8000;
        timeoutRef.current = setTimeout(() => {
            if (isPlaying) {
                setCurrentStepIndex(prev => prev + 1);
            }
        }, duration);
    };

    // Effect to play step when index changes (only during playing)
    useEffect(() => {
        if (isPlaying && currentStepIndex < teachingSteps.length) {
            playCurrentStep();
        } else if (currentStepIndex >= teachingSteps.length && isPlaying) {
            setIsPlaying(false);
            stopVoice();
        }
        
        // Cleanup function
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };
    }, [currentStepIndex, isPlaying]);

    // Voice synthesis with better reliability
    const speakText = (text: string) => {
        if (!('speechSynthesis' in window)) {
            console.warn('Speech synthesis not supported');
            return;
        }
        
        // Cancel any ongoing speech completely
        window.speechSynthesis.cancel();
        
        // Wait for cancellation to complete
        setTimeout(() => {
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Optimal settings for complete speech
            utterance.rate = 0.9;  // Slower for completeness
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';
            
            // Select best voice
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                // Prefer high-quality voices
                const bestVoice = 
                    voices.find(v => v.name.includes('Google') && v.lang === 'en-US') ||
                    voices.find(v => v.name.includes('Microsoft') && v.lang === 'en-US') ||
                    voices.find(v => v.lang === 'en-US' && v.localService) ||
                    voices.find(v => v.lang === 'en-US') ||
                    voices[0];
                
                utterance.voice = bestVoice;
                console.log('🎤 Using voice:', bestVoice.name);
            }
            
            // Event handlers with proper cleanup
            utterance.onstart = () => {
                console.log('🔊 Started:', text.substring(0, 50) + '...');
                setIsSpeaking(true);
            };
            
            utterance.onend = () => {
                console.log('✅ Completed speaking');
                setIsSpeaking(false);
                if (keepAliveRef.current) {
                    clearInterval(keepAliveRef.current);
                    keepAliveRef.current = null;
                }
            };
            
            utterance.onerror = (event) => {
                console.error('❌ Speech error:', event.error);
                setIsSpeaking(false);
                if (keepAliveRef.current) {
                    clearInterval(keepAliveRef.current);
                    keepAliveRef.current = null;
                }
            };
            
            utteranceRef.current = utterance;
            
            // Speak
            window.speechSynthesis.speak(utterance);
            
            // Keep-alive for long text (prevents Chrome cutting off)
            if (text.length > 80) {
                keepAliveRef.current = setInterval(() => {
                    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
                        window.speechSynthesis.pause();
                        window.speechSynthesis.resume();
                    }
                }, 8000); // Every 8 seconds
            }
        }, 250);
    };

    const stopVoice = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
        
        // Clear keep-alive timer
        if (keepAliveRef.current) {
            clearInterval(keepAliveRef.current);
            keepAliveRef.current = null;
        }
    };

    const toggleVoice = () => {
        setVoiceEnabled(prev => !prev);
        if (!voiceEnabled) {
            stopVoice();
        }
    };
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopVoice();
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    if (loading) {
        return (
            <>
                <Navbar />
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                    <Typography>Loading teaching board...</Typography>
                </Box>
            </>
        );
    }

    const progress = teachingSteps.length > 0 ? ((currentStepIndex + 1) / teachingSteps.length) * 100 : 0;

    return (
        <>
            <Navbar />
            <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={() => navigate('/courses')}>
                            <ArrowBackIcon />
                        </IconButton>
                        <Box>
                            <Typography variant="h4" fontWeight="600">
                                AI Teaching Board
                            </Typography>
                            <Typography variant="subtitle1" color="text.secondary">
                                {topic?.topicName}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip label={topic?.category} color="primary" size="small" />
                        <Chip label={topic?.difficultyLevel} size="small" />
                        <Chip 
                            label={`${topic?.estimatedDuration} min`} 
                            size="small"
                            variant="outlined"
                        />
                    </Box>
                </Box>

                {/* Progress Bar */}
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            Lesson Progress
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Step {currentStepIndex + 1} of {teachingSteps.length}
                        </Typography>
                    </Box>
                    <LinearProgress 
                        variant="determinate" 
                        value={progress} 
                        sx={{ height: 8, borderRadius: 4 }}
                    />
                </Box>

                {/* Virtual Teaching Board */}
                <Paper
                    elevation={3}
                    sx={{
                        minHeight: '500px',
                        backgroundColor: '#1a1a1a',
                        color: '#ffffff',
                        p: 4,
                        mb: 3,
                        borderRadius: 2,
                        position: 'relative',
                        overflow: 'auto',
                        fontFamily: 'monospace',
                    }}
                >
                    {/* Board Header */}
                    <Box sx={{ 
                        textAlign: 'center', 
                        pb: 3, 
                        borderBottom: '2px solid #333',
                        mb: 3 
                    }}>
                        <Typography variant="h5" sx={{ color: '#4CAF50', fontWeight: 600 }}>
                            📚 AI Classroom Teaching Board
                        </Typography>
                    </Box>

                    {/* AI Teacher Video Avatar */}
                    {showAvatar && (
                        <Paper
                            elevation={6}
                            sx={{
                                position: 'absolute',
                                top: 20,
                                right: 20,
                                width: 280,
                                height: 280,
                                borderRadius: 3,
                                overflow: 'hidden',
                                border: isSpeaking ? '4px solid #4CAF50' : '4px solid #333',
                                backgroundColor: '#2a2a2a',
                                transition: 'all 0.3s ease',
                                boxShadow: isSpeaking 
                                    ? '0 0 30px rgba(76, 175, 80, 0.6)' 
                                    : '0 4px 20px rgba(0,0,0,0.5)',
                                zIndex: 10,
                            }}
                        >
                            {/* Video Call Header */}
                            <Box sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                p: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <VideocamIcon sx={{ fontSize: 20, color: 'white' }} />
                                    <Typography variant="caption" sx={{ color: 'white', fontWeight: 600 }}>
                                        AI Teacher Live
                                    </Typography>
                                </Box>
                                {isSpeaking && (
                                    <Box sx={{
                                        display: 'flex',
                                        gap: 0.5,
                                        alignItems: 'center',
                                    }}>
                                        <Box sx={{
                                            width: 4,
                                            height: 12,
                                            backgroundColor: '#4CAF50',
                                            borderRadius: 1,
                                            animation: 'pulse 0.6s ease-in-out infinite',
                                            '@keyframes pulse': {
                                                '0%, 100%': { height: 12 },
                                                '50%': { height: 20 },
                                            },
                                        }} />
                                        <Box sx={{
                                            width: 4,
                                            height: 16,
                                            backgroundColor: '#4CAF50',
                                            borderRadius: 1,
                                            animation: 'pulse 0.6s ease-in-out infinite 0.2s',
                                        }} />
                                        <Box sx={{
                                            width: 4,
                                            height: 12,
                                            backgroundColor: '#4CAF50',
                                            borderRadius: 1,
                                            animation: 'pulse 0.6s ease-in-out infinite 0.4s',
                                        }} />
                                    </Box>
                                )}
                            </Box>

                            {/* AI Avatar Container */}
                            <Box sx={{
                                height: 'calc(100% - 40px)',
                                background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                position: 'relative',
                                overflow: 'hidden',
                            }}>
                                {/* Animated Background */}
                                <Box sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    opacity: isSpeaking ? 0.3 : 0.1,
                                    background: 'radial-gradient(circle at center, #4CAF50 0%, transparent 70%)',
                                    animation: isSpeaking ? 'breathe 2s ease-in-out infinite' : 'none',
                                    '@keyframes breathe': {
                                        '0%, 100%': { transform: 'scale(1)', opacity: 0.3 },
                                        '50%': { transform: 'scale(1.2)', opacity: 0.5 },
                                    },
                                }} />

                                {/* AI Robot Avatar Image */}
                                <Box sx={{
                                    width: 160,
                                    height: 160,
                                    borderRadius: '50%',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    mb: 2,
                                    border: '4px solid rgba(255,255,255,0.2)',
                                    boxShadow: isSpeaking 
                                        ? '0 0 30px rgba(76, 175, 80, 0.6), 0 0 60px rgba(76, 175, 80, 0.3)' 
                                        : '0 8px 16px rgba(0,0,0,0.3)',
                                    animation: isSpeaking ? 'speaking 0.6s ease-in-out infinite' : 'none',
                                    '@keyframes speaking': {
                                        '0%, 100%': { transform: 'scale(1)' },
                                        '25%': { transform: 'scale(1.03) translateY(-2px)' },
                                        '50%': { transform: 'scale(1.05)' },
                                        '75%': { transform: 'scale(1.03) translateY(2px)' },
                                    },
                                    position: 'relative',
                                    zIndex: 1,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                }}>
                                    {/* AI Robot Image with Animated Border Ring */}
                                    <Box sx={{
                                        position: 'absolute',
                                        top: -6,
                                        left: -6,
                                        right: -6,
                                        bottom: -6,
                                        borderRadius: '50%',
                                        border: isSpeaking ? '3px solid #4CAF50' : '3px solid transparent',
                                        animation: isSpeaking ? 'rotate 3s linear infinite' : 'none',
                                        '@keyframes rotate': {
                                            '0%': { transform: 'rotate(0deg)' },
                                            '100%': { transform: 'rotate(360deg)' },
                                        },
                                        background: isSpeaking 
                                            ? 'conic-gradient(from 0deg, #4CAF50, #81C784, #4CAF50, #66BB6A, #4CAF50)' 
                                            : 'none',
                                        opacity: 0.6,
                                        zIndex: -1,
                                    }} />
                                    
                                    {/* Robot Emoji/Icon - You can replace with actual image */}
                                    <Box sx={{
                                        fontSize: '120px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        filter: isSpeaking ? 'brightness(1.2)' : 'brightness(1)',
                                        transition: 'filter 0.3s ease',
                                        animation: isSpeaking ? 'headBob 1.5s ease-in-out infinite' : 'none',
                                        '@keyframes headBob': {
                                            '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
                                            '25%': { transform: 'translateY(-3px) rotate(0deg)' },
                                            '50%': { transform: 'translateY(0) rotate(2deg)' },
                                            '75%': { transform: 'translateY(-2px) rotate(0deg)' },
                                        },
                                    }}>
                                        🤖
                                    </Box>
                                    
                                    {/* AI Eyes Blinking Effect */}
                                    <Box sx={{
                                        position: 'absolute',
                                        top: 50,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        display: 'flex',
                                        gap: 2,
                                    }}>
                                        {/* Left Eye */}
                                        <Box sx={{
                                            width: 16,
                                            height: 16,
                                            borderRadius: '50%',
                                            backgroundColor: isSpeaking ? '#4CAF50' : '#2196F3',
                                            boxShadow: isSpeaking 
                                                ? '0 0 15px rgba(76, 175, 80, 0.8)' 
                                                : '0 0 10px rgba(33, 150, 243, 0.6)',
                                            animation: 'blink 4s ease-in-out infinite',
                                            '@keyframes blink': {
                                                '0%, 95%, 100%': { height: 16 },
                                                '97%': { height: 2 },
                                            },
                                        }} />
                                        {/* Right Eye */}
                                        <Box sx={{
                                            width: 16,
                                            height: 16,
                                            borderRadius: '50%',
                                            backgroundColor: isSpeaking ? '#4CAF50' : '#2196F3',
                                            boxShadow: isSpeaking 
                                                ? '0 0 15px rgba(76, 175, 80, 0.8)' 
                                                : '0 0 10px rgba(33, 150, 243, 0.6)',
                                            animation: 'blink 4s ease-in-out infinite',
                                        }} />
                                    </Box>
                                    
                                    {/* Speaking Mouth Animation Overlay */}
                                    {isSpeaking && (
                                        <Box sx={{
                                            position: 'absolute',
                                            bottom: 35,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            width: 40,
                                            height: 30,
                                            borderRadius: '50%',
                                            backgroundColor: 'rgba(76, 175, 80, 0.3)',
                                            animation: 'mouthMove 0.4s ease-in-out infinite',
                                            '@keyframes mouthMove': {
                                                '0%, 100%': { 
                                                    height: 15,
                                                    width: 40,
                                                    borderRadius: '50% 50% 50% 50%',
                                                },
                                                '50%': { 
                                                    height: 25,
                                                    width: 35,
                                                    borderRadius: '50% 50% 60% 60%',
                                                },
                                            },
                                        }} />
                                    )}
                                </Box>

                                {/* AI Name */}
                                <Typography 
                                    variant="h6" 
                                    sx={{ 
                                        color: 'white',
                                        fontWeight: 600,
                                        mb: 1,
                                        textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                        position: 'relative',
                                        zIndex: 1,
                                    }}
                                >
                                    Professor AI
                                </Typography>

                                {/* Status Indicator */}
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    px: 2,
                                    py: 0.5,
                                    borderRadius: 2,
                                    backgroundColor: isSpeaking ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255,255,255,0.05)',
                                    border: `1px solid ${isSpeaking ? '#4CAF50' : 'rgba(255,255,255,0.1)'}`,
                                    position: 'relative',
                                    zIndex: 1,
                                }}>
                                    <Box sx={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        backgroundColor: isSpeaking ? '#4CAF50' : '#FFA726',
                                        animation: isSpeaking ? 'blink 1s ease-in-out infinite' : 'none',
                                        '@keyframes blink': {
                                            '0%, 100%': { opacity: 1 },
                                            '50%': { opacity: 0.3 },
                                        },
                                    }} />
                                    <Typography 
                                        variant="caption" 
                                        sx={{ 
                                            color: isSpeaking ? '#4CAF50' : '#FFA726',
                                            fontWeight: 600,
                                            fontSize: '0.75rem',
                                        }}
                                    >
                                        {isSpeaking ? 'Teaching...' : 'Ready'}
                                    </Typography>
                                </Box>

                                {/* Voice Wave Animation (when speaking) */}
                                {isSpeaking && (
                                    <>
                                        {/* Sound Wave Bars */}
                                        <Box sx={{
                                            position: 'absolute',
                                            bottom: 20,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            display: 'flex',
                                            gap: 0.5,
                                            alignItems: 'flex-end',
                                            height: 40,
                                        }}>
                                            {[...Array(12)].map((_, i) => (
                                                <Box
                                                    key={i}
                                                    sx={{
                                                        width: 3,
                                                        backgroundColor: '#4CAF50',
                                                        borderRadius: 1,
                                                        animation: `wave 0.8s ease-in-out infinite ${i * 0.1}s`,
                                                        '@keyframes wave': {
                                                            '0%, 100%': { height: '10px' },
                                                            '50%': { height: '30px' },
                                                        },
                                                    }}
                                                />
                                            ))}
                                        </Box>

                                        {/* Floating Particles Effect */}
                                        {[...Array(8)].map((_, i) => (
                                            <Box
                                                key={`particle-${i}`}
                                                sx={{
                                                    position: 'absolute',
                                                    width: 6,
                                                    height: 6,
                                                    borderRadius: '50%',
                                                    backgroundColor: '#4CAF50',
                                                    opacity: 0.6,
                                                    top: `${30 + Math.random() * 40}%`,
                                                    left: `${20 + Math.random() * 60}%`,
                                                    animation: `float 3s ease-in-out infinite ${i * 0.3}s`,
                                                    '@keyframes float': {
                                                        '0%, 100%': { 
                                                            transform: 'translateY(0) scale(1)',
                                                            opacity: 0.6,
                                                        },
                                                        '50%': { 
                                                            transform: 'translateY(-20px) scale(1.5)',
                                                            opacity: 0.2,
                                                        },
                                                    },
                                                }}
                                            />
                                        ))}
                                    </>
                                )}
                            </Box>
                        </Paper>
                    )}

                    {/* Board Content */}
                    <Box sx={{ 
                        minHeight: '350px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                    }}>
                        {displayedContent.length === 0 ? (
                            <Box sx={{ 
                                textAlign: 'center', 
                                mt: 10,
                                opacity: 0.5 
                            }}>
                                <Typography variant="h6">
                                    Press PLAY to start the lesson
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    The AI teacher will guide you step by step
                                </Typography>
                            </Box>
                        ) : (
                            displayedContent.map((content, index) => {
                                const step = teachingSteps[index];
                                
                                // Safety check: skip if step is undefined
                                if (!step) {
                                    return null;
                                }
                                
                                const isLatest = index === displayedContent.length - 1;
                                
                                return (
                                    <Box 
                                        key={index}
                                        sx={{
                                            animation: isLatest ? 'fadeIn 0.5s ease-in' : 'none',
                                            '@keyframes fadeIn': {
                                                '0%': { opacity: 0, transform: 'translateY(-10px)' },
                                                '100%': { opacity: 1, transform: 'translateY(0)' },
                                            },
                                        }}
                                    >
                                        {step.type === 'title' && (
                                            <Typography 
                                                variant="h3" 
                                                sx={{ 
                                                    textAlign: 'center',
                                                    color: '#FFD700',
                                                    fontWeight: 700,
                                                    textDecoration: 'underline',
                                                    mb: 2,
                                                }}
                                            >
                                                {content}
                                            </Typography>
                                        )}
                                        
                                        {step.type === 'explanation' && (
                                            <Typography 
                                                variant="h6" 
                                                sx={{ 
                                                    color: '#4CAF50',
                                                    fontWeight: 500,
                                                    lineHeight: 1.8,
                                                }}
                                            >
                                                {content}
                                            </Typography>
                                        )}
                                        
                                        {step.type === 'example' && (
                                            <Typography 
                                                variant="h5" 
                                                sx={{ 
                                                    color: '#2196F3',
                                                    fontWeight: 600,
                                                    mt: 2,
                                                }}
                                            >
                                                {content}
                                            </Typography>
                                        )}
                                        
                                        {step.type === 'step' && (
                                            <Typography 
                                                variant="body1" 
                                                sx={{ 
                                                    color: '#FF9800',
                                                    fontSize: '1.1rem',
                                                    pl: 2,
                                                    borderLeft: '4px solid #FF9800',
                                                }}
                                            >
                                                {content}
                                            </Typography>
                                        )}
                                        
                                        {step.type === 'visual' && (
                                            <Box sx={{ 
                                                textAlign: 'center',
                                                p: 3,
                                                backgroundColor: '#2a2a2a',
                                                borderRadius: 2,
                                                border: '2px solid #4CAF50',
                                            }}>
                                                <Typography 
                                                    variant="h5" 
                                                    sx={{ 
                                                        color: '#00E676',
                                                        fontFamily: 'monospace',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {content}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        {step.type === 'result' && (
                                            <Typography 
                                                variant="h5" 
                                                sx={{ 
                                                    textAlign: 'center',
                                                    color: '#4CAF50',
                                                    fontWeight: 700,
                                                    mt: 3,
                                                    p: 2,
                                                    border: '3px solid #4CAF50',
                                                    borderRadius: 2,
                                                }}
                                            >
                                                {content}
                                            </Typography>
                                        )}
                                    </Box>
                                );
                            })
                        )}
                        
                        {/* Speaking Indicator */}
                        {isSpeaking && (
                            <Box sx={{ 
                                position: 'absolute', 
                                top: 20, 
                                right: 20,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                backgroundColor: '#4CAF50',
                                color: 'white',
                                px: 2,
                                py: 1,
                                borderRadius: 2,
                            }}>
                                <VolumeUpIcon />
                                <Typography variant="body2">AI Speaking...</Typography>
                            </Box>
                        )}
                    </Box>
                </Paper>

                {/* Teaching Controls */}
                <Paper elevation={2} sx={{ p: 3 }}>
                    <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        gap: 2,
                    }}>
                        {/* Previous Button */}
                        <IconButton 
                            onClick={handlePrevious}
                            disabled={currentStepIndex === 0}
                            sx={{ 
                                backgroundColor: 'primary.main',
                                color: 'white',
                                '&:hover': { backgroundColor: 'primary.dark' },
                                '&:disabled': { backgroundColor: 'grey.300' },
                            }}
                        >
                            <PreviousIcon />
                        </IconButton>

                        {/* Play/Pause Button */}
                        {!isPlaying ? (
                            <Button
                                variant="contained"
                                size="large"
                                startIcon={<PlayIcon />}
                                onClick={handlePlay}
                                sx={{ 
                                    px: 4,
                                    py: 1.5,
                                    fontSize: '1.1rem',
                                }}
                            >
                                {currentStepIndex >= teachingSteps.length ? 'Replay' : 'Play Lesson'}
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                color="warning"
                                size="large"
                                startIcon={<PauseIcon />}
                                onClick={handlePause}
                                sx={{ 
                                    px: 4,
                                    py: 1.5,
                                    fontSize: '1.1rem',
                                }}
                            >
                                Pause
                            </Button>
                        )}

                        {/* Next Button */}
                        <IconButton 
                            onClick={handleNext}
                            disabled={currentStepIndex >= teachingSteps.length - 1}
                            sx={{ 
                                backgroundColor: 'primary.main',
                                color: 'white',
                                '&:hover': { backgroundColor: 'primary.dark' },
                                '&:disabled': { backgroundColor: 'grey.300' },
                            }}
                        >
                            <NextIcon />
                        </IconButton>

                        {/* Replay Button */}
                        <IconButton 
                            onClick={handleReplay}
                            sx={{ 
                                backgroundColor: 'secondary.main',
                                color: 'white',
                                '&:hover': { backgroundColor: 'secondary.dark' },
                                ml: 2,
                            }}
                        >
                            <ReplayIcon />
                        </IconButton>

                        {/* Voice Toggle */}
                        <IconButton 
                            onClick={toggleVoice}
                            sx={{ 
                                backgroundColor: voiceEnabled ? 'success.main' : 'grey.500',
                                color: 'white',
                                '&:hover': { 
                                    backgroundColor: voiceEnabled ? 'success.dark' : 'grey.600' 
                                },
                                ml: 2,
                            }}
                        >
                            {voiceEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
                        </IconButton>

                        {/* Camera Toggle */}
                        <IconButton 
                            onClick={() => setShowAvatar(prev => !prev)}
                            sx={{ 
                                backgroundColor: showAvatar ? 'info.main' : 'grey.500',
                                color: 'white',
                                '&:hover': { 
                                    backgroundColor: showAvatar ? 'info.dark' : 'grey.600' 
                                },
                                ml: 1,
                            }}
                        >
                            {showAvatar ? <VideocamIcon /> : <VideocamOffIcon />}
                        </IconButton>
                    </Box>

                    {/* Control Labels */}
                    <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'center',
                        gap: 3.5,
                        mt: 2,
                    }}>
                        <Typography variant="caption" color="text.secondary">
                            Previous
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Play / Pause
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Next
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Replay
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Voice: {voiceEnabled ? 'ON' : 'OFF'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Camera: {showAvatar ? 'ON' : 'OFF'}
                        </Typography>
                    </Box>
                </Paper>

                {/* Tips Section */}
                <Paper elevation={1} sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5' }}>
                    <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                        💡 How to Use:
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        • Press <strong>Play</strong> to start the AI teaching session
                        <br />
                        • Use <strong>Previous/Next</strong> to navigate through steps manually
                        <br />
                        • Click <strong>Pause</strong> to stop at any point
                        <br />
                        • Press <strong>Replay</strong> to restart the lesson from beginning
                        <br />
                        • Toggle <strong>Voice</strong> to enable/disable audio explanation
                    </Typography>
                </Paper>
            </Container>
        </>
    );
};

export default TeachingBoard;
