// Visualization Routes
import { Router, Request, Response } from 'express';
import visualizationService from '../services/visualizationService';

const router = Router();

/**
 * POST /api/visualize/bubble-sort - Get bubble sort visualization
 */
router.post('/bubble-sort', async (req: Request, res: Response) => {
  try {
    const { input } = req.body;

    if (!input || !Array.isArray(input)) {
      return res.status(400).json({
        success: false,
        error: 'Input array is required',
      });
    }

    const steps = visualizationService.generateBubbleSortSteps(input);

    res.json({
      success: true,
      data: { steps },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/visualize/merge-sort - Get merge sort visualization
 */
router.post('/merge-sort', async (req: Request, res: Response) => {
  try {
    const { input } = req.body;

    if (!input || !Array.isArray(input)) {
      return res.status(400).json({
        success: false,
        error: 'Input array is required',
      });
    }

    const steps = visualizationService.generateMergeSortSteps(input);

    res.json({
      success: true,
      data: { steps },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/visualize/quick-sort - Get quick sort visualization
 */
router.post('/quick-sort', async (req: Request, res: Response) => {
  try {
    const { input } = req.body;

    if (!input || !Array.isArray(input)) {
      return res.status(400).json({
        success: false,
        error: 'Input array is required',
      });
    }

    const steps = visualizationService.generateQuickSortSteps(input);

    res.json({
      success: true,
      data: { steps },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/visualize/stack - Get stack visualization
 */
router.post('/stack', async (req: Request, res: Response) => {
  try {
    const { operations } = req.body;

    if (!operations || !Array.isArray(operations)) {
      return res.status(400).json({
        success: false,
        error: 'Operations array is required',
      });
    }

    const steps = visualizationService.generateStackSteps(operations);

    res.json({
      success: true,
      data: { steps },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/visualize/queue - Get queue visualization
 */
router.post('/queue', async (req: Request, res: Response) => {
  try {
    const { operations } = req.body;

    if (!operations || !Array.isArray(operations)) {
      return res.status(400).json({
        success: false,
        error: 'Operations array is required',
      });
    }

    const steps = visualizationService.generateQueueSteps(operations);

    res.json({
      success: true,
      data: { steps },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
