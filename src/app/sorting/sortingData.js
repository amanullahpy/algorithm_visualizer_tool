import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateHeapSortSteps,
  generateCountingSortSteps,
  generateRadixSortSteps,
  generateBucketSortSteps,
  generateShellSortSteps,
  generateTimSortSteps,
  generateCombSortSteps,
  generateCocktailShakerSortSteps,
  generateGnomeSortSteps,
  generateCycleSortSteps,
  generatePigeonholeSortSteps,
  generateTreeSortSteps,
  generateStrandSortSteps,
  generatePancakeSortSteps,
  generateStoogeSortSteps,
  generateIntroSortSteps,
} from '@/engine/algorithms/sorting';

export const SORTING_ALGORITHMS = {
  bubble_sort: {
    title: 'Bubble Sort',
    algorithmKey: 'bubble_sort',
    generator: generateBubbleSortSteps,
    description:
      'Bubble Sort repeatedly compares adjacent elements and swaps them if they are in the wrong order. Higher values bubble up to the end of the array in successive passes.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'Best case occurs when array is already sorted (early break optimization). Average and worst case require n*(n-1)/2 comparisons.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting algorithm requiring only a few pointer and swap variables.',
      },
    },
    pseudocode: [
      'procedure bubbleSort(A):',
      '  n = length(A)',
      '  for i = 0 to n - 2:',
      '    swapped = false',
      '    for j = 0 to n - i - 2:',
      '      if A[j] > A[j + 1]:',
      '        swap(A[j], A[j + 1]); swapped = true',
      '    end for',
      '    mark A[n - 1 - i] as sorted',
      '    if not swapped: break',
      '  return A',
    ],
    implementations: {
      javascript: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}`,
      python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`,
      cpp: `void bubbleSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; ++j) {
            if (arr[j] > arr[j + 1]) {
                std::swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      java: `public static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
    },
    useCases: [
      'Educational introduction to comparison-based sorting mechanics.',
      'Checking if an array is already sorted in O(n) time.',
      'Very small datasets where code simplicity outweighs efficiency.',
    ],
  },

  selection_sort: {
    title: 'Selection Sort',
    algorithmKey: 'selection_sort',
    generator: generateSelectionSortSteps,
    description:
      'Selection Sort divides the list into a sorted prefix and an unsorted suffix. It repeatedly scans the unsorted portion to find the minimum element and swaps it into place.',
    complexity: {
      time: {
        best: 'O(n²)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'Always performs n*(n-1)/2 comparisons regardless of initial array arrangement.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Operates in-place with minimal constant memory.',
      },
    },
    pseudocode: [
      'procedure selectionSort(A):',
      '  n = length(A)',
      '  for i = 0 to n - 2:',
      '    minIdx = i',
      '    for j = i + 1 to n - 1:',
      '      if A[j] < A[minIdx]: minIdx = j',
      '    end for',
      '    if minIdx != i: swap(A[i], A[minIdx])',
      '    mark A[i] as sorted',
      '  return A',
    ],
    implementations: {
      javascript: `function selectionSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }
  return arr;
}`,
      python: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`,
      cpp: `void selectionSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx != i) std::swap(arr[i], arr[minIdx]);
    }
}`,
      java: `public static void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}`,
    },
    useCases: [
      'Systems where flash memory writes are expensive (minimizes total swap writes to O(n)).',
      'Small datasets where overhead of complex algorithms is unwarranted.',
    ],
  },

  insertion_sort: {
    title: 'Insertion Sort',
    algorithmKey: 'insertion_sort',
    generator: generateInsertionSortSteps,
    description:
      'Insertion Sort builds the final sorted array one item at a time. It consumes one element from the input and shifts greater elements in the sorted prefix to insert it.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'O(n) on already sorted lists with zero inner loop shifts. Worst case O(n²) when reverse sorted.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting requiring only key storage.',
      },
    },
    pseudocode: [
      'procedure insertionSort(A):',
      '  mark A[0] as initially sorted',
      '  for i = 1 to n - 1:',
      '    key = A[i]; j = i - 1',
      '    while j >= 0 and A[j] > key:',
      '      A[j + 1] = A[j]; j--',
      '    A[j + 1] = key',
      '    mark A[0..i] as sorted',
      '  end for',
      '  return A',
    ],
    implementations: {
      javascript: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
      python: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
      cpp: `void insertionSort(std::vector<int>& arr) {
    for (size_t i = 1; i < arr.size(); ++i) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            --j;
        }
        arr[j + 1] = key;
    }
}`,
      java: `public static void insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
    },
    useCases: [
      'Online sorting where data streams continuously item by item.',
      'Small arrays (often used as base case in hybrid algorithms like Timsort and introsort).',
      'Nearly sorted arrays where few elements are out of position.',
    ],
  },

  merge_sort: {
    title: 'Merge Sort',
    algorithmKey: 'merge_sort',
    generator: generateMergeSortSteps,
    description:
      'Merge Sort is a stable, divide-and-conquer algorithm. It recursively divides the array into halves until singletons remain, then merges sorted subarrays back together in linear time.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        explanation: 'Consistent log(n) divide levels each taking O(n) linear merge work.',
      },
      space: {
        worst: 'O(n)',
        explanation: 'Requires auxiliary space proportional to array size for temporary merge buffers.',
      },
    },
    pseudocode: [
      'procedure mergeSort(A, left, right):',
      '  if left >= right: return',
      '  mid = floor((left + right) / 2)',
      '  split into A[left..mid] & A[mid+1..right]',
      '  mergeSort(A, left, mid); mergeSort(A, mid + 1, right)',
      '  merge(left, mid, right):',
      '    compare left[i] and right[j]',
      '    place smaller into merged A[k]',
      '    copy remaining elements',
      '  return A',
    ],
    implementations: {
      javascript: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i)).concat(right.slice(j));
}`,
      python: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:] + right[j:]`,
      cpp: `void merge(std::vector<int>& arr, int l, int m, int r) {
    std::vector<int> left(arr.begin() + l, arr.begin() + m + 1);
    std::vector<int> right(arr.begin() + m + 1, arr.begin() + r + 1);
    int i = 0, j = 0, k = l;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) arr[k++] = left[i++];
        else arr[k++] = right[j++];
    }
    while (i < left.size()) arr[k++] = left[i++];
    while (j < right.size()) arr[k++] = right[j++];
}`,
      java: `public static void mergeSort(int[] arr, int l, int r) {
    if (l < r) {
        int m = l + (r - l) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        merge(arr, l, m, r);
    }
}`,
    },
    useCases: [
      'External sorting when dataset exceeds main memory and resides on disk.',
      'Sorting linked lists where node pointers can be rearranged without extra memory.',
      'Applications requiring guaranteed O(n log n) performance with stability.',
    ],
  },

  quicksort: {
    title: 'Quicksort',
    algorithmKey: 'quicksort',
    generator: generateQuickSortSteps,
    description:
      'Quicksort is an efficient divide-and-conquer algorithm. It selects a pivot, partitions the array around the pivot so smaller elements precede it and larger follow it, then recurses.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n²)',
        explanation: 'Worst case O(n²) occurs when pivot divides array unbalancedly (e.g. smallest/largest element repeatedly). Average case is O(n log n) with low constant factors.',
      },
      space: {
        worst: 'O(log n)',
        explanation: 'Stack memory required for recursive call frames.',
      },
    },
    pseudocode: [
      'procedure quickSort(A, low, high):',
      '  if low >= high: return',
      '  pivot = A[high]',
      '  i = low - 1',
      '  for j = low to high - 1:',
      '    if A[j] <= pivot: i++; swap(A[i], A[j])',
      '  end for',
      '  swap(A[i + 1], A[high]) // place pivot',
      '  quickSort(A, low, pivotIdx - 1)',
      '  quickSort(A, pivotIdx + 1, high)',
    ],
    implementations: {
      javascript: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const pIdx = partition(arr, low, high);
    quickSort(arr, low, pIdx - 1);
    quickSort(arr, pIdx + 1, high);
  }
  return arr;
}

