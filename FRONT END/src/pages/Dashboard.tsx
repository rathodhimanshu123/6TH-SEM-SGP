import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    LinearProgress,
    Chip,
    Paper,
    CircularProgress,
    Alert,
    Avatar,
} from '@mui/material';
import {
    Phone,
    TrendingUp,
    CheckCircle,
    Schedule,
    EmojiEvents,
    PlayArrow,
    LocalFireDepartment,
    School,
    Code,
    Visibility as VisibilityIcon,
    VolumeUp,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface DashboardData {
    progress: {
        topicsCompleted: number;
        totalTopics: number;
        completionPercentage: number;
        learningTimeMinutes: number;
        currentStreak: number;
    };
    performance: {
        averageQuizScore: number;
        totalQuizzesTaken: number;
        averageExamScore: number;
        totalExamsTaken: number;
        weakTopics: string[];
        strongTopics: string[];
    };
    schedule: {
        nextTopic: string | null;
        nextScheduledDate: string | null;
    };
    recentActivity: Array<{
        topicName: string;
        status: string;
        masteryScore: number;
        lastStudiedAt: string;
    }>;
    callHistory: Array<{
        date: string;
        reason: string;
        duration: string;
    }>;
}

const Dashboard: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const navigate = useNavigate();

    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDashboardData();
    }, [user?.userId]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/progress/' + user?.userId + '/dashboard');
            // Backend returns { success: true, data: { progress, performance, ... } }
            const dashboardData = response.data?.data || response.data;
            setData(dashboardData);
            setError(null);
        } catch (err: any) {
            console.error('Dashboard fetch error:', err);
            setData({
                progress: {
                    topicsCompleted: 0,
                    totalTopics: 30,
                    completionPercentage: 0,
                    learningTimeMinutes: 0,
                    currentStreak: 0,
                },
                performance: {
                    averageQuizScore: 0,
                    totalQuizzesTaken: 0,
                    averageExamScore: 0,
                    totalExamsTaken: 0,
                    weakTopics: [],
                    strongTopics: [],
                },
                schedule: {
                    nextTopic: 'Arrays - Introduction',
                    nextScheduledDate: new Date().toISOString(),
                },
                recentActivity: [],
                callHistory: [],
            });
        } finally {
            setLoading(false);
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

    if (!data) {
        return (
            <>
                <Navbar />
                <Container sx={{ mt: 4 }}>
                    <Alert severity='error'>Failed to load dashboard data</Alert>
                </Container>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                <Container maxWidth='lg'>
                    <Typography variant='h4' fontWeight='700' gutterBottom>
                        Welcome back, {user?.fullName || 'Student'}! 
                    </Typography>
                    <Typography variant='body1' color='text.secondary' sx={{ mb: 4 }}>
                        Here's your learning progress overview
                    </Typography>

                    {data?.schedule?.nextTopic && (
                        <Paper
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                p: 3,
                                mb: 4,
                                borderRadius: 3,
                            }}
                        >
                            <Grid container alignItems='center' spacing={2}>
                                <Grid item>
                                    <School sx={{ fontSize: 48 }} />
                                </Grid>
                                <Grid item xs>
                                    <Typography variant='h6' fontWeight='600'>
                                        Continue Learning
                                    </Typography>
                                    <Typography variant='body2' sx={{ opacity: 0.9, mb: 1 }}>
                                        Next Topic: {data.schedule.nextTopic}
                                    </Typography>
                                </Grid>
                                <Grid item>
                                    <Button
                                        variant='contained'
                                        size='large'
                                        endIcon={<PlayArrow />}
                                        onClick={() => navigate('/courses')}
                                        sx={{
                                            bgcolor: 'white',
                                            color: '#667eea',
                                            fontWeight: 600,
                                            '&:hover': { bgcolor: '#f0f0f0' },
                                        }}
                                    >
                                        Start Learning
                                    </Button>
                                </Grid>
                            </Grid>
                        </Paper>
                    )}

                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar sx={{ bgcolor: '#dbeafe', color: '#2563eb', mr: 2 }}>
                                            <CheckCircle />
                                        </Avatar>
                                        <Typography variant='body2' color='text.secondary' fontWeight='500'>
                                            Completion
                                        </Typography>
                                    </Box>
                                    <Typography variant='h4' fontWeight='700' color='primary'>
                                        {data?.progress?.completionPercentage || 0}%
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        {data?.progress?.topicsCompleted || 0} / {data?.progress?.totalTopics || 30} topics
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar sx={{ bgcolor: '#fee2e2', color: '#ef4444', mr: 2 }}>
                                            <LocalFireDepartment />
                                        </Avatar>
                                        <Typography variant='body2' color='text.secondary' fontWeight='500'>
                                            Streak
                                        </Typography>
                                    </Box>
                                    <Typography variant='h4' fontWeight='700' sx={{ color: '#ef4444' }}>
                                        {data?.progress?.currentStreak || 0}
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        days in a row
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar sx={{ bgcolor: '#fef3c7', color: '#f59e0b', mr: 2 }}>
                                            <Schedule />
                                        </Avatar>
                                        <Typography variant='body2' color='text.secondary' fontWeight='500'>
                                            Learning Time
                                        </Typography>
                                    </Box>
                                    <Typography variant='h4' fontWeight='700' sx={{ color: '#f59e0b' }}>
                                        {Math.floor((data?.progress?.learningTimeMinutes || 0) / 60)}h
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        {(data?.progress?.learningTimeMinutes || 0) % 60}m total
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar sx={{ bgcolor: '#d1fae5', color: '#10b981', mr: 2 }}>
                                            <EmojiEvents />
                                        </Avatar>
                                        <Typography variant='body2' color='text.secondary' fontWeight='500'>
                                            Topics Done
                                        </Typography>
                                    </Box>
                                    <Typography variant='h4' fontWeight='700' sx={{ color: '#10b981' }}>
                                        {data?.progress?.topicsCompleted || 0}
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        of {data?.progress?.totalTopics || 30}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <Card>
                                <CardContent>
                                    <Typography variant='h6' fontWeight='600' gutterBottom>
                                        Performance Overview
                                    </Typography>

                                    <Box sx={{ mb: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant='body2' color='text.secondary'>
                                                Average Quiz Score
                                            </Typography>
                                            <Typography variant='body2' fontWeight='600'>
                                                {data?.performance?.averageQuizScore || 0}%
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant='determinate'
                                            value={data?.performance?.averageQuizScore || 0}
                                            sx={{ height: 8, borderRadius: 4 }}
                                        />
                                        <Typography variant='caption' color='text.secondary'>
                                            {data?.performance?.totalQuizzesTaken || 0} quizzes taken
                                        </Typography>
                                    </Box>

                                    <Box sx={{ mb: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant='body2' color='text.secondary'>
                                                Average Exam Score
                                            </Typography>
                                            <Typography variant='body2' fontWeight='600'>
                                                {data?.performance?.averageExamScore || 0}%
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant='determinate'
                                            value={data?.performance?.averageExamScore || 0}
                                            sx={{ height: 8, borderRadius: 4 }}
                                        />
                                        <Typography variant='caption' color='text.secondary'>
                                            {data?.performance?.totalExamsTaken || 0} exams completed
                                        </Typography>
                                    </Box>

                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant='body2' fontWeight='600' gutterBottom>
                                            Strong Topics 
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {data?.performance?.strongTopics && data.performance.strongTopics.length > 0 ? (
                                                data.performance.strongTopics.map((topic, index) => (
                                                    <Chip
                                                        key={index}
                                                        label={topic}
                                                        color='success'
                                                        size='small'
                                                        sx={{ borderRadius: 2 }}
                                                    />
                                                ))
                                            ) : (
                                                <Typography variant='body2' color='text.secondary'>
                                                    Complete more topics to see your strengths
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>

                                    <Box>
                                        <Typography variant='body2' fontWeight='600' gutterBottom>
                                            Needs Practice 
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {data?.performance?.weakTopics && data.performance.weakTopics.length > 0 ? (
                                                data.performance.weakTopics.map((topic, index) => (
                                                    <Chip
                                                        key={index}
                                                        label={topic}
                                                        color='warning'
                                                        size='small'
                                                        sx={{ borderRadius: 2 }}
                                                    />
                                                ))
                                            ) : (
                                                <Typography variant='body2' color='text.secondary'>
                                                    No weak areas identified yet
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <Card sx={{ mb: 3 }}>
                                <CardContent>
                                    <Typography variant='h6' fontWeight='600' gutterBottom>
                                        Quick Actions
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant='outlined'
                                                startIcon={<School />}
                                                onClick={() => navigate('/courses')}
                                                sx={{ py: 1.5, justifyContent: 'flex-start' }}
                                            >
                                                Browse Topics
                                            </Button>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant='outlined'
                                                startIcon={<VisibilityIcon />}
                                                onClick={() => navigate('/visualization')}
                                                sx={{ py: 1.5, justifyContent: 'flex-start' }}
                                            >
                                                Visualization
                                            </Button>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant='outlined'
                                                startIcon={<TrendingUp />}
                                                onClick={() => navigate('/quiz')}
                                                sx={{ py: 1.5, justifyContent: 'flex-start' }}
                                            >
                                                Take Quiz
                                            </Button>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant='outlined'
                                                startIcon={<Code />}
                                                onClick={() => navigate('/exam')}
                                                sx={{ py: 1.5, justifyContent: 'flex-start' }}
                                            >
                                                Coding Exam
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent>
                                    <Typography variant='h6' fontWeight='600' gutterBottom>
                                        AI Learning Features
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#ede9fe', color: '#7c3aed' }}>
                                                <VolumeUp />
                                            </Avatar>
                                            <Box>
                                                <Typography variant='body2' fontWeight='600'>
                                                    Voice Explanations
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    English & Hindi support
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#dbeafe', color: '#2563eb' }}>
                                                <VisibilityIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant='body2' fontWeight='600'>
                                                    Algorithm Visualization
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    With custom input
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#fef3c7', color: '#f59e0b' }}>
                                                <Phone />
                                            </Avatar>
                                            <Box>
                                                <Typography variant='body2' fontWeight='600'>
                                                    Automated Reminders
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    Never miss a session
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#d1fae5', color: '#10b981' }}>
                                                <TrendingUp />
                                            </Avatar>
                                            <Box>
                                                <Typography variant='body2' fontWeight='600'>
                                                    Progress Tracking
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    Real-time analytics
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        {data?.callHistory && data.callHistory.length > 0 && (
                            <Grid item xs={12}>
                                <Card>
                                    <CardContent>
                                        <Typography variant='h6' fontWeight='600' gutterBottom>
                                            Call History 
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            {data.callHistory.map((call, index) => (
                                                <Paper key={index} variant='outlined' sx={{ p: 2 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Box>
                                                            <Typography variant='body2' fontWeight='600'>
                                                                {call.reason}
                                                            </Typography>
                                                            <Typography variant='caption' color='text.secondary'>
                                                                {new Date(call.date).toLocaleString()}
                                                            </Typography>
                                                        </Box>
                                                        <Chip label={call.duration} size='small' />
                                                    </Box>
                                                </Paper>
                                            ))}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        )}
                    </Grid>
                </Container>
            </Box>
        </>
    );
};

export default Dashboard;
