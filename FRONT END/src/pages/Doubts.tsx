import React, { useEffect, useState } from 'react';
import {
    Box, Container, Typography, Card, CardContent, Grid, Chip,
    Avatar, CircularProgress, Alert, Divider, Button, TextField,
    FormControl, InputLabel, Select, MenuItem, Dialog, DialogTitle,
    DialogContent, DialogActions,
} from '@mui/material';
import {
    QuestionAnswer, CheckCircle, HourglassEmpty, Add, Send,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface Doubt {
    query_id: string;
    query_content: string;
    query_type: string;
    response_content: string | null;
    resolved: boolean;
    priority: string;
    created_at: string;
    resolved_at: string | null;
    topic_name: string | null;
}

const priorityColor: Record<string, 'default' | 'primary' | 'warning' | 'error'> = {
    low: 'default',
    normal: 'primary',
    high: 'warning',
    urgent: 'error',
};

const Doubts: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [doubts, setDoubts] = useState<Doubt[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const [newDoubt, setNewDoubt] = useState({
        queryContent: '',
        priority: 'normal',
    });

    const fetchDoubts = async () => {
        if (!user?.userId) return;
        try {
            setLoading(true);
            const params: Record<string, string> = { userId: user.userId };
            if (filter === 'pending') params.resolved = 'false';
            if (filter === 'resolved') params.resolved = 'true';
            const query = new URLSearchParams(params).toString();
            const res = await api.get(`/doubts?${query}`);
            setDoubts(res.data?.data?.doubts || []);
        } catch {
            setError('Failed to load doubts.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchDoubts(); }, [user?.userId, filter]);

    const handleSubmit = async () => {
        if (!newDoubt.queryContent.trim() || !user?.userId) return;
        try {
            setSubmitting(true);
            await api.post('/doubts', {
                userId: user.userId,
                queryContent: newDoubt.queryContent,
                priority: newDoubt.priority,
                queryType: 'text',
            });
            setSubmitSuccess(true);
            setNewDoubt({ queryContent: '', priority: 'normal' });
            setDialogOpen(false);
            fetchDoubts();
            setTimeout(() => setSubmitSuccess(false), 3000);
        } catch {
            setError('Failed to submit doubt. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    const pending = doubts.filter(d => !d.resolved).length;
    const resolved = doubts.filter(d => d.resolved).length;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                    <Box>
                        <Typography variant="h4" fontWeight="700" color="text.primary" gutterBottom>
                            ❓ My Doubts
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Ask questions and get answers from your AI mentor
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => setDialogOpen(true)}
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: 2, px: 3,
                        }}
                    >
                        Ask a Doubt
                    </Button>
                </Box>

                {submitSuccess && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                        Your doubt has been submitted! Our AI mentor will respond soon.
                    </Alert>
                )}

                {/* Stats */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    {[
                        { label: 'Total Doubts', value: doubts.length, icon: <QuestionAnswer />, color: '#dbeafe', iconColor: '#2563eb' },
                        { label: 'Pending', value: pending, icon: <HourglassEmpty />, color: '#fef3c7', iconColor: '#f59e0b' },
                        { label: 'Resolved', value: resolved, icon: <CheckCircle />, color: '#d1fae5', iconColor: '#10b981' },
                    ].map((s, i) => (
                        <Grid item xs={12} sm={4} key={i}>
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

                {/* Filter Chips */}
                <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                    {(['all', 'pending', 'resolved'] as const).map(f => (
                        <Chip
                            key={f}
                            label={f.charAt(0).toUpperCase() + f.slice(1)}
                            onClick={() => setFilter(f)}
                            color={filter === f ? 'primary' : 'default'}
                            variant={filter === f ? 'filled' : 'outlined'}
                            sx={{ borderRadius: 2 }}
                        />
                    ))}
                </Box>

                {/* Doubts List */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                    <CardContent>
                        {loading && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                                <CircularProgress />
                            </Box>
                        )}
                        {error && <Alert severity="error">{error}</Alert>}

                        {!loading && !error && doubts.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 8 }}>
                                <QuestionAnswer sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
                                <Typography variant="h6" color="text.secondary">No doubts yet</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Have a question? Ask your AI mentor!
                                </Typography>
                                <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}
                                    sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 2 }}>
                                    Ask First Doubt
                                </Button>
                            </Box>
                        )}

                        {!loading && doubts.map((doubt, index) => (
                            <Box key={doubt.query_id}>
                                <Box sx={{ py: 2.5 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: doubt.resolved ? '#d1fae5' : '#fef3c7',
                                                color: doubt.resolved ? '#10b981' : '#f59e0b',
                                                width: 40, height: 40, mt: 0.5,
                                            }}
                                        >
                                            {doubt.resolved ? <CheckCircle /> : <HourglassEmpty />}
                                        </Avatar>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                                                <Chip
                                                    label={doubt.resolved ? 'Resolved' : 'Pending'}
                                                    color={doubt.resolved ? 'success' : 'warning'}
                                                    size="small" sx={{ height: 22 }}
                                                />
                                                <Chip
                                                    label={doubt.priority}
                                                    color={priorityColor[doubt.priority]}
                                                    size="small" variant="outlined" sx={{ height: 22 }}
                                                />
                                                {doubt.topic_name && (
                                                    <Chip label={doubt.topic_name} size="small" variant="outlined" sx={{ height: 22 }} />
                                                )}
                                            </Box>
                                            <Typography variant="body1" fontWeight="500" sx={{ mb: 1 }}>
                                                {doubt.query_content}
                                            </Typography>
                                            {doubt.response_content && (
                                                <Box sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0', mb: 1 }}>
                                                    <Typography variant="caption" color="success.main" fontWeight="600">
                                                        AI Mentor Response:
                                                    </Typography>
                                                    <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                                                        {doubt.response_content}
                                                    </Typography>
                                                </Box>
                                            )}
                                            <Typography variant="caption" color="text.secondary">
                                                Asked on {formatDate(doubt.created_at)}
                                                {doubt.resolved_at && ` · Resolved on ${formatDate(doubt.resolved_at)}`}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                {index < doubts.length - 1 && <Divider />}
                            </Box>
                        ))}
                    </CardContent>
                </Card>

                {/* Submit Doubt Dialog */}
                <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle fontWeight="700">Ask a Doubt</DialogTitle>
                    <DialogContent>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Your Question"
                            placeholder="Describe your doubt clearly..."
                            value={newDoubt.queryContent}
                            onChange={e => setNewDoubt(prev => ({ ...prev, queryContent: e.target.value }))}
                            sx={{ mt: 1, mb: 2 }}
                        />
                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select
                                value={newDoubt.priority}
                                label="Priority"
                                onChange={e => setNewDoubt(prev => ({ ...prev, priority: e.target.value }))}
                            >
                                <MenuItem value="low">Low</MenuItem>
                                <MenuItem value="normal">Normal</MenuItem>
                                <MenuItem value="high">High</MenuItem>
                                <MenuItem value="urgent">Urgent</MenuItem>
                            </Select>
                        </FormControl>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3 }}>
                        <Button onClick={() => setDialogOpen(false)} disabled={submitting}>Cancel</Button>
                        <Button
                            variant="contained"
                            startIcon={submitting ? <CircularProgress size={16} /> : <Send />}
                            onClick={handleSubmit}
                            disabled={submitting || !newDoubt.queryContent.trim()}
                            sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 2 }}
                        >
                            {submitting ? 'Submitting...' : 'Submit Doubt'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </Box>
    );
};

export default Doubts;