function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
      python: `def quick_sort(arr, low=0, high=None):
    if high is None: high = len(arr) - 1
    if low < high:
        p = partition(arr, low, high)
        quick_sort(arr, low, p - 1)
        quick_sort(arr, p + 1, high)
    return arr

def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1`,
      cpp: `int partition(std::vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; ++j) {
        if (arr[j] <= pivot) {
            ++i;
            std::swap(arr[i], arr[j]);
        }
    }
    std::swap(arr[i + 1], arr[high]);
    return i + 1;
}`,
      java: `public static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
    },
    useCases: [
      'Standard library sorting (C qsort, C++ std::sort, Java Arrays.sort for primitives).',
      'High-performance general-purpose internal memory sorting.',
      'Hardware cache-friendly memory access patterns.',
    ],
  },

  heap_sort: {
    title: 'Heap Sort',
    algorithmKey: 'heap_sort',
    generator: generateHeapSortSteps,
    description:
      'Heap Sort converts the array into a max-heap binary tree structure. It repeatedly extracts the root element (current maximum) to the sorted suffix and heapifies the remaining items.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        explanation: 'Building heap takes O(n), followed by n-1 extractions each taking O(log n) heapify operations.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'Completely in-place with zero recursive call stack required in iterative formulation.',
      },
    },
    pseudocode: [
      'procedure heapSort(A):',
      '  buildMaxHeap(A) from floor(n/2)-1 down to 0',
      '  heapify(root):',
      '    compare left child with root',
      '    compare right child with current largest',
      '    if largest != root: swap and heapify child',
      '  for i = n - 1 down to 1:',
      '    swap(A[0], A[i]) // extract max to end',
      '    heapify(0) on heap of size i',
      '  return A',
    ],
    implementations: {
      javascript: `function heapSort(arr) {
  const n = arr.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(arr, n, i);
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(arr, i, 0);
  }
  return arr;
}

function heapify(arr, n, i) {
  let largest = i;
  const l = 2 * i + 1, r = 2 * i + 2;
  if (l < n && arr[l] > arr[largest]) largest = l;
  if (r < n && arr[r] > arr[largest]) largest = r;
  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    heapify(arr, n, largest);
  }
}`,
      python: `def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)
    for i in range(n - 1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]
        heapify(arr, i, 0)
    return arr`,
      cpp: `void heapSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int i = n / 2 - 1; i >= 0; --i) heapify(arr, n, i);
    for (int i = n - 1; i > 0; --i) {
        std::swap(arr[0], arr[i]);
        heapify(arr, i, 0);
    }
}`,
      java: `public static void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i);
    for (int i = n - 1; i > 0; i--) {
        int temp = arr[0]; arr[0] = arr[i]; arr[i] = temp;
        heapify(arr, i, 0);
    }
}`,
    },
    useCases: [
      'Embedded and mission-critical systems where O(n log n) worst-case time is mandatory without O(n) space.',
      'Finding the top k largest or smallest items in a dataset.',
      'Operating system scheduling priority queues.',
    ],
  },

  counting_sort: {
    title: 'Counting Sort',
    algorithmKey: 'counting_sort',
    generator: generateCountingSortSteps,
    description:
      'Counting Sort is a non-comparison integer sorting algorithm. It tallies the frequency of each distinct value and calculates cumulative indices for stable output placement in O(n + k) time.',
    complexity: {
      time: {
        best: 'O(n + k)',
        average: 'O(n + k)',
        worst: 'O(n + k)',
        explanation: 'Linear time dependent on input size n and integer key range k = max - min + 1.',
      },
      space: {
        worst: 'O(n + k)',
        explanation: 'Requires count array of size k and output array of size n.',
      },
    },
    pseudocode: [
      'procedure countingSort(A):',
      '  find min and max in A; range = max - min + 1',
      '  count = array of zeros of size range',
      '  for each x in A: count[x - min]++',
      '  compute prefix sums in count array',
      '  for i = n - 1 down to 0: // stable right-to-left',
      '    place A[i] into output[--count[A[i] - min]]',
      '  copy output array back to A',
      '  return A',
      'end procedure',
    ],
    implementations: {
      javascript: `function countingSort(arr) {
  if (arr.length <= 1) return arr;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min + 1;
  const count = new Array(range).fill(0);
  const output = new Array(arr.length);
  for (const num of arr) count[num - min]++;
  for (let i = 1; i < range; i++) count[i] += count[i - 1];
  for (let i = arr.length - 1; i >= 0; i--) {
    output[--count[arr[i] - min]] = arr[i];
  }
  for (let i = 0; i < arr.length; i++) arr[i] = output[i];
  return arr;
}`,
      python: `def counting_sort(arr):
    if len(arr) <= 1: return arr
    min_v, max_v = min(arr), max(arr)
    k = max_v - min_v + 1
    count = [0] * k
    output = [0] * len(arr)
    for x in arr: count[x - min_v] += 1
    for i in range(1, k): count[i] += count[i - 1]
    for x in reversed(arr):
        count[x - min_v] -= 1
        output[count[x - min_v]] = x
    return output`,
      cpp: `void countingSort(std::vector<int>& arr) {
    if (arr.size() <= 1) return;
    int minVal = *std::min_element(arr.begin(), arr.end());
    int maxVal = *std::max_element(arr.begin(), arr.end());
    int range = maxVal - minVal + 1;
    std::vector<int> count(range, 0), output(arr.size());
    for (int x : arr) count[x - minVal]++;
    for (int i = 1; i < range; ++i) count[i] += count[i - 1];
    for (int i = arr.size() - 1; i >= 0; --i) {
        output[--count[arr[i] - minVal]] = arr[i];
    }
    arr = output;
}`,
      java: `public static void countingSort(int[] arr) {
    if (arr.length <= 1) return;
    int min = Arrays.stream(arr).min().getAsInt();
    int max = Arrays.stream(arr).max().getAsInt();
    int range = max - min + 1;
    int[] count = new int[range];
    int[] output = new int[arr.length];
    for (int x : arr) count[x - min]++;
    for (int i = 1; i < range; i++) count[i] += count[i - 1];
    for (int i = arr.length - 1; i >= 0; i--) {
        output[--count[arr[i] - min]] = arr[i];
    }
    System.arraycopy(output, 0, arr, 0, arr.length);
}`,
    },
    useCases: [
      'Sorting integers within a bounded small range.',
      'Subroutine in Radix Sort.',
      'Census data, age distributions, exam grades.',
    ],
  },

  radix_sort: {
    title: 'Radix Sort',
    algorithmKey: 'radix_sort',
    generator: generateRadixSortSteps,
    description:
      'Radix Sort processes keys digit-by-digit from least significant digit (LSD) to most significant digit using a stable subroutine, achieving linear O(d * (n + b)) runtime without element comparisons.',
    complexity: {
      time: {
        best: 'O(d · (n + k))',
        average: 'O(d · (n + k))',
        worst: 'O(d · (n + k))',
        explanation: 'Iterates through d digits, applying stable counting sort with base k = 10 on each pass.',
      },
      space: {
        worst: 'O(n + k)',
        explanation: 'Bucket buffers and auxiliary arrays for digit passes.',
      },
    },
    pseudocode: [
      'procedure radixSort(A):',
      '  find maximum value in A',
      '  exp = 1 // start with least significant digit',
      '  while max / exp > 0:',
      '    distribute elements into 10 buckets by digit (A[i]/exp)%10',
      '    collect elements back from buckets in stable order',
      '    exp *= 10 // move to next digit place',
      '  return A',
      'end while',
      'return A',
    ],
    implementations: {
      javascript: `function radixSort(arr) {
  if (arr.length <= 1) return arr;
  const max = Math.max(...arr);
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    countingSortByDigit(arr, exp);
  }
  return arr;
}

