import {
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateJumpSearchSteps,
  generateInterpolationSearchSteps,
  generateExponentialSearchSteps,
  generateTernarySearchSteps,
  generateFibonacciSearchSteps,
} from '@/engine/algorithms/searching';

export const SEARCHING_ALGORITHMS = {
  linear_search: {
    title: 'Linear Search',
    algorithmKey: 'linear_search',
    generator: generateLinearSearchSteps,
    requiresSorted: false,
    description:
      'Linear Search sequentially checks each element in the collection from start to finish until a match is found or all elements have been examined.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(n)',
        worst: 'O(n)',
        explanation: 'Best case occurs when target is at index 0. Average and worst cases inspect on average n/2 and n elements respectively.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Requires only a loop counter and no extra memory.',
      },
    },
    pseudocode: [
      'procedure linearSearch(A, target):',
      '  for i = 0 to length(A) - 1:',
      '    if A[i] == target:',
      '      return i // target found',
      '  end for',
      '  return -1 // target not found',
    ],
    implementations: {
      javascript: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      python: `def linear_search(arr, target):
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1`,
      cpp: `int linearSearch(const std::vector<int>& arr, int target) {
    for (size_t i = 0; i < arr.size(); ++i) {
        if (arr[i] == target) return static_cast<int>(i);
    }
    return -1;
}`,
      java: `public static int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}`,
    },
    useCases: [
      'Unordered or unsorted lists where binary search is impossible.',
      'Small datasets where sorting overhead would exceed search time.',
      'Single-lookup scenarios on dynamically generated sequences.',
    ],
  },

  binary_search: {
    title: 'Binary Search',
    algorithmKey: 'binary_search',
    generator: generateBinarySearchSteps,
    requiresSorted: true,
    description:
      'Binary Search finds the position of a target value within a sorted array. It compares the target with the middle element and halves the search space in each step.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(log n)',
        worst: 'O(log n)',
        explanation: 'Halves search space at each iteration. O(1) if target happens to be exact initial midpoint.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Iterative implementation runs in constant O(1) space with low and high pointers.',
      },
    },
    pseudocode: [
      'procedure binarySearch(A, target):',
      '  low = 0; high = length(A) - 1',
      '  while low <= high:',
      '    mid = floor((low + high) / 2)',
      '    if A[mid] == target: return mid',
      '    else if A[mid] < target:',
      '      low = mid + 1 // eliminate left half',
      '    else:',
      '      high = mid - 1 // eliminate right half',
      '  return -1 // target not found',
    ],
    implementations: {
      javascript: `function binarySearch(arr, target) {
  let low = 0, high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      python: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      cpp: `int binarySearch(const std::vector<int>& arr, int target) {
    int low = 0, high = arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      java: `public static int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    },
    useCases: [
      'Lookups in sorted databases, indices, and dictionaries.',
      'Binary search over monotonic monotonic mathematical functions.',
      'Fast membership checks in static tables.',
    ],
  },

  jump_search: {
    title: 'Jump Search',
    algorithmKey: 'jump_search',
    generator: generateJumpSearchSteps,
    requiresSorted: true,
    description:
      'Jump Search finds a target in a sorted array by jumping ahead by fixed steps of size √n, then performing a linear search backwards once an interval enclosing the target is identified.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(√n)',
        worst: 'O(√n)',
        explanation: 'Jumps at most n/√n blocks, then performs at most √n linear comparisons inside block.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Iterative scan requiring only block boundary and current pointers.',
      },
    },
    pseudocode: [
      'procedure jumpSearch(A, target):',
      '  m = floor(sqrt(n)); step = m; prev = 0',
      '  while A[min(step, n) - 1] < target:',
      '    prev = step; step += m',
      '    if prev >= n: return -1',
      '  for i = prev to min(step, n) - 1:',
      '    if A[i] == target: return i',
      '  return -1',
    ],
    implementations: {
      javascript: `function jumpSearch(arr, target) {
  const n = arr.length;
  const step = Math.floor(Math.sqrt(n));
  let prev = 0;
  while (arr[Math.min(step, n) - 1] < target) {
    prev = step;
    step += Math.floor(Math.sqrt(n));
    if (prev >= n) return -1;
  }
  for (let i = prev; i < Math.min(step, n); i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      python: `import math

def jump_search(arr, target):
    n = len(arr)
    step = int(math.sqrt(n))
    prev = 0
    while arr[min(step, n) - 1] < target:
        prev = step
        step += int(math.sqrt(n))
        if prev >= n:
            return -1
    for i in range(prev, min(step, n)):
        if arr[i] == target:
            return i
    return -1`,
      cpp: `int jumpSearch(const std::vector<int>& arr, int target) {
    int n = arr.size();
    int step = std::sqrt(n);
    int prev = 0;
    while (arr[std::min(step, n) - 1] < target) {
        prev = step;
        step += std::sqrt(n);
        if (prev >= n) return -1;
    }
    for (int i = prev; i < std::min(step, n); ++i) {
        if (arr[i] == target) return i;
    }
    return -1;
}`,
      java: `public static int jumpSearch(int[] arr, int target) {
    int n = arr.length;
    int step = (int) Math.floor(Math.sqrt(n));
    int prev = 0;
    while (arr[Math.min(step, n) - 1] < target) {
        prev = step;
        step += (int) Math.floor(Math.sqrt(n));
        if (prev >= n) return -1;
    }
    for (int i = prev; i < Math.min(step, n); i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}`,
    },
    useCases: [
      'Systems where jumping forward is fast but jumping backwards is expensive (e.g., skip lists or magnetic media).',
      'Searching when array access cost favors sequential forward traversal.',
    ],
  },

  interpolation_search: {
    title: 'Interpolation Search',
    algorithmKey: 'interpolation_search',
    generator: generateInterpolationSearchSteps,
    requiresSorted: true,
    description:
      'Interpolation Search calculates probable target probe positions based on the value distribution of elements, achieving O(log log n) average time on uniformly distributed sorted arrays.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(log log n)',
        worst: 'O(n)',
        explanation: 'O(log log n) on uniformly distributed data. Degrades to O(n) under exponential clustering.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Operates in-place with probe position arithmetic.',
      },
    },
    pseudocode: [
      'procedure interpolationSearch(A, target):',
      '  low = 0; high = n - 1',
      '  while low <= high and target in [A[low]..A[high]]:',
      '    pos = low + floor(((target - A[low]) / (A[high] - A[low])) * (high - low))',
      '    if A[pos] == target: return pos',
      '    else if A[pos] < target: low = pos + 1',
      '    else: high = pos - 1',
      '  return -1',
    ],
    implementations: {
      javascript: `function interpolationSearch(arr, target) {
  let low = 0, high = arr.length - 1;
  while (low <= high && target >= arr[low] && target <= arr[high]) {
    if (arr[low] === arr[high]) {
      if (arr[low] === target) return low;
      break;
    }
    const pos = low + Math.floor(((target - arr[low]) / (arr[high] - arr[low])) * (high - low));
    if (arr[pos] === target) return pos;
    if (arr[pos] < target) low = pos + 1;
    else high = pos - 1;
  }
  return -1;
}`,
      python: `def interpolation_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high and arr[low] <= target <= arr[high]:
        if arr[low] == arr[high]:
            return low if arr[low] == target else -1
        pos = low + int(((target - arr[low]) / (arr[high] - arr[low])) * (high - low))
        if arr[pos] == target:
            return pos
        if arr[pos] < target:
            low = pos + 1
        else:
            high = pos - 1
    return -1`,
      cpp: `int interpolationSearch(const std::vector<int>& arr, int target) {
    int low = 0, high = arr.size() - 1;
    while (low <= high && target >= arr[low] && target <= arr[high]) {
        if (arr[low] == arr[high]) return arr[low] == target ? low : -1;
        int pos = low + (((double)(high - low) / (arr[high] - arr[low])) * (target - arr[low]));
        if (arr[pos] == target) return pos;
        if (arr[pos] < target) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}`,
      java: `public static int interpolationSearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high && target >= arr[low] && target <= arr[high]) {
        if (arr[low] == arr[high]) return arr[low] == target ? low : -1;
        int pos = low + ((high - low) / (arr[high] - arr[low])) * (target - arr[low]);
        if (arr[pos] == target) return pos;
        if (arr[pos] < target) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}`,
    },
    useCases: [
      'Phone directories and dictionary index lookups where entries are uniformly spaced.',
      'Sensor readings and sequential time-series logs with linear timestamp growth.',
    ],
  },

  exponential_search: {
    title: 'Exponential Search',
    algorithmKey: 'exponential_search',
    generator: generateExponentialSearchSteps,
    requiresSorted: true,
    description:
      'Exponential Search bounds the target range by exponentially doubling the index (1, 2, 4, 8, ...), then performs a standard binary search within the bounded range in O(log i) time.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(log i)',
        worst: 'O(log i)',
        explanation: 'Proportional to log of target index i. Highly optimal for targets situated near beginning of unbounded/infinite arrays.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Operates in constant memory space.',
      },
    },
    pseudocode: [
      'procedure exponentialSearch(A, target):',
      '  if A[0] == target: return 0',
      '  bound = 1',
      '  while bound < n and A[bound] < target:',
      '    bound *= 2',
      '  return binarySearch(A, target, bound / 2, min(bound, n - 1))',
    ],
    implementations: {
      javascript: `function exponentialSearch(arr, target) {
  if (arr.length === 0) return -1;
  if (arr[0] === target) return 0;
  let bound = 1;
  while (bound < arr.length && arr[bound] < target) bound *= 2;
  return binarySearchRange(arr, target, Math.floor(bound / 2), Math.min(bound, arr.length - 1));
}`,
      python: `def exponential_search(arr, target):
    if not arr: return -1
    if arr[0] == target: return 0
    bound = 1
    while bound < len(arr) and arr[bound] < target:
        bound *= 2
    return binary_search_range(arr, target, bound // 2, min(bound, len(arr) - 1))`,
      cpp: `int exponentialSearch(const std::vector<int>& arr, int target) {
    if (arr.empty()) return -1;
    if (arr[0] == target) return 0;
    int bound = 1;
    while (bound < arr.size() && arr[bound] < target) bound *= 2;
    return binarySearchRange(arr, target, bound / 2, std::min(bound, (int)arr.size() - 1));
}`,
      java: `public static int exponentialSearch(int[] arr, int target) {
    if (arr.length == 0) return -1;
    if (arr[0] == target) return 0;
    int bound = 1;
    while (bound < arr.length && arr[bound] < target) bound *= 2;
    return binarySearchRange(arr, target, bound / 2, Math.min(bound, arr.length - 1));
}`,
    },
    useCases: [
      'Searching unbounded or streaming arrays where total length is unknown beforehand.',
      'Data streams where targets are heavily skewed toward recent early indices.',
    ],
  },

  ternary_search: {
    title: 'Ternary Search',
    algorithmKey: 'ternary_search',
    generator: generateTernarySearchSteps,
    requiresSorted: true,
    description:
      'Ternary Search divides the search range into three equal parts using two midpoints (mid1 and mid2) and eliminates two-thirds of the search space in each iteration.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(log₃ n)',
        worst: 'O(log₃ n)',
        explanation: 'Reduces search space to one-third each step, requiring 2 comparisons per level.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Iterative implementation runs with constant auxiliary memory.',
      },
    },
    pseudocode: [
      'procedure ternarySearch(A, target):',
      '  low = 0; high = n - 1',
      '  while low <= high:',
      '    mid1 = low + floor((high - low) / 3)',
      '    mid2 = high - floor((high - low) / 3)',
      '    if A[mid1] == target: return mid1',
      '    if A[mid2] == target: return mid2',
      '    if target < A[mid1]: high = mid1 - 1',
      '    else if target > A[mid2]: low = mid2 + 1',
      '    else: low = mid1 + 1; high = mid2 - 1',
      '  return -1',
    ],
    implementations: {
      javascript: `function ternarySearch(arr, target) {
  let low = 0, high = arr.length - 1;
  while (low <= high) {
    const mid1 = low + Math.floor((high - low) / 3);
    const mid2 = high - Math.floor((high - low) / 3);
    if (arr[mid1] === target) return mid1;
    if (arr[mid2] === target) return mid2;
    if (target < arr[mid1]) high = mid1 - 1;
    else if (target > arr[mid2]) low = mid2 + 1;
    else { low = mid1 + 1; high = mid2 - 1; }
  }
  return -1;
}`,
      python: `def ternary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid1 = low + (high - low) // 3
        mid2 = high - (high - low) // 3
        if arr[mid1] == target: return mid1
        if arr[mid2] == target: return mid2
        if target < arr[mid1]: high = mid1 - 1
        elif target > arr[mid2]: low = mid2 + 1
        else:
            low = mid1 + 1
            high = mid2 - 1
    return -1`,
      cpp: `int ternarySearch(const std::vector<int>& arr, int target) {
    int low = 0, high = arr.size() - 1;
    while (low <= high) {
        int mid1 = low + (high - low) / 3;
        int mid2 = high - (high - low) / 3;
        if (arr[mid1] == target) return mid1;
        if (arr[mid2] == target) return mid2;
        if (target < arr[mid1]) high = mid1 - 1;
        else if (target > arr[mid2]) low = mid2 + 1;
        else { low = mid1 + 1; high = mid2 - 1; }
    }
    return -1;
}`,
      java: `public static int ternarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid1 = low + (high - low) / 3;
        int mid2 = high - (high - low) / 3;
        if (arr[mid1] == target) return mid1;
        if (arr[mid2] == target) return mid2;
        if (target < arr[mid1]) high = mid1 - 1;
        else if (target > arr[mid2]) low = mid2 + 1;
        else { low = mid1 + 1; high = mid2 - 1; }
    }
    return -1;
}`,
    },
    useCases: [
      'Finding the extremum (minimum or maximum) of unimodal mathematical functions.',
      'Optimization and gradient-free parameter search.',
    ],
  },

  fibonacci_search: {
    title: 'Fibonacci Search',
    algorithmKey: 'fibonacci_search',
    generator: generateFibonacciSearchSteps,
    requiresSorted: true,
    description:
      'Fibonacci Search uses Fibonacci numbers to divide a sorted array into non-equal sub-ranges using only addition and subtraction operations rather than division, optimizing CPU arithmetic.',
    complexity: {
      time: {
        best: 'O(1)',
        average: 'O(log n)',
        worst: 'O(log n)',
        explanation: 'Splits array in golden ratio proportions using only addition/subtraction integer operations.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Operates in constant memory using 3 consecutive Fibonacci registers.',
      },
    },
    pseudocode: [
      'procedure fibonacciSearch(A, target):',
      '  find smallest fibM >= n; fibMm2 = fib(M-2); fibMm1 = fib(M-1)',
      '  offset = -1',
      '  while fibM > 1:',
      '    i = min(offset + fibMm2, n - 1)',
      '    if A[i] < target: fibM = fibMm1; fibMm1 = fibMm2; offset = i',
      '    else if A[i] > target: fibM = fibMm2; fibMm1 = fibMm1 - fibMm2',
      '    else: return i',
      '  if fibMm1 and A[offset + 1] == target: return offset + 1',
      '  return -1',
    ],
    implementations: {
      javascript: `function fibonacciSearch(arr, target) {
  const n = arr.length;
  let fibMm2 = 0, fibMm1 = 1, fibM = fibMm2 + fibMm1;
  while (fibM < n) { fibMm2 = fibMm1; fibMm1 = fibM; fibM = fibMm2 + fibMm1; }
  let offset = -1;
  while (fibM > 1) {
    const i = Math.min(offset + fibMm2, n - 1);
    if (arr[i] < target) {
      fibM = fibMm1; fibMm1 = fibMm2; fibMm2 = fibM - fibMm1; offset = i;
    } else if (arr[i] > target) {
      fibM = fibMm2; fibMm1 -= fibMm2; fibMm2 = fibM - fibMm1;
    } else return i;
  }
  if (fibMm1 && arr[offset + 1] === target) return offset + 1;
  return -1;
}`,
      python: `def fibonacci_search(arr, target):
    n = len(arr)
    fib_m2, fib_m1 = 0, 1
    fib_m = fib_m2 + fib_m1
    while fib_m < n:
        fib_m2 = fib_m1
        fib_m1 = fib_m
        fib_m = fib_m2 + fib_m1
    offset = -1
    while fib_m > 1:
        i = min(offset + fib_m2, n - 1)
        if arr[i] < target:
            fib_m = fib_m1
            fib_m1 = fib_m2
            fib_m2 = fib_m - fib_m1
            offset = i
        elif arr[i] > target:
            fib_m = fib_m2
            fib_m1 = fib_m1 - fib_m2
            fib_m2 = fib_m - fib_m1
        else:
            return i
    if fib_m1 and offset + 1 < n and arr[offset + 1] == target:
        return offset + 1
    return -1`,
      cpp: `int fibonacciSearch(const std::vector<int>& arr, int target) {
    int n = arr.size();
    int fibMm2 = 0, fibMm1 = 1, fibM = 1;
    while (fibM < n) { fibMm2 = fibMm1; fibMm1 = fibM; fibM = fibMm2 + fibMm1; }
    int offset = -1;
    while (fibM > 1) {
        int i = std::min(offset + fibMm2, n - 1);
        if (arr[i] < target) {
            fibM = fibMm1; fibMm1 = fibMm2; fibMm2 = fibM - fibMm1; offset = i;
        } else if (arr[i] > target) {
            fibM = fibMm2; fibMm1 -= fibMm2; fibMm2 = fibM - fibMm1;
        } else return i;
    }
    if (fibMm1 && offset + 1 < n && arr[offset + 1] == target) return offset + 1;
    return -1;
}`,
      java: `public static int fibonacciSearch(int[] arr, int target) {
    int n = arr.length;
    int fibMm2 = 0, fibMm1 = 1, fibM = 1;
    while (fibM < n) { fibMm2 = fibMm1; fibMm1 = fibM; fibM = fibMm2 + fibMm1; }
    int offset = -1;
    while (fibM > 1) {
        int i = Math.min(offset + fibMm2, n - 1);
        if (arr[i] < target) {
            fibM = fibMm1; fibMm1 = fibMm2; fibMm2 = fibM - fibMm1; offset = i;
        } else if (arr[i] > target) {
            fibM = fibMm2; fibMm1 -= fibMm2; fibMm2 = fibM - fibMm1;
        } else return i;
    }
    if (fibMm1 != 0 && offset + 1 < n && arr[offset + 1] == target) return offset + 1;
    return -1;
}`,
    },
    useCases: [
      'Hardware architectures without fast hardware division instructions.',
      'Non-uniform access cache architectures with golden-ratio locality.',
    ],
  },
};
