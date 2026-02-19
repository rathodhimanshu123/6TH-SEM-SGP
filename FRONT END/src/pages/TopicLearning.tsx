// Topic Learning Page Component
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Tabs,
  Tab,
  IconButton,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  VolumeUp,
  Code as CodeIcon,
  Quiz as QuizIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

interface TopicContent {
  explanation: string;
  codeExample: string;
  timeComplexity: string;
  spaceComplexity: string;
  realWorldExample: string;
  keyPoints: string[];
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const TopicLearning: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<any>(null);
  const [content, setContent] = useState<TopicContent | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    loadTopic();
  }, [topicId]);

  const loadTopic = async () => {
    try {
      setLoading(true);

      // Get topic details
      const topicRes = await axios.get(`${API_BASE_URL}/api/courses/${topicId}`);
      setTopic(topicRes.data.data);

      // Get AI teaching content
      const teachRes = await axios.post(`${API_BASE_URL}/api/ai/teach`, {
        topicName: topicRes.data.data.topicName,
        language: 'english',
        difficulty: topicRes.data.data.difficultyLevel,
      });

      setContent(teachRes.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading topic:', error);
      setLoading(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!content) return;

    try {
      if (isPlaying && audio) {
        audio.pause();
        setIsPlaying(false);
        return;
      }

      setIsPlaying(true);

      const response = await axios.post(
        `${API_BASE_URL}/api/ai/voice`,
        {
          text: content.explanation,
          language: 'english',
        },
        {
          responseType: 'blob',
        }
      );

      const audioUrl = URL.createObjectURL(response.data);
      const audioElement = new Audio(audioUrl);

      audioElement.onended = () => {
        setIsPlaying(false);
      };

      audioElement.play();
      setAudio(audioElement);
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!topic || !content) {
    return (
      <Container>
        <Typography variant="h6">Topic not found</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom>
          {topic.topicName}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {topic.category} • {topic.difficultyLevel} • {topic.estimatedDuration} min
        </Typography>
      </Box>

      {/* Voice Control */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button
          variant="contained"
          startIcon={isPlaying ? <Pause /> : <PlayArrow />}
          onClick={handlePlayAudio}
          disabled={!content.explanation}
        >
          {isPlaying ? 'Pause Voice' : 'Play Voice Explanation'}
        </Button>
        <IconButton color="primary">
          <VolumeUp />
        </IconButton>
      </Box>

      {/* Tabs */}
      <Paper>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Explanation" />
          <Tab label="Code Example" />
          <Tab label="Complexity" />
          <Tab label="Real-World" />
        </Tabs>

        {/* Explanation Tab */}
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h6" gutterBottom>
            Understanding {topic.topicName}
          </Typography>
          <Typography paragraph style={{ whiteSpace: 'pre-line' }}>
            {content.explanation}
          </Typography>

          {content.keyPoints && content.keyPoints.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                Key Points
              </Typography>
              <ul>
                {content.keyPoints.map((point, idx) => (
                  <li key={idx}>
                    <Typography>{point}</Typography>
                  </li>
                ))}
              </ul>
            </Box>
          )}
        </TabPanel>

        {/* Code Example Tab */}
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            Code Implementation
          </Typography>
          <Paper sx={{ p: 2, bgcolor: '#f5f5f5', overflow: 'auto' }}>
            <pre>
              <code>{content.codeExample}</code>
            </pre>
          </Paper>
        </TabPanel>

        {/* Complexity Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            Complexity Analysis
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              <strong>Time Complexity:</strong>
            </Typography>
            <Typography paragraph>{content.timeComplexity}</Typography>

            <Typography variant="subtitle1" gutterBottom>
              <strong>Space Complexity:</strong>
            </Typography>
            <Typography paragraph>{content.spaceComplexity}</Typography>
          </Box>
        </TabPanel>

        {/* Real-World Tab */}
        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom>
            Real-World Application
          </Typography>
          <Typography paragraph>{content.realWorldExample}</Typography>
        </TabPanel>
      </Paper>

      {/* Action Buttons */}
      <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<CodeIcon />}
          onClick={() => (window.location.href = `/visualize/${topicId}`)}
        >
          View Visualization
        </Button>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<QuizIcon />}
          onClick={() => (window.location.href = `/quiz/${topicId}`)}
        >
          Take Quiz
        </Button>
        <Button variant="outlined" onClick={() => (window.location.href = '/exam')}>
          Practice Coding
        </Button>
      </Box>
    </Container>
  );
};

export default TopicLearning;
