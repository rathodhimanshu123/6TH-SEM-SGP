// Algorithm Visualization Component
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  Slider,
  IconButton,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  SkipNext,
  SkipPrevious,
  Replay,
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import Navbar from '../components/common/Navbar';

interface VisualizationStep {
  step: number;
  description: string;
  array: number[];
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  active?: number[];
  highlight?: number[];
}

const AlgorithmVisualization: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const [inputArray, setInputArray] = useState<string>('5,2,8,1,9');
  const [steps, setSteps] = useState<VisualizationStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [algorithm, setAlgorithm] = useState('bubble-sort');

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else {
      setIsPlaying(false);
    }
  }, [isPlaying, currentStep, steps, speed]);

  const handleGenerate = async () => {
    try {
      const numbers = inputArray
        .split(',')
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n));

      if (numbers.length === 0) {
        alert('Please enter valid numbers');
        return;
      }

      const response = await axios.post(`${API_BASE_URL}/api/visualize/${algorithm}`, {
        input: numbers,
      });

      setSteps(response.data.data.steps);
      setCurrentStep(0);
      setIsPlaying(false);
    } catch (error) {
      console.error('Error generating visualization:', error);
      alert('Failed to generate visualization');
    }
  };

  const handlePlay = () => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const getBarColor = (index: number, step: VisualizationStep) => {
    if (step.sorted?.includes(index)) return '#4caf50'; // Green for sorted
    if (step.comparing?.includes(index)) return '#ff9800'; // Orange for comparing
    if (step.swapping?.includes(index)) return '#f44336'; // Red for swapping
    if (step.highlight?.includes(index)) return '#2196f3'; // Blue for highlight
    return '#9e9e9e'; // Gray for default
  };

  const currentStepData = steps[currentStep];

  return (
    <>
      <Navbar />
      <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" gutterBottom fontWeight="700">
            Algorithm Visualization
          </Typography>

          {/* Input Section */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Input Array
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <TextField
                label="Enter numbers (comma-separated)"
                value={inputArray}
                onChange={(e) => setInputArray(e.target.value)}
            fullWidth
            placeholder="e.g., 5,2,8,1,9"
          />
          <Button variant="contained" onClick={handleGenerate} sx={{ minWidth: 150 }}>
            Generate
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setAlgorithm('bubble-sort');
              setSteps([]);
            }}
          >
            Bubble Sort
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              setAlgorithm('merge-sort');
              setSteps([]);
            }}
          >
            Merge Sort
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              setAlgorithm('quick-sort');
              setSteps([]);
            }}
          >
            Quick Sort
          </Button>
        </Box>
      </Paper>

      {/* Visualization Area */}
      {steps.length > 0 && (
        <>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Step {currentStep + 1} of {steps.length}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {currentStepData?.description}
            </Typography>

            {/* Array Visualization */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 1,
                height: 300,
                mt: 3,
              }}
            >
              {currentStepData?.array.map((value, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 50,
                      height: `${value * 20}px`,
                      bgcolor: getBarColor(index, currentStepData),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      borderRadius: 1,
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {value}
                  </Box>
                  <Typography variant="caption" sx={{ mt: 0.5 }}>
                    {index}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Controls */}
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <IconButton onClick={handleReset} color="primary">
                <Replay />
              </IconButton>
              <IconButton onClick={handlePrevious} disabled={currentStep === 0}>
                <SkipPrevious />
              </IconButton>
              <IconButton onClick={handlePlay} color="primary">
                {isPlaying ? <Pause /> : <PlayArrow />}
              </IconButton>
              <IconButton
                onClick={handleNext}
                disabled={currentStep === steps.length - 1}
              >
                <SkipNext />
              </IconButton>

              <Box sx={{ flexGrow: 1 }} />

              <Typography variant="body2" sx={{ minWidth: 120 }}>
                Speed: {(2000 - speed) / 1000}x
              </Typography>
              <Slider
                value={speed}
                onChange={(_, value) => setSpeed(value as number)}
                min={200}
                max={2000}
                step={100}
                sx={{ width: 200 }}
              />
            </Box>

            <Slider
              value={currentStep}
              onChange={(_, value) => setCurrentStep(value as number)}
              min={0}
              max={steps.length - 1}
              marks
              valueLabelDisplay="auto"
            />
          </Paper>

          {/* Legend */}
          <Paper sx={{ p: 2, mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Legend:
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{ width: 20, height: 20, bgcolor: '#9e9e9e', borderRadius: 0.5 }}
                />
                <Typography variant="body2">Unsorted</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{ width: 20, height: 20, bgcolor: '#ff9800', borderRadius: 0.5 }}
                />
                <Typography variant="body2">Comparing</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{ width: 20, height: 20, bgcolor: '#f44336', borderRadius: 0.5 }}
                />
                <Typography variant="body2">Swapping</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{ width: 20, height: 20, bgcolor: '#4caf50', borderRadius: 0.5 }}
                />
                <Typography variant="body2">Sorted</Typography>
              </Box>
            </Box>
          </Paper>
        </>
      )}
        </Container>
      </Box>
    </>
  );
};

export default AlgorithmVisualization;
