import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    TextField,
    MenuItem,
    CircularProgress,
    Alert,
    Avatar,
    InputAdornment,
} from '@mui/material';
import {
    School as SchoolIcon,
    TrendingUp as TrendingUpIcon,
    Search as SearchIcon,
    CheckCircle as CheckCircleIcon,
    Lock as LockIcon,
    PlayArrow as PlayArrowIcon,
    School as TeachIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

interface Topic {
    id: string;
    topicName: string;
    category: string;
    difficultyLevel: string;
    description: string | null;
    estimatedDuration: number;
    progress?: {
        status: 'not_started' | 'in_progress' | 'completed';
        masteryScore: number;
    };
}

const Courses: React.FC = () => {
    const navigate = useNavigate();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [filteredTopics, setFilteredTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [difficultyFilter, setDifficultyFilter] = useState('all');

    useEffect(() => {
        fetchTopics();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [topics, searchQuery, categoryFilter, difficultyFilter]);

    const fetchTopics = async () => {
        try {
            setLoading(true);
            const response = await api.get('/courses');
            
            // Response can be grouped by category or flat array
            let topicsArray: Topic[] = [];
            if (response.data?.data) {
                // If grouped by category
                if (typeof response.data.data === 'object' && !Array.isArray(response.data.data)) {
                    Object.values(response.data.data).forEach((categoryTopics: any) => {
                        topicsArray = [...topicsArray, ...categoryTopics];
                    });
                } else {
                    topicsArray = response.data.data;
                }
            }
            
            setTopics(topicsArray);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching topics:', err);
            setError('Failed to load topics. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...topics];

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(topic =>
                topic.topicName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                topic.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                topic.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Category filter
        if (categoryFilter !== 'all') {
            filtered = filtered.filter(topic => topic.category === categoryFilter);
        }

        // Difficulty filter
        if (difficultyFilter !== 'all') {
            filtered = filtered.filter(topic => topic.difficultyLevel === difficultyFilter);
        }

        setFilteredTopics(filtered);
    };

    const getCategories = () => {
        const categories = Array.from(new Set(topics.map(t => t.category)));
        return ['all', ...categories];
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty.toLowerCase()) {
            case 'beginner':
                return 'success';
            case 'intermediate':
                return 'warning';
            case 'advanced':
                return 'error';
            default:
                return 'default';
        }
    };

    const getCategoryIcon = (category: string) => {
        return <SchoolIcon />;
    };

    const getStatusIcon = (status?: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircleIcon color="success" />;
            case 'in_progress':
                return <TrendingUpIcon color="primary" />;
            default:
                return <LockIcon color="action" />;
        }
    };

    const handleStartLearning = (topicId: string) => {
        navigate(`/learn/${topicId}`);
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

    return (
        <>
            <Navbar />
            <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
                <Container maxWidth="lg">
                    {/* Header */}
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h4" fontWeight="700" gutterBottom>
                            Browse All Topics
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Explore {topics.length} DSA topics across multiple categories and difficulty levels
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    {/* Filters */}
                    <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <TextField
                            placeholder="Search topics..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            size="small"
                            sx={{ flexGrow: 1, minWidth: 250 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        
                        <TextField
                            select
                            label="Category"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            size="small"
                            sx={{ minWidth: 150 }}
                        >
                            {getCategories().map(cat => (
                                <MenuItem key={cat} value={cat}>
                                    {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            label="Difficulty"
                            value={difficultyFilter}
                            onChange={(e) => setDifficultyFilter(e.target.value)}
                            size="small"
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="all">All Levels</MenuItem>
                            <MenuItem value="beginner">Beginner</MenuItem>
                            <MenuItem value="intermediate">Intermediate</MenuItem>
                            <MenuItem value="advanced">Advanced</MenuItem>
                        </TextField>
                    </Box>

                    {/* Results Count */}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Showing {filteredTopics.length} of {topics.length} topics
                    </Typography>

                    {/* Topics Grid */}
                    {filteredTopics.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 8 }}>
                            <Typography variant="h6" color="text.secondary">
                                No topics found matching your filters
                            </Typography>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setSearchQuery('');
                                    setCategoryFilter('all');
                                    setDifficultyFilter('all');
                                }}
                                sx={{ mt: 2 }}
                            >
                                Clear Filters
                            </Button>
                        </Box>
                    ) : (
                        <Grid container spacing={3}>
                            {filteredTopics.map((topic) => (
                                <Grid item xs={12} sm={6} md={4} key={topic.id}>
                                    <Card
                                        sx={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: 6,
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            {/* Status Icon */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                <Avatar sx={{ bgcolor: 'primary.main' }}>
                                                    {getCategoryIcon(topic.category)}
                                                </Avatar>
                                                {getStatusIcon(topic.progress?.status)}
                                            </Box>

                                            {/* Topic Name */}
                                            <Typography variant="h6" fontWeight="600" gutterBottom>
                                                {topic.topicName}
                                            </Typography>

                                            {/* Description */}
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ mb: 2, minHeight: 40 }}
                                            >
                                                {topic.description || 'Learn this important DSA topic'}
                                            </Typography>

                                            {/* Chips */}
                                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                                                <Chip
                                                    label={topic.category}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                                <Chip
                                                    label={topic.difficultyLevel}
                                                    size="small"
                                                    color={getDifficultyColor(topic.difficultyLevel)}
                                                />
                                                <Chip
                                                    label={`${topic.estimatedDuration} min`}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Box>

                                            {/* Progress */}
                                            {topic.progress && topic.progress.status !== 'not_started' && (
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Progress: {topic.progress.masteryScore}%
                                                    </Typography>
                                                    <Box
                                                        sx={{
                                                            height: 4,
                                                            bgcolor: 'grey.200',
                                                            borderRadius: 2,
                                                            mt: 0.5,
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                height: '100%',
                                                                bgcolor: 'primary.main',
                                                                borderRadius: 2,
                                                                width: `${topic.progress.masteryScore}%`,
                                                            }}
                                                        />
                                                    </Box>
                                                </Box>
                                            )}
                                        </CardContent>

                                        <CardActions sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                startIcon={<PlayArrowIcon />}
                                                onClick={() => handleStartLearning(topic.id)}
                                            >
                                                {topic.progress?.status === 'completed'
                                                    ? 'Review'
                                                    : topic.progress?.status === 'in_progress'
                                                    ? 'Continue'
                                                    : 'Start Learning'}
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                startIcon={<TeachIcon />}
                                                onClick={() => navigate(`/teach/${topic.id}`)}
                                                sx={{ minWidth: '140px' }}
                                            >
                                                AI Teach
                                            </Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Container>
            </Box>
        </>
    );
};

export default Courses;