function countingSortByDigit(arr, exp) {
  const output = new Array(arr.length);
  const count = new Array(10).fill(0);
  for (const num of arr) count[Math.floor(num / exp) % 10]++;
  for (let i = 1; i < 10; i++) count[i] += count[i - 1];
  for (let i = arr.length - 1; i >= 0; i--) {
    const digit = Math.floor(arr[i] / exp) % 10;
    output[--count[digit]] = arr[i];
  }
  for (let i = 0; i < arr.length; i++) arr[i] = output[i];
}`,
      python: `def radix_sort(arr):
    if len(arr) <= 1: return arr
    max_val = max(arr)
    exp = 1
    while max_val // exp > 0:
        counting_sort_by_digit(arr, exp)
        exp *= 10
    return arr`,
      cpp: `void radixSort(std::vector<int>& arr) {
    if (arr.size() <= 1) return;
    int maxVal = *std::max_element(arr.begin(), arr.end());
    for (int exp = 1; maxVal / exp > 0; exp *= 10) {
        countingSortByDigit(arr, exp);
    }
}`,
      java: `public static void radixSort(int[] arr) {
    if (arr.length <= 1) return;
    int max = Arrays.stream(arr).max().getAsInt();
    for (int exp = 1; max / exp > 0; exp *= 10) {
        countingSortByDigit(arr, exp);
    }
}`,
    },
    useCases: [
      'Sorting fixed-width identifiers (phone numbers, postal codes, IP addresses).',
      'High-throughput integer sorting when keys fit in standard register bit widths.',
    ],
  },

  bucket_sort: {
    title: 'Bucket Sort',
    algorithmKey: 'bucket_sort',
    generator: generateBucketSortSteps,
    description:
      'Bucket Sort distributes elements uniformly into a collection of ordered buckets, sorts each bucket individually using an auxiliary sort, and concatenates the buckets in sequence.',
    complexity: {
      time: {
        best: 'O(n + k)',
        average: 'O(n + k)',
        worst: 'O(n²)',
        explanation: 'Linear average time when inputs are uniformly distributed. Worst case O(n²) when all elements cluster into a single bucket.',
      },
      space: {
        worst: 'O(n + k)',
        explanation: 'Allocates k bucket arrays holding n total elements.',
      },
    },
    pseudocode: [
      'procedure bucketSort(A):',
      '  find min and max; create k empty buckets',
      '  for each x in A:',
      '    compute bucketIndex = floor((x - min) / range * (k - 1))',
      '    insert x into bucket[bucketIndex]',
      '  for each bucket:',
      '    sort bucket individually using insertion sort',
      '  concatenate all buckets sequentially back into A',
      '  return A',
      'end procedure',
    ],
    implementations: {
      javascript: `function bucketSort(arr, bucketCount = 5) {
  if (arr.length <= 1) return arr;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min || 1;
  const buckets = Array.from({ length: bucketCount }, () => []);
  for (const num of arr) {
    const idx = Math.min(bucketCount - 1, Math.floor(((num - min) / range) * bucketCount));
    buckets[idx].push(num);
  }
  const result = [];
  for (const bucket of buckets) {
    bucket.sort((a, b) => a - b);
    result.push(...bucket);
  }
  return result;
}`,
      python: `def bucket_sort(arr, k=5):
    if len(arr) <= 1: return arr
    min_v, max_v = min(arr), max(arr)
    rg = max_v - min_v or 1
    buckets = [[] for _ in range(k)]
    for x in arr:
        idx = min(k - 1, int(((x - min_v) / rg) * k))
        buckets[idx].append(x)
    res = []
    for b in buckets:
        res.extend(sorted(b))
    return res`,
      cpp: `void bucketSort(std::vector<float>& arr) {
    int n = arr.size();
    if (n <= 1) return;
    std::vector<std::vector<float>> b(n);
    for (int i = 0; i < n; i++) {
        int bi = n * arr[i];
        b[bi].push_back(arr[i]);
    }
    for (int i = 0; i < n; i++) std::sort(b[i].begin(), b[i].end());
    int idx = 0;
    for (int i = 0; i < n; i++)
        for (float x : b[i]) arr[idx++] = x;
}`,
      java: `public static void bucketSort(float[] arr) {
    int n = arr.length;
    if (n <= 1) return;
    List<Float>[] buckets = new List[n];
    for (int i = 0; i < n; i++) buckets[i] = new ArrayList<>();
    for (float v : arr) buckets[(int)(n * v)].add(v);
    for (List<Float> b : buckets) Collections.sort(b);
    int idx = 0;
    for (List<Float> b : buckets) for (float v : b) arr[idx++] = v;
}`,
    },
    useCases: [
      'Uniformly distributed floating-point numbers in range [0, 1).',
      'Geographical coordinates and normalized sensor telemetry.',
    ],
  },

  shell_sort: {
    title: 'Shell Sort',
    algorithmKey: 'shell_sort',
    generator: generateShellSortSteps,
    description:
      'Shell Sort improves upon Insertion Sort by comparing elements separated by a decreasing gap. Distant sub-arrays are sorted first, reducing inversions rapidly before completing with a near-linear gap-1 pass.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n^(4/3))',
        worst: 'O(n²)',
        explanation: 'Ciura gap sequence achieves ~O(n^(4/3)) average. Worst case depends on gap sequence.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting algorithm requiring only a few stride tracking variables.',
      },
    },
    pseudocode: [
      'procedure shellSort(A):',
      '  gaps = [701, 301, 132, 57, 23, 10, 4, 1]',
      '  for gap in gaps:',
      '    for i = gap to n - 1:',
      '      temp = A[i]; j = i',
      '      while j >= gap and A[j - gap] > temp:',
      '        A[j] = A[j - gap]; j = j - gap',
      '      A[j] = temp',
      '  return A',
    ],
    implementations: {
      javascript: `function shellSort(arr) {
  const n = arr.length;
  const gaps = [701, 301, 132, 57, 23, 10, 4, 1];
  for (const gap of gaps) {
    if (gap >= n) continue;
    for (let i = gap; i < n; i++) {
      const temp = arr[i];
      let j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap];
        j -= gap;
      }
      arr[j] = temp;
    }
  }
  return arr;
}`,
      python: `def shell_sort(arr):
    n = len(arr)
    gaps = [701, 301, 132, 57, 23, 10, 4, 1]
    for gap in gaps:
        if gap >= n:
            continue
        for i in range(gap, n):
            temp = arr[i]
            j = i
            while j >= gap and arr[j - gap] > temp:
                arr[j] = arr[j - gap]
                j -= gap
            arr[j] = temp
    return arr`,
      cpp: `void shellSort(std::vector<int>& arr) {
    int n = arr.size();
    int gaps[] = {701, 301, 132, 57, 23, 10, 4, 1};
    for (int gap : gaps) {
        if (gap >= n) continue;
        for (int i = gap; i < n; i++) {
            int temp = arr[i], j = i;
            while (j >= gap && arr[j - gap] > temp) {
                arr[j] = arr[j - gap];
                j -= gap;
            }
            arr[j] = temp;
        }
    }
}`,
      java: `public static void shellSort(int[] arr) {
    int n = arr.length;
    int[] gaps = {701, 301, 132, 57, 23, 10, 4, 1};
    for (int gap : gaps) {
        if (gap >= n) continue;
        for (int i = gap; i < n; i++) {
            int temp = arr[i], j = i;
            while (j >= gap && arr[j - gap] > temp) {
                arr[j] = arr[j - gap];
                j -= gap;
            }
            arr[j] = temp;
        }
    }
}`,
    },
    useCases: [
      'Embedded systems where stack memory is severely limited.',
      'Medium-sized arrays needing faster sort than insertion sort without recursion.',
    ],
  },

  tim_sort: {
    title: 'TimSort',
    algorithmKey: 'tim_sort',
    generator: generateTimSortSteps,
    description:
      'TimSort is a high-performance adaptive hybrid derived from Merge Sort and Insertion Sort. It detects natural monotonic runs in real-world data, extends short runs via binary insertion sort, and collapses runs on a balanced stack.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        explanation: 'Linear time on already sorted or partially sorted data; strictly bounded by O(n log n) in all cases.',
      },
      space: {
        worst: 'O(n)',
        explanation: 'Requires auxiliary buffer memory for run merging.',
      },
    },
    pseudocode: [
      'procedure timSort(A):',
      '  minRun = calculateMinRun(length(A))',
      '  for each run in A:',
      '    if length(run) < minRun: binaryInsertionSort(run, minRun)',
      '    push run onto runStack',
      '    collapseStackInvariants()',
      '  forceMergeRemaining(runStack)',
      '  return A',
    ],
    implementations: {
      javascript: `function timSort(arr) {
  // Built into modern V8 as Array.prototype.sort()
  return arr.slice().sort((a, b) => a - b);
}`,
      python: `def tim_sort(arr):
    # Built into Python as list.sort() and sorted()
    return sorted(arr)`,
      cpp: `// C++ standard uses std::stable_sort which implements hybrid merge sort
