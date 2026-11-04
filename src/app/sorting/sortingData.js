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
};
