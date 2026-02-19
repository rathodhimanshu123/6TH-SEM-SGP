import React, { useState } from 'react';
import {
    Box,
    Container,
    Paper,
    TextField,
    Button,
    Typography,
    Link,
    Alert,
    InputAdornment,
    IconButton,
    Stack,
    Divider,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, School, VolumeUp, Phone as PhoneIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authService } from '../../services/authService';
import { loginSuccess } from '../../store/authSlice';

const Login: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await authService.login(formData);
            dispatch(loginSuccess(response.user));
            navigate('/dashboard');
        } catch (err: any) {
            const errorMessage = err.response?.data?.error?.message || 'Login failed. Please try again.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
        >
            <Container maxWidth='md'>
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 4,
                        overflow: 'hidden',
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                    }}
                >
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
                        <Box
                            sx={{
                                flex: 1,
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                color: 'white',
                                p: 5,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                            }}
                        >
                            <PhoneIcon sx={{ fontSize: 64, mb: 3 }} />
                            <Typography variant='h3' fontWeight='700' gutterBottom>
                                DSA Learning
                            </Typography>
                            <Typography variant='h6' sx={{ mb: 4, opacity: 0.95 }}>
                                AI-Powered Autonomous Learning System
                            </Typography>
                            
                            <Stack spacing={2}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <School sx={{ fontSize: 32 }} />
                                    <Box>
                                        <Typography variant='body1' fontWeight={600}>
                                            Complete DSA Course
                                        </Typography>
                                        <Typography variant='body2' sx={{ opacity: 0.9 }}>
                                            From basics to advanced
                                        </Typography>
                                    </Box>
                                </Box>
                                
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <VolumeUp sx={{ fontSize: 32 }} />
                                    <Box>
                                        <Typography variant='body1' fontWeight={600}>
                                            Voice Explanations
                                        </Typography>
                                        <Typography variant='body2' sx={{ opacity: 0.9 }}>
                                            English & Hindi support
                                        </Typography>
                                    </Box>
                                </Box>
                                
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <PhoneIcon sx={{ fontSize: 32 }} />
                                    <Box>
                                        <Typography variant='body1' fontWeight={600}>
                                            Automated Reminders
                                        </Typography>
                                        <Typography variant='body2' sx={{ opacity: 0.9 }}>
                                            Never miss a learning session
                                        </Typography>
                                    </Box>
                                </Box>
                            </Stack>
                        </Box>

                        <Box sx={{ flex: 1, p: 5 }}>
                            <Box sx={{ mb: 4 }}>
                                <Typography variant='h4' fontWeight='700' gutterBottom color='text.primary'>
                                    Welcome Back!
                                </Typography>
                                <Typography variant='body1' color='text.secondary'>
                                    Sign in to continue your DSA learning journey
                                </Typography>
                            </Box>

                            {error && (
                                <Alert severity='error' sx={{ mb: 3 }}>
                                    {error}
                                </Alert>
                            )}

                            <form onSubmit={handleSubmit}>
                                <Stack spacing={3}>
                                    <TextField
                                        fullWidth
                                        label='Email Address'
                                        name='email'
                                        type='email'
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position='start'>
                                                    <Email color='action' />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        label='Password'
                                        name='password'
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position='start'>
                                                    <Lock color='action' />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position='end'>
                                                    <IconButton
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        edge='end'
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    <Button
                                        type='submit'
                                        variant='contained'
                                        size='large'
                                        fullWidth
                                        disabled={loading}
                                        sx={{
                                            py: 1.5,
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            textTransform: 'none',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5a67d8 0%, #6b3f94 100%)',
                                            },
                                        }}
                                    >
                                        {loading ? 'Signing In...' : 'Sign In'}
                                    </Button>
                                </Stack>
                            </form>

                            <Divider sx={{ my: 3 }}>
                                <Typography variant='body2' color='text.secondary'>
                                    OR
                                </Typography>
                            </Divider>

                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant='body2' color='text.secondary'>
                                    Don't have an account?{' '}
                                    <Link
                                        component='button'
                                        variant='body2'
                                        onClick={() => navigate('/register')}
                                        sx={{ fontWeight: 600, textDecoration: 'none' }}
                                    >
                                        Create Account
                                    </Link>
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;