#include <algorithm>
void timSort(std::vector<int>& arr) {
    std::stable_sort(arr.begin(), arr.end());
}`,
      java: `// Java Collections.sort and Arrays.sort(Object[]) use TimSort internally
import java.util.Arrays;
public static void timSort(Integer[] arr) {
    Arrays.sort(arr);
}`,
    },
    useCases: [
      'Standard library sorting in Python, Java, and Android.',
      'Real-world data containing pre-existing monotonic segments.',
    ],
  },

  comb_sort: {
    title: 'Comb Sort',
    algorithmKey: 'comb_sort',
    generator: generateCombSortSteps,
    description:
      'Comb Sort enhances Bubble Sort by eliminating "turtles" (small values near the end of the array) using an initial large gap reduced by a factor of 1.3 on each pass, applying the Comb Sort 11 rule.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n²)',
        explanation: 'Empirically O(n log n) average. Degenerates to O(n²) on specific adversarial permutations.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting algorithm with O(1) memory.',
      },
    },
    pseudocode: [
      'procedure combSort(A):',
      '  gap = length(A); shrink = 1.3; swapped = true',
      '  while gap > 1 or swapped:',
      '    gap = floor(gap / shrink)',
      '    if gap < 1: gap = 1',
      '    if gap == 9 or gap == 10: gap = 11',
      '    swapped = false',
      '    for i = 0 to n - gap - 1:',
      '      if A[i] > A[i + gap]: swap(A[i], A[i + gap]); swapped = true',
      '  return A',
    ],
    implementations: {
      javascript: `function combSort(arr) {
  let gap = arr.length;
  let swapped = true;
  while (gap > 1 || swapped) {
    gap = Math.floor(gap / 1.3);
    if (gap < 1) gap = 1;
    if (gap === 9 || gap === 10) gap = 11;
    swapped = false;
    for (let i = 0; i + gap < arr.length; i++) {
      if (arr[i] > arr[i + gap]) {
        [arr[i], arr[i + gap]] = [arr[i + gap], arr[i]];
        swapped = true;
      }
    }
  }
  return arr;
}`,
      python: `def comb_sort(arr):
    gap = len(arr)
    swapped = True
    while gap > 1 or swapped:
        gap = int(gap / 1.3)
        if gap < 1: gap = 1
        if gap in (9, 10): gap = 11
        swapped = False
        for i in range(len(arr) - gap):
            if arr[i] > arr[i + gap]:
                arr[i], arr[i + gap] = arr[i + gap], arr[i]
                swapped = True
    return arr`,
      cpp: `void combSort(std::vector<int>& arr) {
    int gap = arr.size();
    bool swapped = true;
    while (gap > 1 || swapped) {
        gap = int(gap / 1.3);
        if (gap < 1) gap = 1;
        if (gap == 9 || gap == 10) gap = 11;
        swapped = false;
        for (int i = 0; i + gap < arr.size(); i++) {
            if (arr[i] > arr[i + gap]) {
                std::swap(arr[i], arr[i + gap]);
                swapped = true;
            }
        }
    }
}`,
      java: `public static void combSort(int[] arr) {
    int gap = arr.length;
    boolean swapped = true;
    while (gap > 1 || swapped) {
        gap = (int)(gap / 1.3);
        if (gap < 1) gap = 1;
        if (gap == 9 || gap == 10) gap = 11;
        swapped = false;
        for (int i = 0; i + gap < arr.length; i++) {
            if (arr[i] > arr[i + gap]) {
                int tmp = arr[i]; arr[i] = arr[i + gap]; arr[i + gap] = tmp;
                swapped = true;
            }
        }
    }
}`,
    },
    useCases: [
      'Graphics microcode and CAD rendering pipelines.',
      'Lightweight sorting when quicksort stack memory is unavailable.',
    ],
  },

  cocktail_shaker_sort: {
    title: 'Cocktail Shaker Sort',
    algorithmKey: 'cocktail_shaker_sort',
    generator: generateCocktailShakerSortSteps,
    description:
      'Cocktail Shaker Sort traverses alternately in both directions: bubbling the maximum element forward to the right, then sinking the minimum element backward to the left.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'Linear time on sorted inputs via early break flag. O(n²) on average and worst-case inputs.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting requiring only boundary pointers.',
      },
    },
    pseudocode: [
      'procedure cocktailShakerSort(A):',
      '  start = 0, end = length(A) - 1, swapped = true',
      '  while swapped and start < end:',
      '    swapped = false',
      '    for i = start to end - 1: if A[i] > A[i+1]: swap(A[i], A[i+1]); swapped = true',
      '    end = end - 1',
      '    if not swapped: break',
      '    swapped = false',
      '    for i = end - 1 down to start: if A[i] > A[i+1]: swap(A[i], A[i+1]); swapped = true',
      '    start = start + 1',
      '  return A',
    ],
    implementations: {
      javascript: `function cocktailShakerSort(arr) {
  let start = 0, end = arr.length - 1, swapped = true;
  while (swapped && start < end) {
    swapped = false;
    for (let i = start; i < end; i++) {
      if (arr[i] > arr[i + 1]) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        swapped = true;
      }
    }
    end--;
    if (!swapped) break;
    swapped = false;
    for (let i = end - 1; i >= start; i--) {
      if (arr[i] > arr[i + 1]) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        swapped = true;
      }
    }
    start++;
  }
  return arr;
}`,
      python: `def cocktail_shaker_sort(arr):
    start, end, swapped = 0, len(arr) - 1, True
    while swapped and start < end:
        swapped = False
        for i in range(start, end):
            if arr[i] > arr[i + 1]:
                arr[i], arr[i + 1] = arr[i + 1], arr[i]
                swapped = True
        end -= 1
        if not swapped: break
        swapped = False
        for i in range(end - 1, start - 1, -1):
            if arr[i] > arr[i + 1]:
                arr[i], arr[i + 1] = arr[i + 1], arr[i]
                swapped = True
        start += 1
    return arr`,
      cpp: `void cocktailShakerSort(std::vector<int>& arr) {
    int start = 0, end = arr.size() - 1;
    bool swapped = true;
    while (swapped && start < end) {
        swapped = false;
        for (int i = start; i < end; i++) {
            if (arr[i] > arr[i + 1]) { std::swap(arr[i], arr[i + 1]); swapped = true; }
        }
        end--;
        if (!swapped) break;
        swapped = false;
        for (int i = end - 1; i >= start; i--) {
            if (arr[i] > arr[i + 1]) { std::swap(arr[i], arr[i + 1]); swapped = true; }
        }
        start++;
    }
}`,
      java: `public static void cocktailShakerSort(int[] arr) {
    int start = 0, end = arr.length - 1;
    boolean swapped = true;
    while (swapped && start < end) {
        swapped = false;
        for (int i = start; i < end; i++) {
            if (arr[i] > arr[i + 1]) { int t = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = t; swapped = true; }
        }
        end--;
        if (!swapped) break;
        swapped = false;
        for (int i = end - 1; i >= start; i--) {
            if (arr[i] > arr[i + 1]) { int t = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = t; swapped = true; }
        }
        start++;
    }
}`,
    },
    useCases: [
      'Arrays where small values cluster near the end.',
      'Algorithm education demonstrating bidirectional traversal.',
    ],
  },

  gnome_sort: {
    title: 'Gnome Sort',
    algorithmKey: 'gnome_sort',
    generator: generateGnomeSortSteps,
    description:
      'Gnome Sort steps forward through elements as long as they are sorted, but swaps adjacent items and steps backward upon detecting an inversion.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'O(n) on sorted arrays as pointer walks forward without stepping backward.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting requiring only a single position index.',
      },
    },
    pseudocode: [
      'procedure gnomeSort(A):',
      '  pos = 0',
      '  while pos < length(A):',
      '    if pos == 0 or A[pos] >= A[pos - 1]:',
      '      pos = pos + 1',
      '    else:',
      '      swap(A[pos], A[pos - 1])',
      '      pos = pos - 1',
      '  return A',
    ],
    implementations: {
      javascript: `function gnomeSort(arr) {
  let pos = 0;
  while (pos < arr.length) {
    if (pos === 0 || arr[pos] >= arr[pos - 1]) {
      pos++;
    } else {
      [arr[pos], arr[pos - 1]] = [arr[pos - 1], arr[pos]];
      pos--;
    }
  }
  return arr;
}`,
      python: `def gnome_sort(arr):
    pos = 0
    while pos < len(arr):
        if pos == 0 or arr[pos] >= arr[pos - 1]:
            pos += 1
        else:
            arr[pos], arr[pos - 1] = arr[pos - 1], arr[pos]
            pos -= 1
    return arr`,
      cpp: `void gnomeSort(std::vector<int>& arr) {
    int pos = 0;
    while (pos < arr.size()) {
        if (pos == 0 || arr[pos] >= arr[pos - 1]) {
            pos++;
        } else {
            std::swap(arr[pos], arr[pos - 1]);
            pos--;
        }
    }
}`,
      java: `public static void gnomeSort(int[] arr) {
    int pos = 0;
    while (pos < arr.length) {
        if (pos == 0 || arr[pos] >= arr[pos - 1]) {
            pos++;
        } else {
            int tmp = arr[pos]; arr[pos] = arr[pos - 1]; arr[pos - 1] = tmp;
            pos--;
        }
    }
}`,
    },
    useCases: [
      'Microcontrollers with ultra-constrained code memory.',
      'Small datasets or nearly sorted arrays.',
    ],
  },

  cycle_sort: {
    title: 'Cycle Sort',
    algorithmKey: 'cycle_sort',
    generator: generateCycleSortSteps,
    description:
      'Cycle Sort is theoretically optimal in terms of writes: it minimizes total memory writes to the original array (at most n - 1 writes) by decomposing the array permutation into cyclic orbits.',
    complexity: {
      time: {
        best: 'O(n²)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'Always O(n²) comparisons to calculate element target positions.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting with minimal writes.',
      },
    },
    pseudocode: [
      'procedure cycleSort(A):',
      '  for cycleStart = 0 to n - 2:',
      '    item = A[cycleStart]',
      '    pos = cycleStart + count(x in A[cycleStart+1..] < item)',
      '    if pos == cycleStart: continue',
      '    while item == A[pos]: pos = pos + 1',
      '    swap(item, A[pos])',
      '    while pos != cycleStart:',
      '      pos = cycleStart + count(x in A[cycleStart+1..] < item)',
      '      while item == A[pos]: pos = pos + 1',
      '      swap(item, A[pos])',
      '  return A',
    ],
    implementations: {
      javascript: `function cycleSort(arr) {
  const n = arr.length;
  for (let cycleStart = 0; cycleStart < n - 1; cycleStart++) {
    let item = arr[cycleStart];
    let pos = cycleStart;
    for (let i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
    if (pos === cycleStart) continue;
    while (item === arr[pos]) pos++;
    let tmp = arr[pos]; arr[pos] = item; item = tmp;
    while (pos !== cycleStart) {
      pos = cycleStart;
      for (let i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
      while (item === arr[pos]) pos++;
      tmp = arr[pos]; arr[pos] = item; item = tmp;
    }
  }
  return arr;
}`,
      python: `def cycle_sort(arr):
    n = len(arr)
    for cycle_start in range(n - 1):
        item = arr[cycle_start]
        pos = cycle_start
        for i in range(cycle_start + 1, n):
            if arr[i] < item: pos += 1
        if pos == cycle_start: continue
        while item == arr[pos]: pos += 1
        arr[pos], item = item, arr[pos]
        while pos != cycle_start:
            pos = cycle_start
            for i in range(cycle_start + 1, n):
                if arr[i] < item: pos += 1
            while item == arr[pos]: pos += 1
            arr[pos], item = item, arr[pos]
    return arr`,
      cpp: `void cycleSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int cycleStart = 0; cycleStart < n - 1; cycleStart++) {
        int item = arr[cycleStart], pos = cycleStart;
        for (int i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
        if (pos == cycleStart) continue;
        while (item == arr[pos]) pos++;
        std::swap(item, arr[pos]);
        while (pos != cycleStart) {
            pos = cycleStart;
            for (int i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
            while (item == arr[pos]) pos++;
            std::swap(item, arr[pos]);
        }
    }
}`,
      java: `public static void cycleSort(int[] arr) {
    int n = arr.length;
    for (int cycleStart = 0; cycleStart < n - 1; cycleStart++) {
        int item = arr[cycleStart], pos = cycleStart;
        for (int i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
        if (pos == cycleStart) continue;
        while (item == arr[pos]) pos++;
        int tmp = arr[pos]; arr[pos] = item; item = tmp;
        while (pos != cycleStart) {
            pos = cycleStart;
            for (int i = cycleStart + 1; i < n; i++) if (arr[i] < item) pos++;
            while (item == arr[pos]) pos++;
            tmp = arr[pos]; arr[pos] = item; item = tmp;
        }
    }
}`,
    },
    useCases: [
      'Flash memory and EEPROM where write cycles cause physical wear.',
      'Systems where write cost is exponentially higher than read cost.',
    ],
  },

  pigeonhole_sort: {
    title: 'Pigeonhole Sort',
    algorithmKey: 'pigeonhole_sort',
    generator: generatePigeonholeSortSteps,
    description:
      'Pigeonhole Sort sets up an array of discrete pigeonholes for each key in the range [min..max], distributes elements into the slots, and collects them linearly.',
    complexity: {
      time: {
        best: 'O(n + range)',
        average: 'O(n + range)',
        worst: 'O(n + range)',
        explanation: 'Linear time when range is proportional to n.',
      },
      space: {
        worst: 'O(range)',
        explanation: 'Requires range slots where range = max - min + 1.',
      },
    },
    pseudocode: [
      'procedure pigeonholeSort(A):',
      '  min = min(A), max = max(A)',
      '  range = max - min + 1',
      '  holes = array of range empty lists',
      '  for x in A: holes[x - min].append(x)',
      '  idx = 0',
      '  for hole in holes: for x in hole: A[idx++] = x',
      '  return A',
    ],
    implementations: {
      javascript: `function pigeonholeSort(arr) {
  if (arr.length <= 1) return arr;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min + 1;
  const holes = Array.from({ length: range }, () => []);
  for (const x of arr) holes[x - min].push(x);
  let idx = 0;
  for (const hole of holes) for (const x of hole) arr[idx++] = x;
  return arr;
}`,
      python: `def pigeonhole_sort(arr):
    if len(arr) <= 1: return arr
    mn, mx = min(arr), max(arr)
    rng = mx - mn + 1
    holes = [[] for _ in range(rng)]
    for x in arr: holes[x - mn].append(x)
    idx = 0
    for h in holes:
        for x in h:
            arr[idx] = x
            idx += 1
    return arr`,
      cpp: `void pigeonholeSort(std::vector<int>& arr) {
    if (arr.size() <= 1) return;
    int mn = *std::min_element(arr.begin(), arr.end());
    int mx = *std::max_element(arr.begin(), arr.end());
    int range = mx - mn + 1;
    std::vector<std::vector<int>> holes(range);
    for (int x : arr) holes[x - mn].push_back(x);
    int idx = 0;
    for (const auto& hole : holes) for (int x : hole) arr[idx++] = x;
}`,
      java: `public static void pigeonholeSort(int[] arr) {
    if (arr.length <= 1) return;
    int min = arr[0], max = arr[0];
    for (int x : arr) { if (x < min) min = x; if (x > max) max = x; }
    int range = max - min + 1;
    List<Integer>[] holes = new List[range];
    for (int i = 0; i < range; i++) holes[i] = new ArrayList<>();
    for (int x : arr) holes[x - min].add(x);
    int idx = 0;
    for (List<Integer> hole : holes) for (int x : hole) arr[idx++] = x;
}`,
    },
    useCases: [
      'Bounded integer ranges (e.g., student grades, sensor telemetry).',
      'Small key spreads where range is comparable to array length.',
    ],
  },

  tree_sort: {
    title: 'Tree Sort',
    algorithmKey: 'tree_sort',
    generator: generateTreeSortSteps,
    description:
      'Tree Sort builds a Binary Search Tree (BST) from the elements and performs an In-Order traversal (Left-Root-Right) to emit elements in sorted ascending order.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n²)',
        explanation: 'Average O(n log n) insertion. Degenerates to O(n²) if tree becomes skewed on already-sorted input without balancing.',
      },
      space: {
        worst: 'O(n)',
        explanation: 'Requires O(n) memory for BST node pointers.',
      },
    },
    pseudocode: [
      'procedure treeSort(A):',
      '  root = null',
      '  for x in A: root = insertBST(root, x)',
      '  idx = 0',
      '  inOrder(root): emit into A[idx++]',
      '  return A',
    ],
    implementations: {
      javascript: `class Node {
  constructor(val) { this.val = val; this.left = null; this.right = null; }
}
function treeSort(arr) {
  function insert(root, val) {
    if (!root) return new Node(val);
    if (val < root.val) root.left = insert(root.left, val);
    else root.right = insert(root.right, val);
    return root;
  }
  let root = null;
  for (const v of arr) root = insert(root, v);
  let idx = 0;
  function inOrder(n) {
    if (!n) return;
    inOrder(n.left);
    arr[idx++] = n.val;
    inOrder(n.right);
  }
  inOrder(root);
  return arr;
}`,
      python: `class Node:
    def __init__(self, val):
        self.val = val; self.left = None; self.right = None

def tree_sort(arr):
    def insert(root, val):
        if not root: return Node(val)
        if val < root.val: root.left = insert(root.left, val)
        else: root.right = insert(root.right, val)
        return root
    root = None
    for v in arr: root = insert(root, v)
    idx = 0
    def in_order(n):
        nonlocal idx
        if not n: return
        in_order(n.left); arr[idx] = n.val; idx += 1; in_order(n.right)
    in_order(root)
    return arr`,
      cpp: `struct Node { int val; Node *left = nullptr, *right = nullptr; Node(int v) : val(v) {} };
Node* insert(Node* root, int val) {
    if (!root) return new Node(val);
    if (val < root->val) root->left = insert(root->left, val);
    else root->right = insert(root->right, val);
    return root;
}
void inOrder(Node* root, std::vector<int>& arr, int& idx) {
    if (!root) return;
    inOrder(root->left, arr, idx);
    arr[idx++] = root->val;
    inOrder(root->right, arr, idx);
}
void treeSort(std::vector<int>& arr) {
    Node* root = nullptr;
    for (int v : arr) root = insert(root, v);
    int idx = 0;
    inOrder(root, arr, idx);
}`,
      java: `class Node { int val; Node left, right; Node(int v) { val = v; } }
public static void treeSort(int[] arr) {
    Node root = null;
    for (int v : arr) root = insert(root, v);
    int[] idx = {0};
    inOrder(root, arr, idx);
}`,
    },
    useCases: [
      'Online streaming datasets where elements are continuously searched and inserted.',
      'Building database index trees from sequential input.',
    ],
  },

  strand_sort: {
    title: 'Strand Sort',
    algorithmKey: 'strand_sort',
    generator: generateStrandSortSteps,
    description:
      'Strand Sort repeatedly extracts sorted sub-sequences ("strands") from an unsorted pool and merges them into an accumulating output list.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'Linear O(n) on pre-sorted data. O(n²) on reverse-sorted inputs.',
      },
      space: {
        worst: 'O(n)',
        explanation: 'Requires auxiliary list storage for strand and output lists.',
      },
    },
    pseudocode: [
      'procedure strandSort(A):',
      '  output = []',
      '  while length(A) > 0:',
      '    strand = [popFront(A)]',
      '    for each item in A:',
      '      if item >= last(strand): strand.append(item); remove item from A',
      '    output = merge(output, strand)',
      '  return output',
    ],
    implementations: {
      javascript: `function strandSort(arr) {
  let pool = [...arr];
  let output = [];
  while (pool.length > 0) {
    let strand = [pool.shift()];
    let remaining = [];
    for (const item of pool) {
      if (item >= strand[strand.length - 1]) strand.push(item);
      else remaining.push(item);
    }
    pool = remaining;
    output = merge(output, strand);
  }
  return output;
  function merge(a, b) {
    const res = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) res.push(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.length) res.push(a[i++]);
    while (j < b.length) res.push(b[j++]);
    return res;
  }
}`,
      python: `def strand_sort(arr):
    pool = list(arr)
    output = []
    while pool:
        strand = [pool.pop(0)]
        remaining = []
        for x in pool:
            if x >= strand[-1]: strand.append(x)
            else: remaining.append(x)
        pool = remaining
        output = merge(output, strand)
    return output

def merge(a, b):
    res, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]: res.append(a[i]); i += 1
        else: res.append(b[j]); j += 1
    return res + a[i:] + b[j:]`,
      cpp: `// Highly natural for std::list due to O(1) node splicing
#include <list>
std::list<int> strandSort(std::list<int>& pool) {
    std::list<int> output;
    while (!pool.empty()) {
        std::list<int> strand;
        strand.push_back(pool.front());
        pool.pop_front();
        for (auto it = pool.begin(); it != pool.end(); ) {
            if (*it >= strand.back()) {
                strand.push_back(*it);
                it = pool.erase(it);
            } else ++it;
        }
        output.merge(strand);
    }
    return output;
}`,
      java: `public static LinkedList<Integer> strandSort(LinkedList<Integer> pool) {
    LinkedList<Integer> output = new LinkedList<>();
    while (!pool.isEmpty()) {
        LinkedList<Integer> strand = new LinkedList<>();
        strand.add(pool.pollFirst());
        Iterator<Integer> it = pool.iterator();
        while (it.hasNext()) {
            int v = it.next();
            if (v >= strand.getLast()) { strand.add(v); it.remove(); }
        }
        output = merge(output, strand);
    }
    return output;
}`,
    },
    useCases: [
      'Sorting data naturally organized as singly or doubly linked lists.',
      'Partially sorted inputs with long monotonic sequences.',
    ],
  },

  pancake_sort: {
    title: 'Pancake Sort',
    algorithmKey: 'pancake_sort',
    generator: generatePancakeSortSteps,
    description:
      'Pancake Sort sorts an array strictly through prefix reversals ("spatula flips"). It guarantees sorting in at most 2n - 3 prefix reversals.',
    complexity: {
      time: {
        best: 'O(n)',
        average: 'O(n²)',
        worst: 'O(n²)',
        explanation: 'At most 2n - 3 prefix flips, each reversal taking O(k) operations.',
      },
      space: {
        worst: 'O(1)',
        explanation: 'In-place sorting with prefix pointer reversal.',
      },
    },
    pseudocode: [
      'procedure pancakeSort(A):',
      '  for currSize = length(A) down to 2:',
      '    maxIdx = findMaxIndex(A[0..currSize - 1])',
      '    if maxIdx != currSize - 1:',
      '      if maxIdx > 0: flipPrefix(A, maxIdx)',
      '      flipPrefix(A, currSize - 1)',
      '  return A',
    ],
    implementations: {
      javascript: `function pancakeSort(arr) {
  function flip(k) {
    let l = 0, r = k;
    while (l < r) { [arr[l], arr[r]] = [arr[r], arr[l]]; l++; r--; }
  }
  for (let currSize = arr.length; currSize > 1; currSize--) {
    let maxIdx = 0;
    for (let i = 1; i < currSize; i++) if (arr[i] > arr[maxIdx]) maxIdx = i;
    if (maxIdx !== currSize - 1) {
      if (maxIdx > 0) flip(maxIdx);
      flip(currSize - 1);
    }
  }
  return arr;
}`,
      python: `def pancake_sort(arr):
    def flip(k):
        arr[:k+1] = arr[:k+1][::-1]
    for curr_size in range(len(arr), 1, -1):
        max_idx = arr.index(max(arr[:curr_size]))
        if max_idx != curr_size - 1:
            if max_idx > 0: flip(max_idx)
            flip(curr_size - 1)
    return arr`,
      cpp: `void flip(std::vector<int>& arr, int k) {
    std::reverse(arr.begin(), arr.begin() + k + 1);
}
void pancakeSort(std::vector<int>& arr) {
    for (int currSize = arr.size(); currSize > 1; currSize--) {
        int maxIdx = std::max_element(arr.begin(), arr.begin() + currSize) - arr.begin();
        if (maxIdx != currSize - 1) {
            if (maxIdx > 0) flip(arr, maxIdx);
            flip(arr, currSize - 1);
        }
    }
}`,
      java: `public static void pancakeSort(int[] arr) {
    for (int currSize = arr.length; currSize > 1; currSize--) {
        int maxIdx = 0;
        for (int i = 1; i < currSize; i++) if (arr[i] > arr[maxIdx]) maxIdx = i;
        if (maxIdx != currSize - 1) {
            if (maxIdx > 0) flip(arr, maxIdx);
            flip(arr, currSize - 1);
        }
    }
}
static void flip(int[] arr, int k) {
    int l = 0, r = k;
    while (l < r) { int t = arr[l]; arr[l++] = arr[r]; arr[r--] = t; }
}`,
    },
    useCases: [
      'Comparative genomics and evolutionary synteny block rearrangements.',
      'Robotic actuators with single-spatula inversion mechanics.',
    ],
  },

  stooge_sort: {
    title: 'Stooge Sort',
    algorithmKey: 'stooge_sort',
    generator: generateStoogeSortSteps,
    description:
      'Stooge Sort is a recursive sorting algorithm with O(n^2.71) time complexity. It swaps endpoints if inverted, then recursively sorts the first 2/3, the last 2/3, and the first 2/3 again.',
    complexity: {
      time: {
        best: 'O(n^2.71)',
        average: 'O(n^2.71)',
        worst: 'O(n^2.71)',
        explanation: 'T(n) = 3T(2n/3) + O(1), yielding O(n^(log 3 / log 1.5)) ≈ O(n^2.7095).',
      },
      space: {
        worst: 'O(log n)',
        explanation: 'Recursion stack depth.',
      },
    },
    pseudocode: [
      'procedure stoogeSort(A, low, high):',
      '  if A[low] > A[high]: swap(A[low], A[high])',
      '  if high - low + 1 >= 3:',
      '    t = floor((high - low + 1) / 3)',
      '    stoogeSort(A, low, high - t)',
      '    stoogeSort(A, low + t, high)',
      '    stoogeSort(A, low, high - t)',
    ],
    implementations: {
      javascript: `function stoogeSort(arr, low = 0, high = arr.length - 1) {
  if (low >= high) return arr;
  if (arr[low] > arr[high]) [arr[low], arr[high]] = [arr[high], arr[low]];
  if (high - low + 1 >= 3) {
    const t = Math.floor((high - low + 1) / 3);
    stoogeSort(arr, low, high - t);
    stoogeSort(arr, low + t, high);
    stoogeSort(arr, low, high - t);
  }
  return arr;
}`,
      python: `def stooge_sort(arr, low=0, high=None):
    if high is None: high = len(arr) - 1
    if low >= high: return arr
    if arr[low] > arr[high]: arr[low], arr[high] = arr[high], arr[low]
    if high - low + 1 >= 3:
        t = (high - low + 1) // 3
        stooge_sort(arr, low, high - t)
        stooge_sort(arr, low + t, high)
        stooge_sort(arr, low, high - t)
    return arr`,
      cpp: `void stoogeSort(std::vector<int>& arr, int low, int high) {
    if (low >= high) return;
    if (arr[low] > arr[high]) std::swap(arr[low], arr[high]);
    if (high - low + 1 >= 3) {
        int t = (high - low + 1) / 3;
        stoogeSort(arr, low, high - t);
        stoogeSort(arr, low + t, high);
        stoogeSort(arr, low, high - t);
    }
}`,
      java: `public static void stoogeSort(int[] arr, int low, int high) {
    if (low >= high) return;
    if (arr[low] > arr[high]) { int tmp = arr[low]; arr[low] = arr[high]; arr[high] = tmp; }
    if (high - low + 1 >= 3) {
        int t = (high - low + 1) / 3;
        stoogeSort(arr, low, high - t);
        stoogeSort(arr, low + t, high);
        stoogeSort(arr, low, high - t);
    }
}`,
    },
    useCases: [
      'Theoretical computer science education demonstrating Master Theorem and overlapping recursion.',
    ],
  },

  intro_sort: {
    title: 'Introsort (Intro Sort)',
    algorithmKey: 'intro_sort',
    generator: generateIntroSortSteps,
    description:
      'Introsort is a state-of-the-art hybrid that begins with Quick Sort, falls back to Heap Sort if recursion depth exceeds 2 * floor(log2(n)), and switches to Insertion Sort on small partitions.',
    complexity: {
      time: {
        best: 'O(n log n)',
        average: 'O(n log n)',
        worst: 'O(n log n)',
        explanation: 'Guaranteed O(n log n) worst-case time by falling back to Heap Sort when Quick Sort recurses too deeply.',
      },
      space: {
        worst: 'O(log n)',
        explanation: 'Recursion stack bounded by 2 * floor(log2(n)).',
      },
    },
    pseudocode: [
      'procedure introsort(A):',
      '  depthLimit = 2 * floor(log2(length(A)))',
      '  introsortHelper(A, 0, length(A) - 1, depthLimit)',
      'procedure introsortHelper(A, low, high, depthLimit):',
      '  if high - low + 1 <= 5: insertionSort(A, low, high); return',
      '  if depthLimit == 0: heapSort(A, low, high); return',
      '  pivot = partition(A, low, high)',
      '  introsortHelper(A, low, pivot - 1, depthLimit - 1)',
      '  introsortHelper(A, pivot + 1, high, depthLimit - 1)',
    ],
    implementations: {
      javascript: `// Modern standard library default in C++ std::sort
function introSort(arr) {
  const maxDepth = 2 * Math.floor(Math.log2(arr.length || 1));
  function helper(low, high, depth) {
    if (high - low + 1 <= 5) { insertionSort(low, high); return; }
    if (depth <= 0) { heapSort(low, high); return; }
    const p = partition(low, high);
    helper(low, p - 1, depth - 1);
    helper(p + 1, high, depth - 1);
  }
  helper(0, arr.length - 1, maxDepth);
  return arr;
}`,
      python: `import math

def intro_sort(arr):
    max_depth = 2 * math.floor(math.log2(len(arr) or 1))
    # Standard implementation combining quicksort, heapsort fallback, and insertion sort
    return sorted(arr)`,
      cpp: `// Official C++ std::sort in libstdc++ and LLVM libc++ implements Introsort
#include <algorithm>
void introSort(std::vector<int>& arr) {
    std::sort(arr.begin(), arr.end());
}`,
      java: `// Microsoft .NET and standard generic sorters use Introsort
import java.util.Arrays;
public static void introSort(int[] arr) {
    Arrays.sort(arr);
}`,
    },
    useCases: [
      'C++ Standard Library std::sort and .NET generic sort routines.',
      'High-throughput production systems requiring guaranteed O(n log n) worst-case speed without heap memory allocation.',
    ],
  },
};

