import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Paper,
    Button,
    Tabs,
    Tab,
    CircularProgress,
    Alert,
    LinearProgress,
    Card,
    CardContent,
    IconButton,
    Divider,
    Chip,
} from '@mui/material';
import {
    VolumeUp as VolumeUpIcon,
    Code as CodeIcon,
    Quiz as QuizIcon,
    CheckCircle as CheckCircleIcon,
    Timer as TimerIcon,
    ArrowBack as ArrowBackIcon,
    PlayArrow as PlayArrowIcon,
    Stop as StopIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface TopicData {
    id: string;
    topicName: string;
    category: string;
    difficultyLevel: string;
    description: string | null;
    estimatedDuration: number;
    prerequisites: string[];
    learningObjectives: string[];
    codeExample: string | null;
}

interface TeachingContent {
    explanation: string;
    keyPoints: string[];
    examples: string[];
    commonMistakes: string[];
}

const TopicLearning: React.FC = () => {
    const { topicId } = useParams<{ topicId: string }>();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);

    const [topic, setTopic] = useState<TopicData | null>(null);
    const [teaching, setTeaching] = useState<TeachingContent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState(0);
    const [studyTime, setStudyTime] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isSavingProgress, setIsSavingProgress] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        if (topicId) {
            fetchTopicData();
            startTimer();
        }
        return () => stopTimer();
    }, [topicId]);

    let timerInterval: NodeJS.Timeout;

    const startTimer = () => {
        timerInterval = setInterval(() => {
            setStudyTime(prev => prev + 1);
        }, 1000);
    };

    const stopTimer = () => {
        if (timerInterval) {
            clearInterval(timerInterval);
        }
    };

    const fetchTopicData = async () => {
        try {
            setLoading(true);
            
            // Fetch topic details
            const topicResponse = await api.get(`/courses/${topicId}`);
            const topicData = topicResponse.data?.data || topicResponse.data;
            setTopic(topicData);

            // Try to fetch AI teaching content, but provide fallback if it fails
            try {
                const teachingResponse = await api.post('/ai/teach', {
                    topicName: topicData.topicName,
                    language: user?.preferredLanguage || 'english',
                    difficulty: topicData.difficultyLevel,
                });
                const teachingData = teachingResponse.data?.data || teachingResponse.data;
                setTeaching(teachingData);
            } catch (aiError) {
                console.warn('AI teaching API not available, using fallback content');
                // Provide fallback content when AI is not configured
                setTeaching({
                    explanation: `Learn about ${topicData.topicName}\n\n${topicData.description || 'This is an important Data Structures and Algorithms topic.'}\n\nKey Concepts:\n- Understanding the fundamentals\n- Implementation details\n- Time and space complexity\n- Common use cases and applications\n\nThis topic is essential for mastering DSA concepts and will help you build a strong foundation in computer science.`,
                    keyPoints: topicData.learningObjectives || [
                        'Understand the core concept',
                        'Learn implementation techniques',
                        'Analyze complexity',
                        'Practice with examples',
                    ],
                    examples: [
                        'Study the provided code examples',
                        'Try implementing the algorithm yourself',
                        'Test with different inputs',
                    ],
                    commonMistakes: [
                        'Not considering edge cases',
                        'Inefficient implementation',
                        'Incorrect complexity analysis',
                    ],
                });
            }

            setError(null);
        } catch (err: any) {
            console.error('Error fetching topic:', err);
            setError('Failed to load topic content. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleMarkComplete = async () => {
        if (!topic || !user) return;

        try {
            setIsSavingProgress(true);
            
            // Save progress to backend
            await api.post('/progress/update', {
                userId: user.userId,
                topicId: topic.id,
                status: 'completed',
                timeSpent: studyTime,
                masteryScore: 100, // Can be calculated based on quiz performance
            });

            setIsCompleted(true);
            alert('🎉 Congratulations! Topic completed successfully!');
            
            // Navigate back to courses or dashboard
            setTimeout(() => {
                navigate('/courses');
            }, 2000);
        } catch (err: any) {
            console.error('Error saving progress:', err);
            alert('Failed to save progress. Please try again.');
        } finally {
            setIsSavingProgress(false);
        }
    };

    const handleTakeQuiz = () => {
        if (topic) {
            navigate(`/quiz/${topic.id}`);
        }
    };

    const handleVisualize = () => {
        if (topic) {
            navigate(`/visualization?topic=${topic.topicName}`);
        }
    };

    const handlePlayVoice = async () => {
        if (!topic || !teaching) return;

        try {
            // Use browser's built-in Web Speech API (FREE - No API key needed!)
            if ('speechSynthesis' in window) {
                // Cancel any ongoing speech
                window.speechSynthesis.cancel();

                const utterance = new SpeechSynthesisUtterance(teaching.explanation);
                
                // Configure voice settings
                utterance.rate = 0.9; // Slightly slower for better comprehension
                utterance.pitch = 1.0;
                utterance.volume = 1.0;
                
                // Set language based on user preference
                const languageMap: { [key: string]: string } = {
                    'english': 'en-US',
                    'hindi': 'hi-IN',
                    'hinglish': 'en-IN',
                };
                utterance.lang = languageMap[user?.preferredLanguage || 'english'] || 'en-US';

                // Get available voices and select the best one
                const voices = window.speechSynthesis.getVoices();
                const preferredVoice = voices.find(voice => 
                    voice.lang.startsWith(utterance.lang.split('-')[0])
                );
                if (preferredVoice) {
                    utterance.voice = preferredVoice;
                }

                // Set speaking state immediately
                console.log('🔊 Setting isSpeaking to true');
                setIsSpeaking(true);

                // Track speaking state
                utterance.onstart = () => {
                    console.log('Speech started');
                    setIsSpeaking(true);
                };
                utterance.onend = () => {
                    console.log('Speech ended');
                    setIsSpeaking(false);
                };
                utterance.onerror = () => {
                    console.log('Speech error');
                    setIsSpeaking(false);
                };

                // Play the speech
                window.speechSynthesis.speak(utterance);
                
                console.log('🔊 Playing voice using Web Speech API');
            } else {
                alert('Voice feature is not supported in your browser. Please use Chrome, Edge, or Safari.');
            }
        } catch (err: any) {
            console.error('Error playing voice:', err);
            alert('Error playing voice: ' + err.message);
            setIsSpeaking(false);
        }
    };

    const handleStopVoice = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            console.log('🛑 Stopped voice playback');
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                    <CircularProgress size={60} />
                </Box>
            </>
        );
    }

    if (error || !topic) {
        return (
            <>
                <Navbar />
                <Container sx={{ mt: 4 }}>
                    <Alert severity="error">{error || 'Topic not found'}</Alert>
                    <Button onClick={() => navigate('/courses')} sx={{ mt: 2 }}>
                        Back to Courses
                    </Button>
                </Container>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                <Container maxWidth="lg">
                    {/* Header */}
                    <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={() => navigate('/courses')}>
                            <ArrowBackIcon />
                        </IconButton>
                        <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h4" fontWeight="700" gutterBottom>
                                {topic.topicName}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip label={topic.category} size="small" />
                                <Chip label={topic.difficultyLevel} size="small" color="primary" />
                                <Chip
                                    icon={<TimerIcon />}
                                    label={`${topic.estimatedDuration} min`}
                                    size="small"
                                    variant="outlined"
                                />
                                <Chip
                                    icon={<TimerIcon />}
                                    label={`Study Time: ${formatTime(studyTime)}`}
                                    size="small"
                                    color="success"
                                />
                            </Box>
                        </Box>
                    </Box>

                    {/* Main Content */}
                    <Paper sx={{ mb: 3 }}>
                        <Tabs
                            value={activeTab}
                            onChange={(e, newValue) => setActiveTab(newValue)}
                            sx={{ borderBottom: 1, borderColor: 'divider' }}
                        >
                            <Tab label="Explanation" />
                            <Tab label="Code Examples" />
                            <Tab label="Key Points" />
                        </Tabs>

                        <Box sx={{ p: 3 }}>
                            {/* Tab 0: Explanation */}
                            {activeTab === 0 && (
                                <Box>
                                    {teaching ? (
                                        <>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                                                <Typography variant="h5" fontWeight="600">
                                                    Understanding {topic.topicName}
                                                </Typography>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    {!isSpeaking ? (
                                                        <Button
                                                            variant="outlined"
                                                            startIcon={<VolumeUpIcon />}
                                                            onClick={handlePlayVoice}
                                                        >
                                                            Listen
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            variant="contained"
                                                            color="error"
                                                            startIcon={<StopIcon />}
                                                            onClick={handleStopVoice}
                                                        >
                                                            Stop
                                                        </Button>
                                                    )}
                                                </Box>
                                            </Box>
                                            
                                            <Typography
                                                variant="body1"
                                                sx={{ lineHeight: 1.8, whiteSpace: 'pre-wrap' }}
                                            >
                                                {teaching.explanation}
                                            </Typography>

                                            {teaching.examples && teaching.examples.length > 0 && (
                                                <>
                                                    <Divider sx={{ my: 3 }} />
                                                    <Typography variant="h6" fontWeight="600" gutterBottom>
                                                        Examples
                                                    </Typography>
                                                    {teaching.examples.map((example, index) => (
                                                        <Card key={index} sx={{ mb: 2, bgcolor: '#f8f9fa' }}>
                                                            <CardContent>
                                                                <Typography variant="body2">{example}</Typography>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <Alert severity="info">
                                            AI explanation is being generated. Please wait...
                                        </Alert>
                                    )}
                                </Box>
                            )}

                            {/* Tab 1: Code Examples */}
                            {activeTab === 1 && (
                                <Box>
                                    <Typography variant="h5" fontWeight="600" gutterBottom>
                                        Code Implementation
                                    </Typography>
                                    {topic.codeExample ? (
                                        <Paper
                                            sx={{
                                                bgcolor: '#1e1e1e',
                                                color: '#d4d4d4',
                                                p: 2,
                                                borderRadius: 2,
                                                fontFamily: 'monospace',
                                                overflow: 'auto',
                                            }}
                                        >
                                            <pre style={{ margin: 0 }}>
                                                <code>{topic.codeExample}</code>
                                            </pre>
                                        </Paper>
                                    ) : (
                                        <Alert severity="info">
                                            Code examples will be added soon.
                                        </Alert>
                                    )}
                                </Box>
                            )}

                            {/* Tab 2: Key Points */}
                            {activeTab === 2 && (
                                <Box>
                                    <Typography variant="h5" fontWeight="600" gutterBottom>
                                        Key Takeaways
                                    </Typography>
                                    
                                    {teaching?.keyPoints && teaching.keyPoints.length > 0 ? (
                                        <Box sx={{ mb: 3 }}>
                                            {teaching.keyPoints.map((point, index) => (
                                                <Card key={index} sx={{ mb: 2 }}>
                                                    <CardContent>
                                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                                            <CheckCircleIcon color="success" />
                                                            <Typography variant="body1">{point}</Typography>
                                                        </Box>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </Box>
                                    ) : null}

                                    {topic.learningObjectives && topic.learningObjectives.length > 0 && (
                                        <>
                                            <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mt: 3 }}>
                                                Learning Objectives
                                            </Typography>
                                            {topic.learningObjectives.map((objective, index) => (
                                                <Card key={index} sx={{ mb: 2, bgcolor: '#f0f7ff' }}>
                                                    <CardContent>
                                                        <Typography variant="body1">• {objective}</Typography>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </>
                                    )}

                                    {teaching?.commonMistakes && teaching.commonMistakes.length > 0 && (
                                        <>
                                            <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mt: 3 }}>
                                                Common Mistakes to Avoid
                                            </Typography>
                                            {teaching.commonMistakes.map((mistake, index) => (
                                                <Card key={index} sx={{ mb: 2, bgcolor: '#fff3e0' }}>
                                                    <CardContent>
                                                        <Typography variant="body1">⚠️ {mistake}</Typography>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </>
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    {/* Action Buttons */}
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="600" gutterBottom>
                            Next Steps
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <Button
                                variant="outlined"
                                startIcon={<PlayArrowIcon />}
                                onClick={handleVisualize}
                            >
                                Visualize Algorithm
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<QuizIcon />}
                                onClick={handleTakeQuiz}
                            >
                                Take Quiz
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<CodeIcon />}
                                onClick={() => navigate(`/exam/${topic.id}`)}
                            >
                                Coding Challenge
                            </Button>
                            <Box sx={{ flexGrow: 1 }} />
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={isCompleted ? <CheckCircleIcon /> : null}
                                onClick={handleMarkComplete}
                                disabled={isSavingProgress || isCompleted}
                            >
                                {isSavingProgress
                                    ? 'Saving...'
                                    : isCompleted
                                    ? 'Completed'
                                    : 'Mark as Complete'}
                            </Button>
                        </Box>
                    </Paper>
                </Container>
            </Box>
        </>
    );
};

export default TopicLearning;
