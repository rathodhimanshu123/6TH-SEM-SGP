import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Paper,
    Button,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormControl,
    CircularProgress,
    Alert,
    LinearProgress,
    Chip,
    Card,
    CardContent,
} from '@mui/material';
import {
    Timer as TimerIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    ArrowForward as ArrowForwardIcon,
    ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface Question {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
}

interface QuizResult {
    score: number;
    totalQuestions: number;
    percentage: number;
    answers: {
        questionId: string;
        userAnswer: number;
        isCorrect: boolean;
    }[];
}

const Quiz: React.FC = () => {
    const { topicId } = useParams<{ topicId: string }>();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);

    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [quizStarted, setQuizStarted] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [result, setResult] = useState<QuizResult | null>(null);
    const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes in seconds
    const [topicName, setTopicName] = useState('');

    useEffect(() => {
        if (topicId) {
            fetchQuizData();
        }
    }, [topicId]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (quizStarted && !quizCompleted && timeRemaining > 0) {
            timer = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        handleSubmitQuiz();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [quizStarted, quizCompleted, timeRemaining]);

    const fetchQuizData = async () => {
        try {
            setLoading(true);
            
            // Fetch topic details
            const topicResponse = await api.get(`/courses/${topicId}`);
            const topic = topicResponse.data?.data || topicResponse.data;
            setTopicName(topic.topicName);

            // Generate quiz questions
            const quizResponse = await api.post('/ai/quiz', {
                topicName: topic.topicName,
                difficulty: topic.difficultyLevel,
                count: 10,
            });
            
            const quizData = quizResponse.data?.data || quizResponse.data;
            setQuestions(quizData);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching quiz:', err);
            setError('Failed to load quiz. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleStartQuiz = () => {
        setQuizStarted(true);
        setTimeRemaining(600); // Reset timer
    };

    const handleAnswerSelect = (answer: number) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [currentQuestionIndex]: answer,
        });
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleSubmitQuiz = async () => {
        if (!user || !topicId) return;

        // Calculate score
        let correctCount = 0;
        const answers = questions.map((question, index) => {
            const userAnswer = selectedAnswers[index] ?? -1;
            const isCorrect = userAnswer === question.correctAnswer;
            if (isCorrect) correctCount++;
            
            return {
                questionId: question.id || `q${index}`,
                userAnswer,
                isCorrect,
            };
        });

        const percentage = Math.round((correctCount / questions.length) * 100);

        const quizResult: QuizResult = {
            score: correctCount,
            totalQuestions: questions.length,
            percentage,
            answers,
        };

        setResult(quizResult);
        setQuizCompleted(true);

        // Save quiz attempt to backend
        try {
            await api.post('/quiz/submit', {
                userId: user.userId,
                topicId,
                score: correctCount,
                totalQuestions: questions.length,
                percentage,
                timeSpent: 600 - timeRemaining,
                answers,
            });
        } catch (err) {
            console.error('Error saving quiz attempt:', err);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getScoreColor = (percentage: number) => {
        if (percentage >= 80) return 'success';
        if (percentage >= 60) return 'warning';
        return 'error';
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

    if (error) {
        return (
            <>
                <Navbar />
                <Container sx={{ mt: 4 }}>
                    <Alert severity="error">{error}</Alert>
                    <Button onClick={() => navigate(`/learn/${topicId}`)} sx={{ mt: 2 }}>
                        Back to Topic
                    </Button>
                </Container>
            </>
        );
    }

    // Quiz Start Screen
    if (!quizStarted) {
        return (
            <>
                <Navbar />
                <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                    <Container maxWidth="md">
                        <Paper sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="h4" fontWeight="700" gutterBottom>
                                Quiz: {topicName}
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                                Test your understanding of this topic
                            </Typography>

                            <Box sx={{ mb: 4 }}>
                                <Card sx={{ mb: 2 }}>
                                    <CardContent>
                                        <Typography variant="h6">Questions: {questions.length}</Typography>
                                    </CardContent>
                                </Card>
                                <Card sx={{ mb: 2 }}>
                                    <CardContent>
                                        <Typography variant="h6">Time Limit: 10 minutes</Typography>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent>
                                        <Typography variant="h6">Passing Score: 60%</Typography>
                                    </CardContent>
                                </Card>
                            </Box>

                            <Button
                                variant="contained"
                                size="large"
                                onClick={handleStartQuiz}
                                disabled={questions.length === 0}
                            >
                                Start Quiz
                            </Button>
                        </Paper>
                    </Container>
                </Box>
            </>
        );
    }

    // Quiz Result Screen
    if (quizCompleted && result) {
        return (
            <>
                <Navbar />
                <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                    <Container maxWidth="md">
                        <Paper sx={{ p: 4 }}>
                            <Typography variant="h4" fontWeight="700" gutterBottom textAlign="center">
                                Quiz Completed! 🎉
                            </Typography>
                            
                            <Box sx={{ textAlign: 'center', my: 4 }}>
                                <Typography variant="h2" fontWeight="700" color={getScoreColor(result.percentage)}>
                                    {result.percentage}%
                                </Typography>
                                <Typography variant="h6" color="text.secondary">
                                    {result.score} out of {result.totalQuestions} correct
                                </Typography>
                            </Box>

                            <LinearProgress
                                variant="determinate"
                                value={result.percentage}
                                color={getScoreColor(result.percentage)}
                                sx={{ height: 10, borderRadius: 5, mb: 4 }}
                            />

                            {/* Review Answers */}
                            <Typography variant="h6" fontWeight="600" gutterBottom>
                                Review Your Answers
                            </Typography>
                            {questions.map((question, index) => {
                                const userAnswer = selectedAnswers[index];
                                const isCorrect = userAnswer === question.correctAnswer;
                                
                                return (
                                    <Card key={index} sx={{ mb: 2 }}>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                                                {isCorrect ? (
                                                    <CheckCircleIcon color="success" />
                                                ) : (
                                                    <CancelIcon color="error" />
                                                )}
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Typography variant="body1" fontWeight="600" gutterBottom>
                                                        Q{index + 1}. {question.question}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color={isCorrect ? 'success.main' : 'error.main'}
                                                    >
                                                        Your answer: {question.options[userAnswer]}
                                                    </Typography>
                                                    {!isCorrect && (
                                                        <Typography variant="body2" color="success.main">
                                                            Correct answer: {question.options[question.correctAnswer]}
                                                        </Typography>
                                                    )}
                                                    {question.explanation && (
                                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                            💡 {question.explanation}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                );
                            })}

                            <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
                                <Button
                                    variant="outlined"
                                    onClick={() => navigate(`/learn/${topicId}`)}
                                >
                                    Back to Topic
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/courses')}
                                >
                                    Browse More Topics
                                </Button>
                            </Box>
                        </Paper>
                    </Container>
                </Box>
            </>
        );
    }

    // Quiz Questions Screen
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
        <>
            <Navbar />
            <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                <Container maxWidth="md">
                    <Paper sx={{ p: 4 }}>
                        {/* Timer & Progress */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                            <Chip
                                icon={<TimerIcon />}
                                label={formatTime(timeRemaining)}
                                color={timeRemaining < 60 ? 'error' : 'primary'}
                            />
                            <Typography variant="body1" fontWeight="600">
                                Question {currentQuestionIndex + 1} of {questions.length}
                            </Typography>
                        </Box>

                        <LinearProgress variant="determinate" value={progress} sx={{ mb: 4 }} />

                        {/* Question */}
                        <Typography variant="h5" fontWeight="600" gutterBottom>
                            {currentQuestion.question}
                        </Typography>

                        {/* Options */}
                        <FormControl component="fieldset" fullWidth sx={{ mt: 3 }}>
                            <RadioGroup
                                value={selectedAnswers[currentQuestionIndex] ?? ''}
                                onChange={(e) => handleAnswerSelect(Number(e.target.value))}
                            >
                                {currentQuestion.options.map((option, index) => (
                                    <Paper
                                        key={index}
                                        sx={{
                                            p: 2,
                                            mb: 2,
                                            cursor: 'pointer',
                                            border: 2,
                                            borderColor:
                                                selectedAnswers[currentQuestionIndex] === index
                                                    ? 'primary.main'
                                                    : 'transparent',
                                            '&:hover': {
                                                bgcolor: 'action.hover',
                                            },
                                        }}
                                        onClick={() => handleAnswerSelect(index)}
                                    >
                                        <FormControlLabel
                                            value={index}
                                            control={<Radio />}
                                            label={option}
                                            sx={{ width: '100%', m: 0 }}
                                        />
                                    </Paper>
                                ))}
                            </RadioGroup>
                        </FormControl>

                        {/* Navigation */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                            <Button
                                variant="outlined"
                                startIcon={<ArrowBackIcon />}
                                onClick={handlePreviousQuestion}
                                disabled={currentQuestionIndex === 0}
                            >
                                Previous
                            </Button>

                            {currentQuestionIndex === questions.length - 1 ? (
                                <Button
                                    variant="contained"
                                    color="success"
                                    onClick={handleSubmitQuiz}
                                    disabled={Object.keys(selectedAnswers).length < questions.length}
                                >
                                    Submit Quiz
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    endIcon={<ArrowForwardIcon />}
                                    onClick={handleNextQuestion}
                                >
                                    Next
                                </Button>
                            )}
                        </Box>
                    </Paper>
                </Container>
            </Box>
        </>
    );
};

export default Quiz;
