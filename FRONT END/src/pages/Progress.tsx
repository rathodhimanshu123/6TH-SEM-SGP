import React, { useEffect, useState } from 'react';
import {
    Box, Container, Typography, Card, CardContent, Grid, Chip,
    Avatar, CircularProgress, Alert, LinearProgress, Divider,
} from '@mui/material';
import {
    CheckCircle, RadioButtonUnchecked, TrendingUp, EmojiEvents,
    AccessTime, LocalFireDepartment, School,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface TopicProgress {
    progress_id: string;
    status: string;
    completion_percentage: number;
    mastery_score: number;
    total_time_spent: number;
    attempts_count: number;
    last_studied_at: string | null;
    topic_id: string;
    topic_name: string;
    category: string;
    difficulty_level: string;
    estimated_duration: number;
}

interface ProgressStats {
    totalTopics: number;
    completedTopics: number;
    inProgressTopics: number;
    completionPercentage: number;
    totalLearningTime: number;
    currentStreak: number;
    longestStreak: number;
    averageEngagementScore: number;
    totalCallsAnswered: number;
}

const difficultyColor: Record<string, string> = {
    beginner: '#10b981',
    intermediate: '#f59e0b',
    advanced: '#ef4444',
};

const statusIcon = (status: string) => {
    if (status === 'completed' || status === 'mastered') return <CheckCircle sx={{ color: '#10b981' }} />;
    if (status === 'in_progress') return <TrendingUp sx={{ color: '#f59e0b' }} />;
    return <RadioButtonUnchecked sx={{ color: '#cbd5e1' }} />;
};

const Progress: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [progress, setProgress] = useState<TopicProgress[]>([]);
    const [stats, setStats] = useState<ProgressStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    useEffect(() => {
        if (!user?.userId) return;
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/users/progress?userId=${user.userId}`);
                setProgress(res.data?.data?.progress || []);
                setStats(res.data?.data?.stats || null);
            } catch {
                setError('Failed to load progress data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user?.userId]);

    const categories = ['All', ...Array.from(new Set(progress.map(p => p.category)))];
    const filtered = selectedCategory === 'All' ? progress : progress.filter(p => p.category === selectedCategory);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight="700" color="text.primary" gutterBottom>
                        📊 My Progress
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Track your DSA learning journey
                    </Typography>
                </Box>

                {/* Stats Cards */}
                {stats && (
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        {[
                            { label: 'Topics Completed', value: `${stats.completedTopics}/${stats.totalTopics}`, icon: <School />, color: '#dbeafe', iconColor: '#2563eb' },
                            { label: 'Current Streak', value: `${stats.currentStreak} days`, icon: <LocalFireDepartment />, color: '#fee2e2', iconColor: '#ef4444' },
                            { label: 'Learning Time', value: `${stats.totalLearningTime} min`, icon: <AccessTime />, color: '#d1fae5', iconColor: '#10b981' },
                            { label: 'Longest Streak', value: `${stats.longestStreak} days`, icon: <EmojiEvents />, color: '#fef3c7', iconColor: '#f59e0b' },
                        ].map((s, i) => (
                            <Grid item xs={12} sm={6} md={3} key={i}>
                                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                            <Avatar sx={{ bgcolor: s.color, color: s.iconColor, mr: 2 }}>{s.icon}</Avatar>
                                            <Typography variant="body2" color="text.secondary" fontWeight="500">{s.label}</Typography>
                                        </Box>
                                        <Typography variant="h4" fontWeight="700">{s.value}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Overall Progress Bar */}
                {stats && (
                    <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 4 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="h6" fontWeight="600">Overall Completion</Typography>
                                <Chip label={`${stats.completionPercentage}%`} color="primary" />
                            </Box>
                            <LinearProgress
                                variant="determinate"
                                value={stats.completionPercentage}
                                sx={{
                                    height: 14, borderRadius: 7, bgcolor: '#e2e8f0',
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 7,
                                        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                                    },
                                }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                    {stats.completedTopics} completed · {stats.inProgressTopics} in progress
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {stats.totalTopics} total topics
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                )}

                {/* Category Filter */}
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
                    {categories.map(cat => (
                        <Chip
                            key={cat}
                            label={cat}
                            onClick={() => setSelectedCategory(cat)}
                            color={selectedCategory === cat ? 'primary' : 'default'}
                            variant={selectedCategory === cat ? 'filled' : 'outlined'}
                            sx={{ borderRadius: 2 }}
                        />
                    ))}
                </Box>

                {/* Topic Progress List */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                    <CardContent>
                        <Typography variant="h6" fontWeight="600" sx={{ mb: 3 }}>
                            Topics {selectedCategory !== 'All' ? `— ${selectedCategory}` : ''}
                        </Typography>

                        {loading && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                                <CircularProgress />
                            </Box>
                        )}
                        {error && <Alert severity="error">{error}</Alert>}

                        {!loading && !error && filtered.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 6 }}>
                                <School sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
                                <Typography variant="h6" color="text.secondary">No progress yet</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Start receiving calls to track your topic progress here.
                                </Typography>
                            </Box>
                        )}

                        {!loading && filtered.map((topic, index) => (
                            <Box key={topic.progress_id || topic.topic_id}>
                                <Box sx={{ py: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                                        <Box sx={{ mt: 0.5 }}>{statusIcon(topic.status)}</Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                                                <Typography variant="subtitle2" fontWeight="600">
                                                    {topic.topic_name}
                                                </Typography>
                                                <Chip
                                                    label={topic.difficulty_level}
                                                    size="small"
                                                    sx={{
                                                        height: 20, fontSize: '0.7rem',
                                                        bgcolor: `${difficultyColor[topic.difficulty_level]}20`,
                                                        color: difficultyColor[topic.difficulty_level],
                                                        fontWeight: 600,
                                                    }}
                                                />
                                                <Chip label={topic.category} size="small" variant="outlined"
                                                    sx={{ height: 20, fontSize: '0.7rem' }} />
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={topic.completion_percentage || 0}
                                                sx={{
                                                    height: 6, borderRadius: 3, bgcolor: '#e2e8f0', mb: 0.5,
                                                    '& .MuiLinearProgress-bar': {
                                                        borderRadius: 3,
                                                        bgcolor: difficultyColor[topic.difficulty_level],
                                                    },
                                                }}
                                            />
                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                <Typography variant="caption" color="text.secondary">
                                                    {topic.completion_percentage || 0}% complete
                                                </Typography>
                                                {topic.mastery_score > 0 && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        Mastery: {topic.mastery_score}%
                                                    </Typography>
                                                )}
                                                {topic.total_time_spent > 0 && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {topic.total_time_spent} min spent
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                        <Chip
                                            label={topic.status.replace('_', ' ')}
                                            size="small"
                                            color={topic.status === 'completed' || topic.status === 'mastered' ? 'success' :
                                                topic.status === 'in_progress' ? 'warning' : 'default'}
                                            sx={{ textTransform: 'capitalize' }}
                                        />
                                    </Box>
                                </Box>
                                {index < filtered.length - 1 && <Divider />}
                            </Box>
                        ))}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default Progress;
