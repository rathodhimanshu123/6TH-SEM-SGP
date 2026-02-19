import React, { useEffect, useState } from 'react';
import {
    Box, Container, Typography, Card, CardContent, Grid, Chip,
    Avatar, CircularProgress, Alert, Divider, LinearProgress,
} from '@mui/material';
import {
    Phone, PhoneCallback, PhoneMissed, AccessTime, Star, CalendarToday,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface CallRecord {
    call_id: string;
    call_status: string;
    call_duration: number | null;
    answered: boolean;
    started_at: string | null;
    ended_at: string | null;
    created_at: string;
    topic_covered: string | null;
    engagement_score: number | null;
    language: string | null;
}

interface CallStats {
    total_calls_received: number;
    total_calls_answered: number;
    total_learning_time: number;
    current_streak: number;
    average_engagement_score: number;
}

const CallHistory: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [calls, setCalls] = useState<CallRecord[]>([]);
    const [stats, setStats] = useState<CallStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user?.userId) return;
        const fetchData = async () => {
            try {
                setLoading(true);
                const [historyRes, statsRes] = await Promise.all([
                    api.get(`/call/history?userId=${user.userId}`),
                    api.get(`/call/stats?userId=${user.userId}`),
                ]);
                setCalls(historyRes.data?.data?.calls || []);
                setStats(statsRes.data?.data?.stats || null);
            } catch (err: any) {
                setError('Failed to load call history. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user?.userId]);

    const formatDuration = (seconds: number | null) => {
        if (!seconds) return 'N/A';
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}m ${s}s`;
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const getStatusColor = (answered: boolean, status: string) => {
        if (answered) return 'success';
        if (status === 'failed' || status === 'no-answer') return 'error';
        return 'warning';
    };

    const getStatusIcon = (answered: boolean) =>
        answered ? <PhoneCallback /> : <PhoneMissed />;

    const answerRate = stats && stats.total_calls_received > 0
        ? Math.round((stats.total_calls_answered / stats.total_calls_received) * 100)
        : 0;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight="700" color="text.primary" gutterBottom>
                        📞 Call History
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Review your past learning calls and performance
                    </Typography>
                </Box>

                {/* Stats Row */}
                {stats && (
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        {[
                            { label: 'Total Calls', value: stats.total_calls_received, icon: <Phone />, color: '#dbeafe', iconColor: '#2563eb' },
                            { label: 'Answered', value: stats.total_calls_answered, icon: <PhoneCallback />, color: '#d1fae5', iconColor: '#10b981' },
                            { label: 'Answer Rate', value: `${answerRate}%`, icon: <Star />, color: '#fef3c7', iconColor: '#f59e0b' },
                            { label: 'Learning Time', value: `${stats.total_learning_time} min`, icon: <AccessTime />, color: '#ede9fe', iconColor: '#7c3aed' },
                        ].map((stat, i) => (
                            <Grid item xs={12} sm={6} md={3} key={i}>
                                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                            <Avatar sx={{ bgcolor: stat.color, color: stat.iconColor, mr: 2 }}>
                                                {stat.icon}
                                            </Avatar>
                                            <Typography variant="body2" color="text.secondary" fontWeight="500">
                                                {stat.label}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" fontWeight="700" color="text.primary">
                                            {stat.value}
                                        </Typography>
                                        {stat.label === 'Answer Rate' && (
                                            <LinearProgress
                                                variant="determinate"
                                                value={answerRate}
                                                sx={{
                                                    mt: 1, height: 6, borderRadius: 3, bgcolor: '#e2e8f0',
                                                    '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: '#f59e0b' }
                                                }}
                                            />
                                        )}
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Call List */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                    <CardContent>
                        <Typography variant="h6" fontWeight="600" sx={{ mb: 3 }}>
                            Recent Calls
                        </Typography>

                        {loading && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                                <CircularProgress />
                            </Box>
                        )}

                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                        {!loading && !error && calls.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 8 }}>
                                <Phone sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
                                <Typography variant="h6" color="text.secondary">No calls yet</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Your call history will appear here once you start receiving learning calls.
                                </Typography>
                            </Box>
                        )}

                        {!loading && calls.map((call, index) => (
                            <Box key={call.call_id}>
                                <Box sx={{ display: 'flex', alignItems: 'center', py: 2, gap: 2 }}>
                                    <Avatar
                                        sx={{
                                            bgcolor: call.answered ? '#d1fae5' : '#fee2e2',
                                            color: call.answered ? '#10b981' : '#ef4444',
                                            width: 44, height: 44,
                                        }}
                                    >
                                        {getStatusIcon(call.answered)}
                                    </Avatar>
                                    <Box sx={{ flex: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            <Typography variant="subtitle2" fontWeight="600">
                                                {call.topic_covered || 'General DSA Session'}
                                            </Typography>
                                            <Chip
                                                label={call.answered ? 'Answered' : 'Missed'}
                                                color={getStatusColor(call.answered, call.call_status)}
                                                size="small"
                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                            />
                                            {call.language && (
                                                <Chip label={call.language} size="small" variant="outlined"
                                                    sx={{ height: 20, fontSize: '0.7rem' }} />
                                            )}
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <CalendarToday sx={{ fontSize: 12 }} />
                                                {formatDate(call.created_at)}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <AccessTime sx={{ fontSize: 12 }} />
                                                {formatDuration(call.call_duration)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    {call.engagement_score !== null && (
                                        <Box sx={{ textAlign: 'right' }}>
                                            <Typography variant="caption" color="text.secondary">Engagement</Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <Star sx={{ fontSize: 16, color: '#f59e0b' }} />
                                                <Typography variant="subtitle2" fontWeight="700">
                                                    {call.engagement_score?.toFixed(1)}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                                {index < calls.length - 1 && <Divider />}
                            </Box>
                        ))}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default CallHistory;
