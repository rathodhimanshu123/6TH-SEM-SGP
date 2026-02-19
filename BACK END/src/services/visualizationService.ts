// Visualization Service for DSA Algorithms
import prisma from '../lib/prisma';

interface VisualizationStep {
  step: number;
  description: string;
  array?: number[];
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  active?: number[];
  highlight?: number[];
}

export class VisualizationService {

  /**
   * Generate Bubble Sort visualization steps
   */
  generateBubbleSortSteps(input: number[]): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const arr = [...input];
    let step = 0;

    steps.push({
      step: step++,
      description: 'Initial array',
      array: [...arr],
    });

    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        // Comparing
        steps.push({
          step: step++,
          description: `Comparing ${arr[j]} and ${arr[j + 1]}`,
          array: [...arr],
          comparing: [j, j + 1],
        });

        if (arr[j] > arr[j + 1]) {
          // Swapping
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push({
            step: step++,
            description: `Swapping ${arr[j + 1]} and ${arr[j]}`,
            array: [...arr],
            swapping: [j, j + 1],
          });
        }
      }

      steps.push({
        step: step++,
        description: `Pass ${i + 1} complete. ${arr[arr.length - i - 1]} is in correct position`,
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => arr.length - idx - 1),
      });
    }

    steps.push({
      step: step++,
      description: 'Array sorted!',
      array: [...arr],
      sorted: arr.map((_, idx) => idx),
    });

    return steps;
  }

  /**
   * Generate Merge Sort visualization steps
   */
  generateMergeSortSteps(input: number[]): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    let step = 0;

    steps.push({
      step: step++,
      description: 'Initial array',
      array: [...input],
    });

    const mergeSort = (arr: number[], left: number, right: number) => {
      if (left < right) {
        const mid = Math.floor((left + right) / 2);

        steps.push({
          step: step++,
          description: `Dividing array from index ${left} to ${right}`,
          array: [...input],
          highlight: Array.from({ length: right - left + 1 }, (_, i) => left + i),
        });

        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
      }
    };

    const merge = (arr: number[], left: number, mid: number, right: number) => {
      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);

      steps.push({
        step: step++,
        description: `Merging subarrays [${leftArr}] and [${rightArr}]`,
        array: [...input],
        comparing: [left, mid + 1],
      });

      let i = 0, j = 0, k = left;

      while (i < leftArr.length && j < rightArr.length) {
        if (leftArr[i] <= rightArr[j]) {
          arr[k++] = leftArr[i++];
        } else {
          arr[k++] = rightArr[j++];
        }
      }

      while (i < leftArr.length) arr[k++] = leftArr[i++];
      while (j < rightArr.length) arr[k++] = rightArr[j++];

      steps.push({
        step: step++,
        description: `Merged result: [${arr.slice(left, right + 1)}]`,
        array: [...arr],
        sorted: Array.from({ length: right - left + 1 }, (_, idx) => left + idx),
      });
    };

    const arrCopy = [...input];
    mergeSort(arrCopy, 0, arrCopy.length - 1);

    steps.push({
      step: step++,
      description: 'Array sorted!',
      array: arrCopy,
      sorted: arrCopy.map((_, idx) => idx),
    });

    return steps;
  }

  /**
   * Generate Quick Sort visualization steps
   */
  generateQuickSortSteps(input: number[]): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const arr = [...input];
    let step = 0;

    steps.push({
      step: step++,
      description: 'Initial array',
      array: [...arr],
    });

    const partition = (low: number, high: number): number => {
      const pivot = arr[high];
      steps.push({
        step: step++,
        description: `Choosing pivot: ${pivot} at index ${high}`,
        array: [...arr],
        highlight: [high],
      });

      let i = low - 1;

      for (let j = low; j < high; j++) {
        steps.push({
          step: step++,
          description: `Comparing ${arr[j]} with pivot ${pivot}`,
          array: [...arr],
          comparing: [j, high],
        });

        if (arr[j] < pivot) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            steps.push({
              step: step++,
              description: `Swapping ${arr[j]} and ${arr[i]}`,
              array: [...arr],
              swapping: [i, j],
            });
          }
        }
      }

      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      steps.push({
        step: step++,
        description: `Placing pivot ${pivot} at correct position ${i + 1}`,
        array: [...arr],
        sorted: [i + 1],
      });

      return i + 1;
    };

    const quickSort = (low: number, high: number) => {
      if (low < high) {
        const pi = partition(low, high);
        quickSort(low, pi - 1);
        quickSort(pi + 1, high);
      }
    };

    quickSort(0, arr.length - 1);

    steps.push({
      step: step++,
      description: 'Array sorted!',
      array: [...arr],
      sorted: arr.map((_, idx) => idx),
    });

    return steps;
  }

  /**
   * Generate Stack operations visualization
   */
  generateStackSteps(operations: Array<{ op: 'push' | 'pop', value?: number }>): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const stack: number[] = [];
    let step = 0;

    steps.push({
      step: step++,
      description: 'Empty stack',
      array: [],
    });

    for (const { op, value } of operations) {
      if (op === 'push' && value !== undefined) {
        stack.push(value);
        steps.push({
          step: step++,
          description: `Push ${value}`,
          array: [...stack],
          highlight: [stack.length - 1],
        });
      } else if (op === 'pop') {
        const popped = stack.pop();
        steps.push({
          step: step++,
          description: `Pop ${popped}`,
          array: [...stack],
        });
      }
    }

    return steps;
  }

  /**
   * Generate Queue operations visualization
   */
  generateQueueSteps(operations: Array<{ op: 'enqueue' | 'dequeue', value?: number }>): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const queue: number[] = [];
    let step = 0;

    steps.push({
      step: step++,
      description: 'Empty queue',
      array: [],
    });

    for (const { op, value } of operations) {
      if (op === 'enqueue' && value !== undefined) {
        queue.push(value);
        steps.push({
          step: step++,
          description: `Enqueue ${value}`,
          array: [...queue],
          highlight: [queue.length - 1],
        });
      } else if (op === 'dequeue') {
        const dequeued = queue.shift();
        steps.push({
          step: step++,
          description: `Dequeue ${dequeued}`,
          array: [...queue],
        });
      }
    }

    return steps;
  }

  /**
   * Save visualization to database
   */
  async saveVisualization(topicId: string, type: string, inputData: any, steps: VisualizationStep[]) {
    try {
      return await prisma.visualization.create({
        data: {
          topicId,
          type,
          inputData: JSON.stringify(inputData),
          steps: JSON.stringify(steps),
        },
      });
    } catch (error) {
      console.error('Failed to save visualization:', error);
      throw error;
    }
  }

  /**
   * Get visualization by topic
   */
  async getVisualizationByTopic(topicId: string, type: string) {
    try {
      return await prisma.visualization.findFirst({
        where: {
          topicId,
          type,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      console.error('Failed to fetch visualization:', error);
      return null;
    }
  }
}

export default new VisualizationService();
