import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Provider } from 'react-redux';
import { store } from './store/store';
import theme from './theme';

// Pages
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Learn from './pages/Learn';
import TeachingBoard from './pages/TeachingBoard';
import QuizPage from './pages/QuizPage';
import AlgorithmVisualization from './pages/AlgorithmVisualization';
import CallHistory from './pages/CallHistory';
import Progress from './pages/Progress';
import Doubts from './pages/Doubts';
import Settings from './pages/Settings';
import ProtectedRoute from './components/common/ProtectedRoute';

function App() {
    return (
        <Provider store={store}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Router>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected Routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/call-history"
                            element={
                                <ProtectedRoute>
                                    <CallHistory />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/progress"
                            element={
                                <ProtectedRoute>
                                    <Progress />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/doubts"
                            element={
                                <ProtectedRoute>
                                    <Doubts />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <Settings />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/courses"
                            element={
                                <ProtectedRoute>
                                    <Courses />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/learn/:topicId"
                            element={
                                <ProtectedRoute>
                                    <Learn />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/teach/:topicId"
                            element={
                                <ProtectedRoute>
                                    <TeachingBoard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/quiz/:topicId"
                            element={
                                <ProtectedRoute>
                                    <QuizPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/visualization"
                            element={
                                <ProtectedRoute>
                                    <AlgorithmVisualization />
                                </ProtectedRoute>
                            }
                        />

                        {/* Redirect root to dashboard or login */}
                        <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                        />

                        {/* Catch all - redirect to dashboard */}
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </Router>
            </ThemeProvider>
        </Provider>
    );
}

export default App;
