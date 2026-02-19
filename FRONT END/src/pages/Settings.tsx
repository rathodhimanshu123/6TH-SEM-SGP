import React, { useEffect, useState } from 'react';
import {
    Box, Container, Typography, Card, CardContent, Grid, Button,
    FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel,
    CircularProgress, Alert, Divider, Snackbar,
} from '@mui/material';
import {
    Settings as SettingsIcon, Notifications, Security, Person,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import Navbar from '../components/common/Navbar';
import api from '../services/api';
import { LANGUAGES, DIFFICULTY_LEVELS, CALL_FREQUENCIES, LEARNING_PACES, TIME_SLOTS } from '../utils/constants';

interface ProfileData {
    preferred_language: string;
    preferred_call_time: string;
    call_frequency: string;
    call_duration_minutes: number;
    difficulty_level: string;
    learning_pace: string;
    calls_enabled: boolean;
    sms_enabled: boolean;
    call_recording_consent: boolean;
    data_analytics_consent: boolean;
}

const Settings: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false, message: '', severity: 'success',
    });

    const [prefs, setPrefs] = useState<ProfileData>({
        preferred_language: 'english',
        preferred_call_time: '09:00',
        call_frequency: 'daily',
        call_duration_minutes: 15,
        difficulty_level: 'beginner',
        learning_pace: 'normal',
        calls_enabled: true,
        sms_enabled: true,
        call_recording_consent: false,
        data_analytics_consent: true,
    });

    useEffect(() => {
        if (!user?.userId) return;
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/users/profile?userId=${user.userId}`);
                const p = res.data?.data?.profile;
                if (p) {
                    setPrefs({
                        preferred_language: p.preferred_language || 'english',
                        preferred_call_time: p.preferred_call_time?.slice(0, 5) || '09:00',
                        call_frequency: p.call_frequency || 'daily',
                        call_duration_minutes: p.call_duration_minutes || 15,
                        difficulty_level: p.difficulty_level || 'beginner',
                        learning_pace: p.learning_pace || 'normal',
                        calls_enabled: p.calls_enabled ?? true,
                        sms_enabled: p.sms_enabled ?? true,
                        call_recording_consent: p.call_recording_consent ?? false,
                        data_analytics_consent: p.data_analytics_consent ?? true,
                    });
                }
            } catch {
                setError('Failed to load settings.');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user?.userId]);

    const handleSavePreferences = async () => {
        if (!user?.userId) return;
        try {
            setSaving(true);
            await api.put('/users/preferences', {
                userId: user.userId,
                preferredCallTime: prefs.preferred_call_time,
                callFrequency: prefs.call_frequency,
                callDurationMinutes: prefs.call_duration_minutes,
                difficultyLevel: prefs.difficulty_level,
                learningPace: prefs.learning_pace,
                preferredLanguage: prefs.preferred_language,
            });
            setSnackbar({ open: true, message: 'Preferences saved successfully!', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Failed to save preferences.', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleSaveConsent = async () => {
        if (!user?.userId) return;
        try {
            setSaving(true);
            await api.put('/users/consent', {
                userId: user.userId,
                callsEnabled: prefs.calls_enabled,
                smsEnabled: prefs.sms_enabled,
                callRecordingConsent: prefs.call_recording_consent,
                dataAnalyticsConsent: prefs.data_analytics_consent,
            });
            setSnackbar({ open: true, message: 'Consent settings saved!', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Failed to save consent settings.', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const updatePref = (key: keyof ProfileData, value: any) =>
        setPrefs(prev => ({ ...prev, [key]: value }));

    if (loading) {
        return (
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                <Navbar />
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight="700" color="text.primary" gutterBottom>
                        ⚙️ Settings
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Customize your learning experience
                    </Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                {/* Account Info */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                            <Person sx={{ color: 'primary.main' }} />
                            <Typography variant="h6" fontWeight="600">Account Information</Typography>
                        </Box>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="caption" color="text.secondary">Full Name</Typography>
                                <Typography variant="body1" fontWeight="500">{user?.fullName || '—'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="caption" color="text.secondary">Email</Typography>
                                <Typography variant="body1" fontWeight="500">{user?.email || '—'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="caption" color="text.secondary">Phone Number</Typography>
                                <Typography variant="body1" fontWeight="500">{user?.phoneNumber || '—'}</Typography>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

                {/* Learning Preferences */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                            <SettingsIcon sx={{ color: 'primary.main' }} />
                            <Typography variant="h6" fontWeight="600">Learning Preferences</Typography>
                        </Box>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Preferred Language</InputLabel>
                                    <Select
                                        value={prefs.preferred_language}
                                        label="Preferred Language"
                                        onChange={e => updatePref('preferred_language', e.target.value)}
                                    >
                                        {LANGUAGES.map(l => (
                                            <MenuItem key={l.value} value={l.value}>{l.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Preferred Call Time</InputLabel>
                                    <Select
                                        value={prefs.preferred_call_time}
                                        label="Preferred Call Time"
                                        onChange={e => updatePref('preferred_call_time', e.target.value)}
                                    >
                                        {TIME_SLOTS.map(t => (
                                            <MenuItem key={t} value={t}>{t}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Call Frequency</InputLabel>
                                    <Select
                                        value={prefs.call_frequency}
                                        label="Call Frequency"
                                        onChange={e => updatePref('call_frequency', e.target.value)}
                                    >
                                        {CALL_FREQUENCIES.map(f => (
                                            <MenuItem key={f.value} value={f.value}>{f.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Call Duration</InputLabel>
                                    <Select
                                        value={prefs.call_duration_minutes}
                                        label="Call Duration"
                                        onChange={e => updatePref('call_duration_minutes', e.target.value)}
                                    >
                                        {[5, 10, 15, 20, 30, 45, 60].map(d => (
                                            <MenuItem key={d} value={d}>{d} minutes</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Difficulty Level</InputLabel>
                                    <Select
                                        value={prefs.difficulty_level}
                                        label="Difficulty Level"
                                        onChange={e => updatePref('difficulty_level', e.target.value)}
                                    >
                                        {DIFFICULTY_LEVELS.map(d => (
                                            <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Learning Pace</InputLabel>
                                    <Select
                                        value={prefs.learning_pace}
                                        label="Learning Pace"
                                        onChange={e => updatePref('learning_pace', e.target.value)}
                                    >
                                        {LEARNING_PACES.map(p => (
                                            <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>
                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                onClick={handleSavePreferences}
                                disabled={saving}
                                startIcon={saving ? <CircularProgress size={16} /> : undefined}
                                sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 2, px: 4 }}
                            >
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>

                {/* Consent & Notifications */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                            <Security sx={{ color: 'primary.main' }} />
                            <Typography variant="h6" fontWeight="600">Consent & Privacy</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            {[
                                { key: 'calls_enabled', label: 'Enable Learning Calls', desc: 'Allow the system to call you for DSA sessions' },
                                { key: 'sms_enabled', label: 'Enable SMS Notifications', desc: 'Receive SMS reminders and updates' },
                                { key: 'call_recording_consent', label: 'Allow Call Recording', desc: 'Calls may be recorded to improve AI responses' },
                                { key: 'data_analytics_consent', label: 'Data Analytics Consent', desc: 'Allow usage of your data to improve the learning system' },
                            ].map((item, i) => (
                                <Box key={item.key}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.5 }}>
                                        <Box>
                                            <Typography variant="body1" fontWeight="500">{item.label}</Typography>
                                            <Typography variant="caption" color="text.secondary">{item.desc}</Typography>
                                        </Box>
                                        <Switch
                                            checked={prefs[item.key as keyof ProfileData] as boolean}
                                            onChange={e => updatePref(item.key as keyof ProfileData, e.target.checked)}
                                            color="primary"
                                        />
                                    </Box>
                                    {i < 3 && <Divider />}
                                </Box>
                            ))}
                        </Box>
                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                onClick={handleSaveConsent}
                                disabled={saving}
                                startIcon={saving ? <CircularProgress size={16} /> : undefined}
                                sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 2, px: 4 }}
                            >
                                {saving ? 'Saving...' : 'Save Consent Settings'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </Container>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Settings;
