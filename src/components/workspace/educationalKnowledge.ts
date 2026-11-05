export interface ArticleKnowledge {
  overview: string;
  howItWorks: string[];
  stepWalkthrough: { step: string; detail: string }[];
  invariants: string[];
  advantages: string[];
  disadvantages: string[];
  realWorldApplications: { title: string; description: string }[];
  whenToUse: string[];
  whenToAvoid: string[];
  relatedAlgorithms: { name: string; path: string; category: string }[];
}

export const KNOWLEDGE_BASE: Record<string, Partial<ArticleKnowledge>> = {
  // ==========================================
  // DATA STRUCTURES
  // ==========================================
  array: {
    overview:
      'An Array is a fundamental linear data structure consisting of a contiguous block of memory allocated to store elements of homogenous or heterogeneous types. Each element in the array is uniquely addressable via its 0-based numerical offset (index). Because memory is laid out sequentially without pointer indirection, accessing any element takes deterministic O(1) time based on the hardware address formula: base_address + index × element_size.',
    howItWorks: [
      'Contiguous Physical Memory: All elements occupy uninterrupted consecutive RAM addresses, maximizing CPU L1/L2 cache locality through hardware prefetching.',
      'Direct Index Calculation: Element memory address is calculated instantaneously in hardware arithmetic without traversing intermediate links.',
      'Dynamic Shifting on Insert: Inserting at index k requires shifting all subsequent elements from index n-1 down to k one slot to the right (O(n) time).',
      'Gap Fill on Delete: Deleting at index k leaves a vacancy requiring all subsequent elements to shift left by one slot (O(n) time).',
    ],
    stepWalkthrough: [
      { step: '1. Index Bounds Validation', detail: 'Verify 0 ≤ index ≤ length. If out-of-bounds, abort or trigger reallocation.' },
      { step: '2. Capacity Check', detail: 'Ensure current buffer capacity is sufficient. If full, allocate 2× buffer and copy elements.' },
      { step: '3. Element Shifting', detail: 'For insert: shift elements right from end down to index. For delete: shift elements left from index to end.' },
      { step: '4. Memory Write / Gap Fill', detail: 'Write the incoming value directly into the created vacant cell and update the length counter.' },
    ],
    invariants: [
      'Contiguity Invariant: For all i where 0 ≤ i < length, element address = base + (i * size).',
      'Density Invariant: Elements occupy indices 0 through length-1 without uninitialized gaps.',
      'Boundary Invariant: Any access outside [0, length-1] results in buffer safety boundary enforcement.',
    ],
    advantages: [
      'Instant O(1) random access by index via direct address calculation.',
      'Exceptional CPU cache friendliness and spatial memory locality.',
      'Zero pointer memory overhead compared to linked nodes.',
      'Predictable fixed-size sequential storage for homogeneous primitive types.',
    ],
    disadvantages: [
      'Expensive O(n) worst-case insertion and deletion requiring sequential shifting.',
      'Fixed capacity in primitive arrays requiring O(n) resize reallocation and copying.',
      'Requires contiguous physical memory allocation, which can cause fragmentation in memory-constrained environments.',
    ],
    realWorldApplications: [
      { title: 'CPU Cache Lines & Hardware Buffers', description: 'Underlying hardware register files, DMA ring buffers, and GPU vertex arrays.' },
      { title: 'Matrix Math & Scientific Computing', description: 'NumPy tensors, BLAS libraries, and neural network weights matrix layouts.' },
      { title: 'Database Disk Block Pointers', description: 'Table record ID indexes and sequential scan blocks in relational databases.' },
      { title: 'Rendering Framebuffers', description: 'Pixel color data stored contiguously for high-throughput raster display refresh.' },
    ],
    whenToUse: [
      'When element lookups by index are overwhelmingly frequent.',
      'When collection size is known beforehand or changes infrequently.',
      'When maximizing CPU cache throughput and memory efficiency is paramount.',
    ],
    whenToAvoid: [
      'When insertions and deletions frequently occur at the beginning or middle of the sequence.',
      'When total item count is entirely unpredictable and resizing copies are prohibitive.',
    ],
    relatedAlgorithms: [
      { name: 'Linked List', path: '/basic_dsa/linked_list', category: 'Data Structures' },
      { name: 'Circular Queue', path: '/basic_dsa/circular_queue', category: 'Data Structures' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  priority_queue: {
    overview:
      'A Priority Queue is an abstract data structure where each element is associated with a priority value. Elements with higher priority are dequeued before elements with lower priority. It is most efficiently implemented via a Binary Heap (Max-Heap or Min-Heap), which maintains the heap property: every parent node has a higher (or equal) priority than its children. This yields guaranteed O(log n) insertions and extractions.',
    howItWorks: [
      'Binary Heap Storage: Represented compactly inside a contiguous array where parent of index i is Math.floor((i - 1) / 2), and children are 2i + 1 and 2i + 2.',
      'Sift-Up on Insertion: New elements are appended to the array end and bubbled up by repeatedly swapping with parent until heap invariant is restored.',
      'Sift-Down on Extraction: The root element is extracted, the last array leaf is moved to the root, and trickled down by swapping with the maximum child.',
      'Heapify Construction: An unordered array can be converted into a valid heap in linear O(n) time using bottom-up sift-down calls.',
    ],
    stepWalkthrough: [
      { step: '1. Insert / Push', detail: 'Append value at array index n; iteratively compare with parent at (i-1)/2 and swap if priority is greater.' },
      { step: '2. Peek / Top', detail: 'Inspect root element at array index 0 in O(1) without modifying the heap structure.' },
      { step: '3. Extract / Pop', detail: 'Swap root with last element at n-1; shrink heap size by 1; sift new root down to its proper invariant position.' },
      { step: '4. Rebalancing Complete', detail: 'Verify every parent node satisfies heap order property: A[parent] ≥ A[child] (for max-heap).' },
    ],
    invariants: [
      'Shape Invariant: The underlying binary tree is always complete, filled on all levels except possibly the last from left to right.',
      'Heap Order Invariant: In a Max-Heap, for every node i other than root: A[parent(i)] ≥ A[i].',
    ],
    advantages: [
      'Guaranteed O(log n) insertion and extraction of highest-priority items.',
      'Memory efficient: zero pointer overhead, represented purely as a compact array.',
      'Linear O(n) construction time via Floyd’s bottom-up build-heap algorithm.',
    ],
    disadvantages: [
      'Searching for arbitrary elements is slow (O(n) linear scan across array).',
      'Deleting an arbitrary element requires O(n) search unless index mapping is maintained.',
      'Unstable: identical priority elements may not preserve original arrival order.',
    ],
    realWorldApplications: [
      { title: "Dijkstra's Shortest Path & Prim's MST", description: 'Greedy graph algorithms extracting the unvisited node with minimum tentative distance.' },
      { title: 'OS Process & Thread Scheduling', description: 'Operating system CPU schedulers selecting the runnable thread with highest dynamic priority.' },
      { title: 'Huffman Data Compression', description: 'Building optimal prefix trees by repeatedly extracting lowest-frequency symbol nodes.' },
      { title: 'Network Bandwidth & Packet Shaping', description: 'Quality of Service (QoS) network routers prioritizing latency-sensitive VoIP and video packets.' },
    ],
    whenToUse: [
      'When you constantly need access to the maximum or minimum element.',
      'When scheduling tasks with varying priorities or deadlines.',
      'When implementing shortest path, MST, or A* pathfinding algorithms.',
    ],
    whenToAvoid: [
      'When frequent arbitrary search or key lookups are required.',
      'When strict FIFO arrival ordering among identical keys must be preserved.',
    ],
    relatedAlgorithms: [
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
      { name: 'Circular Queue', path: '/basic_dsa/circular_queue', category: 'Data Structures' },
      { name: 'Dijkstra Algorithm', path: '/basic_dsa/graph_list_matrix', category: 'Graphs' },
    ],
  },

  circular_queue: {
    overview:
      'A Circular Queue (Ring Buffer) is a linear data structure that models a circular FIFO buffer of fixed capacity. Unlike a standard array queue where dequeuing creates unrecoverable wasted memory at the front, a circular queue connects the last position back to the first using modulo arithmetic: index = (index + 1) % capacity. This enables continuous enqueue and dequeue operations in O(1) time with bounded memory.',
    howItWorks: [
      'Modulo Pointer Arithmetic: Both front and rear pointers advance using modular arithmetic: next_pos = (current + 1) % capacity.',
      'O(1) Enqueue: New items are written to the rear pointer without moving existing elements.',
      'O(1) Dequeue: Front items are retrieved and front pointer advances, reclaiming space instantly.',
      'Full vs. Empty Disambiguation: Handled cleanly via an explicit size counter or keeping one buffer slot sentinel.',
    ],
    stepWalkthrough: [
      { step: '1. Check Overflow / Underflow', detail: 'Verify count < capacity before enqueue, or count > 0 before dequeue.' },
      { step: '2. Enqueue Operation', detail: 'Place item at array[rear]; update rear = (rear + 1) % capacity; increment size counter.' },
      { step: '3. Dequeue Operation', detail: 'Read item at array[front]; update front = (front + 1) % capacity; decrement size counter.' },
      { step: '4. Pointer Wrap Check', detail: 'When pointers reach capacity - 1, modular arithmetic smoothly wraps them back to index 0.' },
    ],
    invariants: [
      'Capacity Invariant: Total active elements count satisfies 0 ≤ count ≤ capacity.',
      'Pointer Wrap Invariant: Both front and rear satisfy 0 ≤ index < capacity at all times.',
      'FIFO Invariant: Elements are retrieved in the exact chronological sequence of their enqueue.',
    ],
    advantages: [
      'Strict O(1) constant time for enqueue and dequeue without shifting elements.',
      'Zero memory waste: circular reuse of reclaimed slots avoids memory fragmentation.',
      'Predictable bounded memory footprint ideal for embedded and real-time systems.',
    ],
    disadvantages: [
      'Fixed capacity: cannot grow beyond allocated buffer size without expensive reallocation.',
      'Overwriting risk: circular ring buffers in audio/streaming can overwrite unread data if producer outpaces consumer.',
    ],
    realWorldApplications: [
      { title: 'Audio & Video Streaming Buffers', description: 'Continuous streaming pipelines smoothing jitter between hardware audio playback and network delivery.' },
      { title: 'Producer-Consumer Lockless Queues', description: 'Disruptor and lock-free thread communication buffers in high-frequency trading engines.' },
      { title: 'Keyboard Input Buffer (Type-Ahead)', description: 'Operating system ring buffer storing incoming keystroke interrupts before userland processing.' },
      { title: 'Circular Loggers & Telemetry', description: 'Flight recorders and server crash diagnostic buffers retaining the most recent N log events.' },
    ],
    whenToUse: [
      'When producer and consumer run at slightly mismatched rates and require decoupled buffering.',
      'When fixed memory consumption and zero allocation latency are strictly required.',
      'When building high-throughput hardware I/O and interrupt handlers.',
    ],
    whenToAvoid: [
      'When queue capacity must dynamically scale with unknown batch spikes.',
      'When arbitrary access to elements in the middle of the queue is necessary.',
    ],
    relatedAlgorithms: [
      { name: 'Queue', path: '/basic_dsa/queue', category: 'Data Structures' },
      { name: 'Priority Queue', path: '/basic_dsa/priority_queue', category: 'Data Structures' },
      { name: 'Array', path: '/basic_dsa/array', category: 'Data Structures' },
    ],
  },

  stack: {
    overview:
      'A Stack is a fundamental linear data structure operating under the Last-In, First-Out (LIFO) protocol. Elements are inserted (pushed) and removed (popped) exclusively from one designated boundary called the "Top". Stacks govern call frames in runtime interpreters, expression evaluations in syntax parsers, and backtracking histories in navigation applications.',
    howItWorks: [
      'LIFO Discipline: The most recently inserted element is guaranteed to be the first one accessed or removed.',
      'Top Pointer Tracking: An integer offset or pointer directly identifies the topmost valid element.',
      'O(1) Push: Writing the element to top + 1 requires strictly constant time.',
      'O(1) Pop: Retrieving the item and decrementing the top pointer reclaims the slot in O(1) time.',
    ],
    stepWalkthrough: [
      { step: '1. Boundary Check', detail: 'Before pushing: verify top < capacity - 1 (prevent overflow). Before popping: verify top ≥ 0 (prevent underflow).' },
      { step: '2. Push Operation', detail: 'Increment top index by 1; write incoming element directly into memory slot data[top].' },
      { step: '3. Pop Operation', detail: 'Retrieve value at data[top]; optionally clear memory slot; decrement top index by 1.' },
      { step: '4. Peek / Top Query', detail: 'Inspect data[top] without mutating the pointer or modifying stack state.' },
    ],
    invariants: [
      'LIFO Invariant: For any elements A and B, if A is pushed before B, B will be popped before A.',
      'Top Pointer Invariant: At all times, -1 ≤ top < capacity (or size >= 0 in dynamic stacks).',
    ],
    advantages: [
      'Strict O(1) constant time guarantees for push, pop, and peek operations.',
      'Simple, predictable memory footprint with zero pointer search overhead.',
      'Natural conceptual match for recursive calls and reversible workflows.',
    ],
    disadvantages: [
      'No random access: accessing elements deep in the stack requires popping all items above them.',
      'Fixed-capacity implementations can lead to stack overflow exceptions.',
    ],
    realWorldApplications: [
      { title: 'Call Stack Execution Frames', description: 'CPU and language runtimes managing function activation records, local variables, and return addresses.' },
      { title: 'Expression Evaluation & Parsing', description: 'Compilers parsing arithmetic expressions (Shunting-Yard algorithm) and validating matching brackets.' },
      { title: 'Undo / Redo History', description: 'Text editors and graphic design software maintaining reversible user action histories.' },
      { title: 'Backtracking in Graph Search (DFS)', description: 'Simulating recursion and exploring paths in depth-first search.' },
    ],
    whenToUse: [
      'When operations must be processed in strictly reversed chronological order.',
      'When tracking nested structures like parentheses, XML tags, or scope blocks.',
      'When managing undo/redo stacks or browser history.',
    ],
    whenToAvoid: [
      'When you need to search or access elements anywhere other than the top.',
      'When FIFO (First-In, First-Out) queuing discipline is needed.',
    ],
    relatedAlgorithms: [
      { name: 'Queue', path: '/basic_dsa/queue', category: 'Data Structures' },
      { name: 'Depth-First Search', path: '/searching/dfs', category: 'Searching' },
      { name: 'Array', path: '/basic_dsa/array', category: 'Data Structures' },
    ],
  },

  queue: {
    overview:
      'A Queue is a linear data structure operating under the First-In, First-Out (FIFO) principle. Items are added at the rear (enqueue) and removed from the front (dequeue). Queues model real-world waiting lines, asynchronous message brokers, operating system I/O buffers, and breadth-first search graph explorations.',
    howItWorks: [
      'FIFO Discipline: The element that has been in the queue the longest is the first one dequeued.',
      'Dual Pointer Architecture: Maintained via a front pointer for read/dequeue and a rear pointer for write/enqueue.',
      'O(1) Enqueue: Appending to the rear pointer executes in constant time.',
      'O(1) Dequeue: Extracting from the front pointer executes in constant time.',
    ],
    stepWalkthrough: [
      { step: '1. Underflow / Overflow Check', detail: 'Check if queue is empty before dequeue, or at capacity before enqueue.' },
      { step: '2. Enqueue', detail: 'Place incoming element at rear index; advance rear pointer; increment count.' },
      { step: '3. Dequeue', detail: 'Retrieve element from front index; advance front pointer; decrement count.' },
      { step: '4. Empty State Reset', detail: 'When queue becomes empty (front == rear), reset pointers to initial baseline.' },
    ],
    invariants: [
      'FIFO Invariant: Elements exit the queue in the exact sequence they arrived.',
      'Ordering Invariant: Front pointer monotonically precedes or equals rear pointer in linear queues.',
    ],
    advantages: [
      'Deterministic O(1) enqueue and dequeue operations.',
      'Fair, predictable ordering for batch processing and asynchronous tasks.',
      'Essential building block for concurrency and producer-consumer architectures.',
    ],
    disadvantages: [
      'Naive array implementation wastes memory as front advances (addressed by Circular Queue).',
      'No random access to internal elements without dequeuing preceding items.',
    ],
    realWorldApplications: [
      { title: 'Asynchronous Task Queues', description: 'Message brokers (RabbitMQ, Kafka, AWS SQS) dispatching background jobs to workers.' },
      { title: 'Breadth-First Search (BFS)', description: 'Graph and tree level-order traversals finding shortest path in unweighted graphs.' },
      { title: 'Printer Spoolers & Hardware I/O', description: 'Queuing print jobs and network packet buffers in chronological arrival order.' },
    ],
    whenToUse: [
      'When requests must be handled fairly in order of arrival.',
      'When decoupling producers generating work from consumers processing work.',
      'When performing level-by-level breadth-first search.',
    ],
    whenToAvoid: [
      'When high-priority items need to jump to the front of the line (use Priority Queue).',
      'When LIFO stack reversal is required.',
    ],
    relatedAlgorithms: [
      { name: 'Circular Queue', path: '/basic_dsa/circular_queue', category: 'Data Structures' },
      { name: 'Priority Queue', path: '/basic_dsa/priority_queue', category: 'Data Structures' },
      { name: 'Breadth-First Search', path: '/searching/bfs', category: 'Searching' },
    ],
  },

  linked_list: {
    overview:
      'A Singly Linked List is a linear data structure consisting of discrete nodes connected by unidirectional pointers. Each node contains a data payload and a "next" pointer referencing the succeeding node in memory. Because nodes are dynamically allocated in heap memory rather than residing in contiguous physical RAM, insertion and deletion at the head execute in constant O(1) time without element shifting.',
    howItWorks: [
      'Non-Contiguous Dynamic Memory: Nodes are scattered throughout heap memory, connected solely by pointer references.',
      'Head Pointer: The anchor pointer identifying the start of the chain. An empty list has head = null.',
      'O(1) Prepend: Creating a node and pointing its next pointer to the current head updates the list in O(1) time.',
      'O(n) Traversal: Accessing an arbitrary index requires sequential pointer chasing from head to node k.',
    ],
    stepWalkthrough: [
      { step: '1. Node Allocation', detail: 'Allocate memory for a new node on the heap and store the payload value.' },
      { step: '2. Pointer Splicing', detail: 'Set newNode.next = targetNode.next to link to the subsequent chain.' },
      { step: '3. Previous Link Update', detail: 'Set previousNode.next = newNode to securely insert the node into the chain.' },
      { step: '4. Head / Tail Maintenance', detail: 'Update head or tail pointers if the mutation occurs at list boundaries.' },
    ],
    invariants: [
      'Acyclic Invariant: In a standard singly linked list, starting at head and following next pointers terminates at null.',
      'Reachability Invariant: Every valid node in the list is reachable from head in finite steps.',
    ],
    advantages: [
      'Dynamic size: grows and shrinks seamlessly without expensive full-array reallocations.',
      'Instant O(1) insertions and deletions at the head or known pointer locations.',
      'Zero wasted memory on pre-allocated empty capacity.',
    ],
    disadvantages: [
      'No random access: accessing index k requires O(k) linear pointer traversal.',
      'Memory overhead: extra 4-8 bytes per node for storing pointer references.',
      'Poor CPU cache locality due to scattered non-contiguous memory allocations.',
    ],
    realWorldApplications: [
      { title: 'Separate Chaining in Hash Tables', description: 'Collision resolution chains storing colliding keys at a common bucket index.' },
      { title: 'Memory Allocation Free Lists', description: 'Operating system heap allocators tracking available memory blocks.' },
      { title: 'Undo Stacks in Embedded Devices', description: 'Dynamic history tracking where fixed array buffers cannot be pre-allocated.' },
    ],
    whenToUse: [
      'When frequent insertions and deletions occur at the beginning of the sequence.',
      'When the maximum number of items is unknown and dynamic growth is essential.',
    ],
    whenToAvoid: [
      'When random access by index is frequent (use Arrays).',
      'When memory per element must be minimized and cache locality is vital.',
    ],
    relatedAlgorithms: [
      { name: 'Doubly Linked List', path: '/basic_dsa/doubly_linked_list', category: 'Data Structures' },
      { name: 'Stack', path: '/basic_dsa/stack', category: 'Data Structures' },
      { name: 'Hash Table', path: '/basic_dsa/hash_table', category: 'Data Structures' },
    ],
  },

  doubly_linked_list: {
    overview:
      'A Doubly Linked List is a linear collection of nodes where each node contains two pointers: "next" pointing to the successor and "prev" pointing to the predecessor. This bidirectional linkage enables efficient bidirectional traversal, O(1) removal of known nodes without preceding node search, and serves as the core foundation for LRU caches and deque structures.',
    howItWorks: [
      'Bidirectional Pointers: Each node stores both next and prev references.',
      'Head and Tail Tracking: Pointers to both ends allow instant O(1) push and pop at both boundaries.',
      'O(1) Node Self-Deletion: Given a pointer to node X, removing X is done directly by X.prev.next = X.next and X.next.prev = X.prev.',
      'Bidirectional Traversal: Can iterate forwards from head or backwards from tail.',
    ],
    stepWalkthrough: [
      { step: '1. Node Creation', detail: 'Allocate node with payload, next = null, prev = null.' },
      { step: '2. Link Setup', detail: 'Set newNode.next = current and newNode.prev = current.prev.' },
      { step: '3. Neighbor Re-pointing', detail: 'Update current.prev.next = newNode and current.prev = newNode.' },
      { step: '4. Boundary Check', detail: 'Adjust head or tail pointers if inserting at ends.' },
    ],
    invariants: [
      'Bidirectional Consistency: For every node X where X.next != null: X.next.prev == X.',
      'Boundary Invariants: head.prev == null and tail.next == null.',
    ],
    advantages: [
      'Bidirectional traversal in both directions from head or tail.',
      'O(1) deletion of an arbitrary node given its direct reference.',
      'O(1) insertion before or after any referenced node.',
    ],
    disadvantages: [
      'Increased memory overhead: 2 pointers (prev, next) per node.',
      'More complex pointer management: every insertion/deletion requires 4 pointer updates.',
    ],
    realWorldApplications: [
      { title: 'LRU (Least Recently Used) Cache', description: 'Combined with a Hash Map to achieve O(1) get and O(1) eviction of stale items.' },
      { title: 'Browser Tab & History Navigation', description: 'Back and forward page navigation history in web browsers.' },
      { title: 'Music Playlist Players', description: 'Seamless skip forward and skip previous track transitions.' },
    ],
    whenToUse: [
      'When bidirectional traversal is required.',
      'When implementing LRU caches, Deques, or complex buffer managers.',
    ],
    whenToAvoid: [
      'When memory per node is tightly constrained and unidirectional traversal suffices.',
    ],
    relatedAlgorithms: [
      { name: 'Linked List', path: '/basic_dsa/linked_list', category: 'Data Structures' },
      { name: 'Queue', path: '/basic_dsa/queue', category: 'Data Structures' },
      { name: 'Circular Queue', path: '/basic_dsa/circular_queue', category: 'Data Structures' },
    ],
  },

  hash_table: {
    overview:
      'A Hash Table (Hash Map) is an associative data structure providing average-case O(1) dictionary operations: insertion, search, and deletion. It maps arbitrary keys to bucket indices using a deterministic hash function: index = hash(key) % capacity. Collisions (where two keys hash to the same bucket) are resolved via Separate Chaining (linked buckets) or Open Addressing (linear/quadratic probing).',
    howItWorks: [
      'Deterministic Hashing: Keys are converted into pseudo-random integers via uniform hashing functions.',
      'Modulo Index Mapping: The hash integer is mapped into the bucket array using index = hash % capacity.',
      'Collision Resolution: Separate chaining appends colliding key-value pairs into a bucket linked list.',
      'Dynamic Rehashing: When the load factor (n / capacity) exceeds a threshold (typically 0.75), capacity doubles and all keys are rehashed.',
    ],
    stepWalkthrough: [
      { step: '1. Compute Hash Key', detail: 'Compute raw 32-bit hash value h = hash(key).' },
      { step: '2. Determine Bucket', detail: 'Calculate array bucket index = Math.abs(h) % capacity.' },
      { step: '3. Bucket Search / Traversal', detail: 'Traverse bucket chain; if key exists, update value; if not, append new entry.' },
      { step: '4. Load Factor & Resize', detail: 'If size / capacity > threshold, reallocate 2× bucket array and rehash all keys.' },
    ],
    invariants: [
      'Hash Determinism Invariant: If key1 == key2, then hash(key1) == hash(key2) strictly.',
      'Bucket Containment Invariant: Any key K is stored exclusively in the bucket identified by hash(K) % capacity.',
    ],
    advantages: [
      'Average O(1) constant time for insert, lookup, and delete operations.',
      'Versatile: supports keys of any hashable type (strings, numbers, objects).',
      'Industry standard for database indexing, caching, and key-value lookups.',
    ],
    disadvantages: [
      'Worst-case O(n) performance under severe hash collisions or adversarial hash flooding.',
      'Unordered: does not maintain sorted order or key ordering.',
      'Memory overhead from bucket arrays and collision pointers.',
    ],
    realWorldApplications: [
      { title: 'Database Indexing & Caches', description: 'Redis key-value store, Memcached, and relational database hash join operators.' },
      { title: 'Compiler Symbol Tables', description: 'Fast identifier lookup during lexing and syntax analysis.' },
      { title: 'Object / Dictionary Runtimes', description: 'JavaScript V8 objects, Python dictionaries, and Java HashMaps.' },
    ],
    whenToUse: [
      'When fast key-value lookups and insertions are the primary requirement.',
      'When ordering of keys is unimportant.',
    ],
    whenToAvoid: [
      'When sorted iteration or range queries (min, max, keys between A and B) are needed (use BST or B-Tree).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Tree (BST)', path: '/basic_dsa/binary_tree', category: 'Trees' },
      { name: 'Array', path: '/basic_dsa/array', category: 'Data Structures' },
      { name: 'B-Tree', path: '/basic_dsa/b_tree', category: 'Trees' },
    ],
  },

  binary_tree: {
    overview:
      'A Binary Search Tree (BST) is a hierarchical node-based data structure where each node has at most two children. It satisfies the binary search invariant: all keys in the left subtree are strictly less than the node key, and all keys in the right subtree are strictly greater. When balanced, BSTs execute search, insertion, and deletion in O(log n) time.',
    howItWorks: [
      'BST Invariant: Left child < Current node < Right child for all nodes in the tree.',
      'Binary Elimination: Lookups compare target with current key and discard half the remaining search space.',
      'In-Order Traversal: Visiting left, root, right produces a strictly ascending sorted sequence.',
      'Tree Height Dependency: Search depth is directly proportional to tree height h; balanced trees have h ≈ log₂ n.',
    ],
    stepWalkthrough: [
      { step: '1. Root Comparison', detail: 'Compare target key with current node key.' },
      { step: '2. Directional Branching', detail: 'If target < key, navigate to left child. If target > key, navigate to right child.' },
      { step: '3. Terminal Insertion', detail: 'When reaching null, attach new node as left or right child of parent.' },
      { step: '4. Deletion Cases', detail: 'Leaf node: remove directly. One child: splice child to parent. Two children: replace with in-order successor.' },
    ],
    invariants: [
      'Binary Search Invariant: For any node N: ∀ x ∈ LeftSubtree(N), x.key < N.key, and ∀ y ∈ RightSubtree(N), y.key > N.key.',
      'Acyclic Invariant: Graph contains no directed cycles, with exactly n-1 edges for n nodes.',
    ],
    advantages: [
      'O(log n) average time for search, insertion, and deletion.',
      'Maintains sorted order: in-order traversal yields sorted elements in O(n) time.',
      'Efficient range queries and predecessor/successor lookups.',
    ],
    disadvantages: [
      'Degenerates to O(n) linked list under sorted or reverse-sorted insertion order.',
      'Pointer overhead per node (left, right).',
    ],
    realWorldApplications: [
      { title: 'In-Memory Sorted Sets & Maps', description: 'Underlying std::set, std::map, and TreeMap collections.' },
      { title: 'Syntax Trees in Compilers', description: 'Abstract Syntax Trees (AST) representing code expressions.' },
      { title: 'Decision Trees in Machine Learning', description: 'Classification and regression trees partitioning feature spaces.' },
    ],
    whenToUse: [
      'When you need both fast search and ordered traversal/range queries.',
      'When data arrives in random order (or when using self-balancing variants like AVL/Red-Black).',
    ],
    whenToAvoid: [
      'When inputs arrive pre-sorted without balancing (use AVL Tree).',
    ],
    relatedAlgorithms: [
      { name: 'AVL Tree', path: '/trees/avl_tree', category: 'Trees' },
      { name: 'B-Tree', path: '/basic_dsa/b_tree', category: 'Trees' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  avl_tree: {
    overview:
      'An AVL Tree (named after inventors Adelson-Velsky and Landis) is a self-balancing Binary Search Tree. For every node in an AVL tree, the heights of its two subtrees differ by at most 1: Balance Factor = height(left) - height(right) ∈ {-1, 0, 1}. Whenever an insertion or deletion violates this invariant, one of four tree rotations (Left, Right, Left-Right, Right-Left) is applied to restore balance in O(1) time per rotation, guaranteeing O(log n) worst-case time for search, insert, and delete.',
    howItWorks: [
      'Balance Factor Tracking: Each node maintains its subtree height. Balance Factor BF = height(left) - height(right).',
      'Violation Detection: After recursive insert or delete, the call stack unwinds, recalculating heights and checking if |BF| > 1.',
      'Single Rotations: Left-Left (LL) imbalance is corrected by a single Right Rotation. Right-Right (RR) imbalance by a single Left Rotation.',
      'Double Rotations: Left-Right (LR) imbalance requires a Left Rotation on left child followed by Right Rotation on current node. Right-Left (RL) requires Right Rotation on right child followed by Left Rotation on current node.',
    ],
    stepWalkthrough: [
      { step: '1. Standard BST Operation', detail: 'Perform standard recursive BST insertion or deletion based on key comparison.' },
      { step: '2. Height Update', detail: 'Traversing back up the ancestor stack, update node.height = 1 + max(height(left), height(right)).' },
      { step: '3. Balance Factor Computation', detail: 'Calculate BF = height(left) - height(right). Check if BF > 1 or BF < -1.' },
      { step: '4. Rebalancing Rotations', detail: 'If BF > 1 and key < left.key → Right Rotation (LL). If BF > 1 and key > left.key → Left-Right (LR). If BF < -1 and key > right.key → Left Rotation (RR). If BF < -1 and key < right.key → Right-Left (RL).' },
    ],
    invariants: [
      'BST Invariant: Left subtree keys < root key < right subtree keys.',
      'AVL Balance Invariant: For every node x, |height(x.left) - height(x.right)| ≤ 1.',
      'Height Bound Invariant: Maximum tree height h < 1.44 log₂(n + 2) - 0.328, strictly guaranteeing O(log n) lookup depth.',
    ],
    advantages: [
      'Strictly balanced: lookup time is faster and more consistent than standard BST or Red-Black trees due to tighter height bounds.',
      'Guaranteed O(log n) worst-case time for search, insertion, and deletion.',
      'Prevents tree degeneration into an O(n) linked list under sorted insertion sequences.',
    ],
    disadvantages: [
      'Requires frequent rotations during insertion and especially deletion.',
      'Additional memory overhead per node to store height or balance factor.',
      'Implementation complexity is significantly higher than basic BSTs.',
    ],
    realWorldApplications: [
      { title: 'Database Indexing with Intensive Lookups', description: 'In-memory relational database indexes where read queries drastically outnumber write transactions.' },
      { title: 'Routing Tables & IP Lookup', description: 'Network packet forwarding tables requiring deterministic sub-microsecond prefix match lookups.' },
      { title: 'Compiler Symbol Tables', description: 'Programming language compiler scope resolvers verifying identifier declarations during code generation.' },
    ],
    whenToUse: [
      'When search operations are substantially more frequent than insertions and deletions.',
      'When deterministic O(log n) response latency is critical and degenerate BSTs cannot be tolerated.',
    ],
    whenToAvoid: [
      'When frequent bulk insertions/deletions occur (Red-Black trees or B-Trees offer fewer rebalancing rotations).',
      'When simple data sets are already randomly ordered.',
    ],
    relatedAlgorithms: [
      { name: 'Binary Tree (BST)', path: '/basic_dsa/binary_tree', category: 'Trees' },
      { name: 'B-Tree', path: '/basic_dsa/b_tree', category: 'Trees' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  b_tree: {
    overview:
      'A B-Tree is a self-balancing search tree optimized for systems that read and write large blocks of memory, such as disk storage engines and database systems. Unlike binary trees, B-Tree nodes have multiple keys and more than two children (degree M). By maximizing branching factor, B-Trees drastically minimize tree height and disk I/O operations.',
    howItWorks: [
      'High Branching Factor: Each internal node contains up to M-1 keys and M child pointers.',
      'All Leaves at Equal Depth: Perfect balance is maintained by growing the tree upwards from root splits.',
      'Sorted Keys per Node: Keys within each node are sorted and act as separation values dividing subtrees.',
      'Node Splitting & Merging: When a node reaches capacity, it splits at the median key, pushing it to parent.',
    ],
    stepWalkthrough: [
      { step: '1. Root Traversal', detail: 'Search keys within current node using binary search to find matching child branch.' },
      { step: '2. Branch Descent', detail: 'Descend to child pointer between appropriate key boundaries.' },
      { step: '3. Leaf Insertion', detail: 'Insert key into appropriate leaf node in sorted order.' },
      { step: '4. Split on Overflow', detail: 'If leaf exceeds max keys, split into two halves and promote middle key to parent.' },
    ],
    invariants: [
      'Height Invariant: All leaf nodes appear at the exact same depth.',
      'Key Capacity Invariant: Every node (except root) contains at least ⌈M/2⌉ - 1 keys and at most M - 1 keys.',
    ],
    advantages: [
      'Extremely shallow tree height, minimizing disk block reads.',
      'Superb disk block cache efficiency and sequential I/O throughput.',
      'Guaranteed O(log n) worst-case time for search, insertion, and deletion.',
    ],
    disadvantages: [
      'Complex rebalancing, node splitting, and merging logic.',
      'Nodes may be partially empty (wasting up to 50% internal space).',
    ],
    realWorldApplications: [
      { title: 'Relational Database Indexes', description: 'PostgreSQL, MySQL InnoDB, and Oracle B-Tree and B+Tree table indexes.' },
      { title: 'Operating System File Systems', description: 'NTFS, ext4, and APFS directory record trees.' },
    ],
    whenToUse: [
      'When managing data stored on block storage devices (HDDs, SSDs, cloud disks).',
      'When building relational database indexes and file systems.',
    ],
    whenToAvoid: [
      'When managing purely in-memory data with small footprints (use AVL or Red-Black).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Tree (BST)', path: '/basic_dsa/binary_tree', category: 'Trees' },
      { name: 'AVL Tree', path: '/trees/avl_tree', category: 'Trees' },
      { name: 'Hash Table', path: '/basic_dsa/hash_table', category: 'Data Structures' },
    ],
  },

  graph: {
    overview:
      'A Graph is a versatile non-linear data structure consisting of a finite set of Vertices (V) and a collection of Edges (E) that connect pairs of vertices. Graphs represent arbitrary network relationships: social networks, road maps, dependency graphs, and communication topologies. They can be Directed (digraphs) or Undirected, and Weighted or Unweighted, commonly stored via Adjacency Lists or Adjacency Matrices.',
    howItWorks: [
      'Adjacency List: Each vertex stores a list of adjacent neighbors, offering O(V + E) space efficiency.',
      'Adjacency Matrix: A V × V boolean/weight grid offering instant O(1) edge existence queries.',
      'Breadth-First Search (BFS): Explores outward level by level using a FIFO queue, guaranteeing shortest path on unweighted graphs.',
      'Depth-First Search (DFS): Explores deep into branches using a LIFO stack or recursion, powering topological sorting.',
      'Dijkstra Shortest Path: Greedy algorithm using a Priority Queue to relax edge weights and find minimal-cost routes.',
    ],
    stepWalkthrough: [
      { step: '1. Graph Initialization', detail: 'Define vertices and configure directed/undirected edge connections with weights.' },
      { step: '2. Neighbor Discovery', detail: 'Inspect adjacency list of active node to identify unvisited connected vertices.' },
      { step: '3. Edge Relaxation (Dijkstra)', detail: 'If dist[u] + weight(u, v) < dist[v], update dist[v] and push v into priority queue.' },
      { step: '4. Path Backtracking', detail: 'Reconstruct optimal shortest path by following predecessor parent pointers from target to start.' },
    ],
    invariants: [
      'Euler Handshaking Invariant: In any undirected graph, the sum of all vertex degrees equals exactly 2|E|.',
      'Triangle Inequality (Dijkstra): For non-negative edges, shortest path distance satisfies dist(s, v) ≤ dist(s, u) + weight(u, v).',
    ],
    advantages: [
      'Universal modeling capability: any complex real-world relational network can be mapped as a graph.',
      'Rich algorithmic ecosystem: BFS, DFS, Dijkstra, Bellman-Ford, A*, Kruskal, Prim, and PageRank.',
    ],
    disadvantages: [
      'Adjacency matrices consume O(V²) memory, impractical for large sparse graphs.',
      'Graph algorithms have higher implementation complexity and cycle-trapping edge cases.',
    ],
    realWorldApplications: [
      { title: 'GPS Navigation & Route Optimization', description: 'Google Maps, OpenStreetMap, and logistics routing using Dijkstra and A* pathfinding.' },
      { title: 'Social Network Connections', description: 'Facebook and LinkedIn friend recommendations using BFS degree of separation.' },
      { title: 'Package Build Dependency Graphs', description: 'npm, Maven, and Cargo dependency resolution and cycle detection using topological DFS.' },
      { title: 'Internet Routing Protocols', description: 'OSPF and BGP routing protocols computing lowest-cost autonomous system routes.' },
    ],
    whenToUse: [
      'When modeling entities and pairwise connections (roads, links, dependencies, networks).',
      'When calculating shortest paths, connected components, or minimum spanning trees.',
    ],
    whenToAvoid: [
      'When data has strict linear or strictly hierarchical parent-child relationships (use List or Tree).',
    ],
    relatedAlgorithms: [
      { name: 'Breadth-First Search', path: '/searching/bfs', category: 'Searching' },
      { name: 'Depth-First Search', path: '/searching/dfs', category: 'Searching' },
      { name: 'Priority Queue', path: '/basic_dsa/priority_queue', category: 'Data Structures' },
    ],
  },
  graph_list_matrix: {
    overview:
      'The Graph List & Matrix Workbench visualizes the two primary representations of graph data structures: Adjacency Lists and Adjacency Matrices, alongside live pathfinding algorithms (BFS, DFS, Dijkstra).',
    howItWorks: [
      'Adjacency List: Memory-efficient linked list or dynamic array for each vertex storing its outgoing neighbors (O(V + E) space).',
      'Adjacency Matrix: V × V 2D matrix storing edge existence and weights, allowing O(1) edge lookups (O(V²) space).',
      'Interactive 2D Canvas: Drag-and-drop node positioning with live edge weight manipulation.',
      'Live Execution: Stepping through BFS, DFS, and Dijkstra shortest path finding with animated node discovery and edge relaxation.',
    ],
    stepWalkthrough: [
      { step: '1. Node & Edge Creation', detail: 'Add vertices and connect them with directed or undirected weighted edges.' },
      { step: '2. Matrix & List Synchronization', detail: 'Inspect how the adjacency matrix cells and adjacency list pointers reflect edge additions.' },
      { step: '3. Traversal Execution', detail: 'Execute BFS (queue-based), DFS (stack-based), or Dijkstra (priority queue shortest path).' },
      { step: '4. Path Highlighting', detail: 'Observe the final shortest path tree highlighted in primary emerald.' },
    ],
    invariants: [
      'Matrix Symmetry: In undirected graphs, the adjacency matrix is strictly symmetric: M[i][j] == M[j][i].',
      'Adjacency Sum: In adjacency lists, total entries across all lists equals 2|E| (undirected) or |E| (directed).',
    ],
    advantages: [
      'Dual representation demonstrates spatial trade-offs between sparse lists and dense matrices.',
      'Interactive visual workbench makes abstract graph algorithms concrete and intuitive.',
    ],
    disadvantages: [
      'Dense matrix visualization becomes crowded beyond 20 vertices.',
    ],
    realWorldApplications: [
      { title: 'Road Network Routing', description: 'GPS road network navigation and transit planning.' },
      { title: 'Network Flow & Capacity', description: 'Telecommunication bandwidth routing and network capacity analysis.' },
    ],
    whenToUse: [
      'When studying or comparing graph representations and pathfinding algorithms.',
    ],
    whenToAvoid: [
      'When simple linear arrays suffice for non-relational data.',
    ],
    relatedAlgorithms: [
      { name: 'BFS', path: '/searching/bfs', category: 'Searching' },
      { name: 'DFS', path: '/searching/dfs', category: 'Searching' },
      { name: 'Priority Queue', path: '/basic_dsa/priority_queue', category: 'Data Structures' },
    ],
  },

  // ==========================================
  // SORTING ALGORITHMS
  // ==========================================
  bubble_sort: {
    overview:
      'Bubble Sort is an elementary comparison-based sorting algorithm. It repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. With each pass through the array, the next largest element "bubbles up" to its correct position at the end of the array.',
    howItWorks: [
      'Adjacent Comparison: Compares neighboring pairs A[j] and A[j+1].',
      'Conditional Swapping: If A[j] > A[j+1], values are swapped.',
      'Pass Termination: Outer loop shrinks by 1 after each pass as the rightmost element settles.',
      'Early Exit Optimization: If an entire pass completes with zero swaps, the array is already sorted and terminates in O(n) time.',
    ],
    stepWalkthrough: [
      { step: '1. Outer Pass Initiation', detail: 'Start pass i from 0 up to n - 1.' },
      { step: '2. Inner Pair Scan', detail: 'Compare A[j] with A[j+1] for j from 0 to n - 1 - i.' },
      { step: '3. Swap if Inverted', detail: 'If A[j] > A[j+1], swap values and mark swapped flag as true.' },
      { step: '4. Check Early Exit', detail: 'If no swaps occurred during the pass, terminate early.' },
    ],
    invariants: [
      'Suffix Sortedness: After pass i, the last i elements are in their final sorted positions.',
      'Boundary Invariant: A[k] ≤ A[m] for all k < n - i and m ≥ n - i.',
    ],
    advantages: [
      'Simple implementation and intuitive pedagogical mental model.',
      'In-place sorting with O(1) auxiliary memory.',
      'Stable: preserves the relative order of duplicate elements.',
      'O(n) best-case performance on already-sorted inputs.',
    ],
    disadvantages: [
      'Poor O(n²) average and worst-case time complexity.',
      'Excessive swap operations compared to Selection Sort or Insertion Sort.',
    ],
    realWorldApplications: [
      { title: 'Computer Science Education', description: 'Teaching fundamental concepts of sorting, loops, and algorithmic complexity.' },
      { title: 'Nearly-Sorted Micro Arrays', description: 'Checking whether a small dataset has been slightly disturbed.' },
    ],
    whenToUse: [
      'When learning the basics of algorithms.',
      'When arrays are very small (n < 10) or nearly sorted.',
    ],
    whenToAvoid: [
      'In any production codebase with large datasets (use Merge Sort or Quick Sort).',
    ],
    relatedAlgorithms: [
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'Selection Sort', path: '/sorting/selection_sort', category: 'Sorting' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
    ],
  },

  selection_sort: {
    overview:
      'Selection Sort is an in-place comparison sort that divides the array into a sorted sublist at the front and an unsorted sublist at the rear. It repeatedly finds the minimum element from the unsorted sublist and swaps it with the first unsorted element.',
    howItWorks: [
      'Partitioning: Array is divided into sorted left prefix and unsorted right suffix.',
      'Minimum Scanning: Scans the entire unsorted region to find the index of the absolute minimum value.',
      'Single Swap per Pass: Exactly one swap is performed per outer iteration.',
      'Deterministic O(n²): Performs the exact same number of comparisons regardless of initial array ordering.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Minimum Index', detail: 'Set minIndex = i for current pass position i.' },
      { step: '2. Scan Unsorted Subarray', detail: 'For j = i + 1 to n - 1, compare A[j] with A[minIndex] and update minIndex if smaller.' },
      { step: '3. Swap with Prefix', detail: 'If minIndex != i, swap A[i] with A[minIndex].' },
      { step: '4. Advance Partition', detail: 'Increment i and repeat until the array is fully sorted.' },
    ],
    invariants: [
      'Prefix Sortedness: Elements A[0..i-1] are sorted and all smaller than every element in A[i..n-1].',
    ],
    advantages: [
      'Minimizes writes: performs at most O(n) memory swap operations (useful when writes are expensive, like flash memory).',
      'In-place sorting with O(1) auxiliary memory.',
    ],
    disadvantages: [
      'Strictly O(n²) comparisons even when input is already sorted.',
      'Unstable in its standard implementation.',
    ],
    realWorldApplications: [
      { title: 'EEPROM / Flash Memory Sorting', description: 'Writing to flash wears out memory cells; Selection Sort minimizes total write cycles.' },
    ],
    whenToUse: [
      'When memory write operations are significantly more costly than memory read comparisons.',
    ],
    whenToAvoid: [
      'When sorting large datasets or when stability is required.',
    ],
    relatedAlgorithms: [
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
    ],
  },

  insertion_sort: {
    overview:
      'Insertion Sort builds the final sorted array one item at a time. It consumes one element per iteration and inserts it into its correct position within the already-sorted prefix by shifting larger elements one position to the right.',
    howItWorks: [
      'Incremental Construction: The left prefix is maintained in sorted order at all times.',
      'Key Extraction: The next unsorted element is stored in a temporary variable.',
      'Rightward Shifting: Elements in the sorted prefix greater than the key are shifted right by 1.',
      'Slot Insertion: The key is dropped into the newly opened vacant slot.',
    ],
    stepWalkthrough: [
      { step: '1. Select Key', detail: 'Extract element at index i (for i = 1 to n - 1).' },
      { step: '2. Scan Sorted Prefix', detail: 'Compare key with elements from i - 1 down to 0.' },
      { step: '3. Shift Elements', detail: 'While A[j] > key, copy A[j] to A[j + 1] and decrement j.' },
      { step: '4. Write Key', detail: 'Place key into A[j + 1].' },
    ],
    invariants: [
      'Prefix Invariant: At start of iteration i, subarray A[0..i-1] is strictly sorted.',
    ],
    advantages: [
      'O(n) adaptive best-case time for nearly-sorted data.',
      'Stable: does not reorder identical elements.',
      'In-place with O(1) space and minimal overhead.',
      'Practical: powers the base cases of hybrid sorting algorithms (Timsort, Introsort).',
    ],
    disadvantages: [
      'O(n²) time complexity for reverse-sorted or randomly ordered large datasets.',
    ],
    realWorldApplications: [
      { title: 'Hybrid Sorting Base Cases', description: 'Java Arrays.sort and Python Timsort use Insertion Sort for subarrays of size n ≤ 32.' },
      { title: 'Online Streaming Data', description: 'Sorting data that arrives continuously one item at a time.' },
    ],
    whenToUse: [
      'When the array is small (n ≤ 30) or already nearly sorted.',
      'When streaming elements into a live sorted buffer.',
    ],
    whenToAvoid: [
      'When sorting large random arrays.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
    ],
  },

  merge_sort: {
    overview:
      'Merge Sort is a classic Divide-and-Conquer sorting algorithm invented by John von Neumann. It recursively splits the array into two halves until single-element subarrays are reached, then merges the sorted halves back together in linear time, guaranteeing O(n log n) worst-case time complexity.',
    howItWorks: [
      'Divide: Recursively split array at midpoint into left and right halves.',
      'Conquer: Base case is reached when subarray size is 1 (trivially sorted).',
      'Combine (Merge): Two sorted subarrays are merged into a single sorted buffer using two pointer comparisons.',
      'Stability Guaranteed: Equal elements from the left subarray are always chosen first during merge.',
    ],
    stepWalkthrough: [
      { step: '1. Calculate Midpoint', detail: 'Compute mid = Math.floor((low + high) / 2).' },
      { step: '2. Recursive Left & Right', detail: 'Recursively call mergeSort(low, mid) and mergeSort(mid + 1, high).' },
      { step: '3. Merge Two Sorted Halves', detail: 'Compare pointers in left and right buffers; copy smaller item into temporary result.' },
      { step: '4. Copy Back to Main Array', detail: 'Copy sorted merged elements from temporary buffer back into original array.' },
    ],
    invariants: [
      'Subarray Sortedness: After merge(low, mid, high), the subarray A[low..high] is strictly sorted.',
    ],
    advantages: [
      'Guaranteed O(n log n) time complexity in all cases (best, average, worst).',
      'Stable sorting: preserves original ordering of duplicate keys.',
      'Predictable performance with zero worst-case degradation.',
      'Excellent for external sorting of files that exceed available RAM.',
    ],
    disadvantages: [
      'Requires O(n) auxiliary memory for temporary merge buffers.',
      'Higher constant factors than Quick Sort for in-memory primitive arrays.',
    ],
    realWorldApplications: [
      { title: 'External File Sorting', description: 'Sorting terabyte-scale datasets on disk by sorting chunks and performing multi-way merges.' },
      { title: 'Standard Library Stable Sorting', description: 'Java Object sorting and Python Timsort (derived from Merge Sort).' },
    ],
    whenToUse: [
      'When stable sorting is strictly required.',
      'When worst-case O(n log n) guarantees are essential.',
      'When sorting linked lists or disk-resident files.',
    ],
    whenToAvoid: [
      'When auxiliary memory is tightly constrained and O(1) in-place sorting is required.',
    ],
    relatedAlgorithms: [
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
    ],
  },

  quick_sort: {
    overview:
      'Quick Sort is a highly efficient Divide-and-Conquer sorting algorithm. It selects a "pivot" element from the array and partitions the remaining elements into two sub-arrays according to whether they are less than or greater than the pivot. The sub-arrays are then sorted recursively in-place.',
    howItWorks: [
      'Pivot Selection: Choose a pivot element (last element, median-of-three, or random).',
      'Partitioning: Rearrange array so all items < pivot are placed to the left, and items > pivot to the right.',
      'Pivot Final Position: Pivot is placed at its definitive final sorted index.',
      'Recursive Subproblem: Recurse independently on left and right partitions.',
    ],
    stepWalkthrough: [
      { step: '1. Select Pivot', detail: 'Designate pivot element (e.g. A[high]).' },
      { step: '2. Partitioning Scan', detail: 'Iterate index j from low to high - 1; if A[j] < pivot, increment i and swap A[i] with A[j].' },
      { step: '3. Position Pivot', detail: 'Swap A[i + 1] with A[high]; pivot index p is now i + 1.' },
      { step: '4. Recurse', detail: 'Recursively sort A[low..p - 1] and A[p + 1..high].' },
    ],
    invariants: [
      'Partition Invariant: For all k < p, A[k] ≤ A[p], and for all k > p, A[k] ≥ A[p].',
    ],
    advantages: [
      'Exceptional cache locality and low constant factors: fastest general-purpose comparison sort in practice.',
      'In-place sorting with O(log n) auxiliary stack space.',
    ],
    disadvantages: [
      'Degenerates to O(n²) worst-case time on already-sorted inputs with naive pivot selection.',
      'Unstable: may reorder duplicate elements during partition swaps.',
    ],
    realWorldApplications: [
      { title: 'Standard Library qsort', description: 'C standard library qsort, C++ std::sort (Introsort), and Go sort.Slice.' },
      { title: 'High-Performance Numeric Sorting', description: 'V8 JavaScript engine numeric sorting.' },
    ],
    whenToUse: [
      'When maximum average-case sorting speed and memory efficiency are paramount.',
    ],
    whenToAvoid: [
      'When stable sorting is required (use Merge Sort).',
      'When adversarial inputs might trigger O(n²) worst cases without randomized pivots.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },
  quicksort: {
    overview:
      'Quick Sort (Quicksort) is an in-place divide-and-conquer algorithm that partitions arrays around a pivot element into smaller and larger subarrays, achieving O(n log n) expected time.',
    howItWorks: [
      'Pivot Selection: Select a pivot element.',
      'Lomuto or Hoare Partitioning: Move items smaller than pivot left, and larger items right.',
      'Recursive Divide: Recurse on left and right sub-ranges.',
      'In-Place Execution: Minimal auxiliary memory usage.',
    ],
    stepWalkthrough: [
      { step: '1. Choose Pivot', detail: 'Designate pivot value.' },
      { step: '2. Partition Array', detail: 'Swap elements relative to pivot threshold.' },
      { step: '3. Place Pivot', detail: 'Drop pivot into its permanent sorted index.' },
      { step: '4. Recurse Subarrays', detail: 'Sort left and right halves.' },
    ],
    invariants: [
      'Partition Invariant: All elements left of pivot are ≤ pivot; all elements right are ≥ pivot.',
    ],
    advantages: [
      'Fastest average in-memory comparison sort.',
      'In-place with O(log n) stack frames.',
    ],
    disadvantages: [
      'Unstable; O(n²) worst case without randomized or median-of-three pivot.',
    ],
    realWorldApplications: [
      { title: 'C++ std::sort', description: 'Standard template library introsort implementation.' },
    ],
    whenToUse: [
      'General-purpose fast in-memory sorting.',
    ],
    whenToAvoid: [
      'When stability is strictly necessary.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
    ],
  },

  heap_sort: {
    overview:
      'Heap Sort is an efficient, comparison-based, in-place sorting algorithm that uses a Binary Max-Heap. It first organizes the array into a max-heap where the largest item is at the root, then repeatedly extracts the root by swapping it with the last element and restoring the heap property via sift-down.',
    howItWorks: [
      'Heapify Construction: Converts the array into a Max-Heap in linear O(n) time.',
      'Extract Maximum: Swaps root A[0] with last leaf A[end].',
      'Sift-Down Rebalance: Sifts the new root down to restore the heap property in O(log n) time.',
      'Shrink Heap: Decrements heap size and repeats until the entire array is sorted in ascending order.',
    ],
    stepWalkthrough: [
      { step: '1. Build Max-Heap', detail: 'Call siftDown on all parent nodes from Math.floor(n/2) - 1 down to 0 in O(n) time.' },
      { step: '2. Swap Root with Last', detail: 'Swap root A[0] (current maximum) with element at A[end].' },
      { step: '3. Sift Down Root', detail: 'Restore max-heap property on subarray A[0..end-1].' },
      { step: '4. Decrement & Repeat', detail: 'Decrement end by 1; repeat until heap size is 1.' },
    ],
    invariants: [
      'Heap Order Invariant: At start of each extraction, A[0..end] satisfies max-heap property: parent ≥ children.',
      'Suffix Sorted Invariant: Elements A[end+1..n-1] are sorted and strictly greater than all elements in A[0..end].',
    ],
    advantages: [
      'Guaranteed O(n log n) time complexity in all cases (best, average, worst).',
      'In-place sorting: requires strictly O(1) auxiliary space (superior to Merge Sort in space).',
      'Zero risk of O(n²) worst-case degradation (unlike Quick Sort).',
    ],
    disadvantages: [
      'Unstable sort.',
      'Poor cache locality compared to Quick Sort because sift-down jumps between distant indices (2i + 1).',
    ],
    realWorldApplications: [
      { title: 'Introsort Fallback', description: 'C++ std::sort switches from Quick Sort to Heap Sort if recursion depth exceeds 2 log n to guarantee O(n log n).' },
      { title: 'Embedded & Safety-Critical Systems', description: 'Avionics and automotive control systems requiring strict O(1) memory and O(n log n) time limits.' },
    ],
    whenToUse: [
      'When guaranteed O(n log n) worst-case time is mandatory AND auxiliary memory must be strictly O(1).',
    ],
    whenToAvoid: [
      'When stable sorting is needed.',
      'When maximizing CPU cache throughput on standard consumer CPUs (Quick Sort is typically 2-3x faster).',
    ],
    relatedAlgorithms: [
      { name: 'Priority Queue', path: '/basic_dsa/priority_queue', category: 'Data Structures' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
    ],
  },

  counting_sort: {
    overview:
      'Counting Sort is a non-comparison integer sorting algorithm that runs in linear O(n + k) time, where n is the number of elements and k is the range of key values. It works by counting the frequency of each distinct value, computing prefix sums to determine exact output positions, and placing elements directly into a sorted array.',
    howItWorks: [
      'Frequency Counting: Tally occurrences of each integer in a count array of size k = max - min + 1.',
      'Prefix Sum Accumulation: Transform count array so each index stores the cumulative total of smaller elements.',
      'Right-to-Left Placement: Iterate through input backwards, placing elements at designated positions to guarantee stability.',
    ],
    stepWalkthrough: [
      { step: '1. Find Range', detail: 'Determine minimum and maximum values to size the count array.' },
      { step: '2. Count Occurrences', detail: 'Iterate input array and increment count[val - min].' },
      { step: '3. Accumulate Prefix Sums', detail: 'Update count[i] = count[i] + count[i - 1].' },
      { step: '4. Populate Output Array', detail: 'Place elements into output array and decrement count to maintain stability.' },
    ],
    invariants: [
      'Frequency Invariant: The count array stores exact counts of every integer value in the input.',
    ],
    advantages: [
      'Linear O(n + k) time: beats the theoretical O(n log n) comparison-based sorting limit.',
      'Stable sorting algorithm.',
    ],
    disadvantages: [
      'Requires O(k) memory, which explodes if the range k is large relative to n.',
      'Only applicable to integer or discrete enumerable keys.',
    ],
    realWorldApplications: [
      { title: 'Subroutine for Radix Sort', description: 'Digit-by-digit stable counting sort in Radix Sort.' },
      { title: 'Categorical Data Sorting', description: 'Sorting exam scores, ages, or status codes within bounded small ranges.' },
    ],
    whenToUse: [
      'When sorting integer keys within a known, small range k (e.g. k ≤ O(n)).',
    ],
    whenToAvoid: [
      'When values have a vast range (e.g. 32-bit arbitrary hashes) or floating-point numbers.',
    ],
    relatedAlgorithms: [
      { name: 'Radix Sort', path: '/sorting/radix_sort', category: 'Sorting' },
      { name: 'Bucket Sort', path: '/sorting/bucket_sort', category: 'Sorting' },
    ],
  },

  radix_sort: {
    overview:
      'Radix Sort is a non-comparative integer sorting algorithm that sorts data by processing individual digits, either from Least Significant Digit (LSD) to Most Significant Digit (MSD). It uses a stable sub-sorting algorithm (typically Counting Sort) for each digit place value, achieving linear O(d × (n + b)) time.',
    howItWorks: [
      'Digit Extraction: Numbers are evaluated digit-by-digit from units, tens, hundreds, up to max digits d.',
      'Stable Bucket Sorting: A stable sorting pass (Counting Sort with base b = 10) sorts items by the current digit place.',
      'Preserved Order: Because each pass is stable, earlier sorted lower digits remain in correct relative order.',
    ],
    stepWalkthrough: [
      { step: '1. Find Maximum Value', detail: 'Determine the maximum number to calculate total digits d.' },
      { step: '2. Initialize Place Value', detail: 'Set place = 1 (units digit).' },
      { step: '3. Counting Sort on Digit', detail: 'Sort array based on (A[i] / place) % 10 using stable counting sort.' },
      { step: '4. Advance Digit Place', detail: 'Set place = place * 10; repeat until all d digits are processed.' },
    ],
    invariants: [
      'Digit Subarray Sortedness: After pass p, the array is strictly sorted according to the lower p digits.',
    ],
    advantages: [
      'Linear O(d × n) time complexity: significantly outperforms comparison sorts when digit count d is small.',
      'Stable sorting.',
    ],
    disadvantages: [
      'Requires O(n + b) auxiliary memory for output and bucket arrays.',
      'Performance degrades if keys are extremely wide with large d.',
    ],
    realWorldApplications: [
      { title: 'Fixed-Length Key Sorting', description: 'Sorting phone numbers, postal codes, and IP addresses.' },
      { title: 'Suffix Array Construction', description: 'Fast suffix sorting in bioinformatics and text search engines.' },
    ],
    whenToUse: [
      'When sorting large volumes of fixed-width integers or strings.',
    ],
    whenToAvoid: [
      'When key lengths vary wildly or comparison-based sorts are sufficient.',
    ],
    relatedAlgorithms: [
      { name: 'Counting Sort', path: '/sorting/counting_sort', category: 'Sorting' },
      { name: 'Bucket Sort', path: '/sorting/bucket_sort', category: 'Sorting' },
    ],
  },

  bucket_sort: {
    overview:
      'Bucket Sort distributes elements into a set of uniformly partitioned "buckets". Each bucket is then sorted individually using Insertion Sort or recursively, and the contents of the buckets are concatenated in order. It achieves linear average-case O(n + k) time for uniformly distributed data.',
    howItWorks: [
      'Range Partitioning: Divides the value interval into k uniform sub-intervals (buckets).',
      'Scatter: Distributes each array element into its corresponding bucket based on index = ⌊n × A[i]⌋.',
      'Individual Bucket Sorting: Sorts each bucket using an efficient stable algorithm like Insertion Sort.',
      'Gather: Concatenates all non-empty buckets sequentially to form the sorted result.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Buckets', detail: 'Create an array of k empty bucket lists.' },
      { step: '2. Scatter Elements', detail: 'Place each element into its corresponding bucket based on normalized value.' },
      { step: '3. Sort Each Bucket', detail: 'Apply Insertion Sort to each individual bucket.' },
      { step: '4. Gather Results', detail: 'Iterate through buckets and append elements sequentially into original array.' },
    ],
    invariants: [
      'Bucket Separation Invariant: All elements in bucket i are strictly less than all elements in bucket i + 1.',
    ],
    advantages: [
      'Linear average time O(n + k) for uniformly distributed data.',
      'Supports floating-point numbers seamlessly.',
    ],
    disadvantages: [
      'Degenerates to O(n²) if data is clustered into a single bucket (poor distribution).',
      'Requires auxiliary memory for bucket collections.',
    ],
    realWorldApplications: [
      { title: 'Uniform Floating-Point Sorting', description: 'Sorting floating-point numbers distributed uniformly in the range [0, 1).' },
      { title: 'Geographic Location Binning', description: 'Clustering GPS coordinates into spatial grid cells.' },
    ],
    whenToUse: [
      'When input numbers are floating-point values known to be uniformly distributed.',
    ],
    whenToAvoid: [
      'When data has severe clustering or high variance.',
    ],
    relatedAlgorithms: [
      { name: 'Counting Sort', path: '/sorting/counting_sort', category: 'Sorting' },
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
    ],
  },

  shell_sort: {
    overview:
      'Shell Sort is an in-place comparison sort that generalizes Insertion Sort by allowing the exchange of elements that are far apart. Using a decreasing sequence of gap values (such as Ciura or Shell sequences), it sorts distant sub-arrays first, progressively reducing the number of inversions so that final gap-1 passes execute in nearly linear time.',
    howItWorks: [
      'Gap Sequence Selection: Begins with a large gap h and reduces h systematically towards 1.',
      'h-Sorting: For a given gap h, the array is partitioned into h interleaved sub-arrays, each sorted via insertion sort.',
      'Inversion Elimination: Swapping elements spaced h positions apart eliminates multiple local inversions in a single move.',
      'Final Pass Acceleration: When h reaches 1, the array is already nearly sorted, allowing standard insertion sort to finish in O(n) time.',
    ],
    stepWalkthrough: [
      { step: '1. Select Gap Sequence', detail: 'Initialize gap h from predefined sequence (e.g., Ciura [701, 301, 132, 57, 23, 10, 4, 1]) filtered to values < n.' },
      { step: '2. Perform h-Sort Pass', detail: 'For i from h to n - 1, compare A[i] with A[i - h] and shift elements across stride h.' },
      { step: '3. Reduce Gap Size', detail: 'Select the next smaller gap in the sequence.' },
      { step: '4. Final Insertion Pass', detail: 'Complete final pass with gap h = 1 to guarantee full ascending order.' },
    ],
    invariants: [
      'h-Sorted Invariant: After an h-sort pass, A[i] ≤ A[i + h] for all valid indices i, and this property is preserved during subsequent passes.',
    ],
    advantages: [
      'Substantially faster than standard O(n²) Insertion Sort (O(n^(4/3)) to O(n log² n) depending on gap sequence).',
      'In-place algorithm requiring O(1) auxiliary memory.',
      'Zero recursion overhead; highly efficient on medium-sized arrays.',
      'Adaptive: faster on already partially sorted datasets.',
    ],
    disadvantages: [
      'Unstable: may alter the relative order of duplicate items due to long-distance swaps.',
      'Performance strongly depends on the choice of gap sequence.',
    ],
    realWorldApplications: [
      { title: 'Embedded Firmware & RTOS', description: 'Used in microcontrollers and Linux kernel routines where stack memory is strictly constrained.' },
      { title: 'Standard C Library (uClibc)', description: 'Implemented in lightweight embedded C libraries where quicksort recursion stack is prohibitive.' },
    ],
    whenToUse: [
      'When memory overhead is tightly restricted and O(1) auxiliary space is required.',
      'When medium arrays (n < 5000) need sorting without recursive call stacks.',
    ],
    whenToAvoid: [
      'When strict sorting stability is mandatory.',
      'When sorting millions of items (use Merge Sort or Quick Sort).',
    ],
    relatedAlgorithms: [
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'Comb Sort', path: '/sorting/comb_sort', category: 'Sorting' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
    ],
  },

  tim_sort: {
    overview:
      'TimSort is a high-performance adaptive hybrid sorting algorithm derived from Merge Sort and Insertion Sort, designed by Tim Peters in 2002 for Python. It exploits natural ordered subsequences ("runs") in real-world data, extends short runs using binary insertion sort, and merges runs using a strictly balanced stack collapse invariant.',
    howItWorks: [
      'minRun Calculation: Determines a minimum run size (typically 32 to 64) such that N/minRun is at or just below a power of two.',
      'Natural Run Detection: Scans linearly to identify contiguous ascending runs, reversing strictly descending runs in place.',
      'Binary Insertion Extension: If a run is shorter than minRun, extends it using binary insertion sort.',
      'Stack Collapse Invariants: Pushes runs onto a stack, merging runs when invariants A > B + C or B > C are violated to maintain balanced merge trees.',
    ],
    stepWalkthrough: [
      { step: '1. Compute minRun Threshold', detail: 'Calculate minRun based on array length n.' },
      { step: '2. Detect & Extend Natural Runs', detail: 'Find contiguous monotonic runs; reverse descending runs; pad short runs via binary insertion sort.' },
      { step: '3. Push Run onto Stack', detail: 'Track run starting index and length on the active run stack.' },
      { step: '4. Maintain Invariants & Merge', detail: 'Merge adjacent runs when collapse criteria trigger until a single sorted run covers the entire array.' },
    ],
    invariants: [
      'Stack Invariant 1: runLen[i - 2] > runLen[i - 1] + runLen[i].',
      'Stack Invariant 2: runLen[i - 1] > runLen[i].',
    ],
    advantages: [
      'Optimal O(n) best-case time complexity on partially sorted data.',
      'Strictly stable: preserves original relative order of equal keys.',
      'Guaranteed O(n log n) worst-case time complexity with low constant factors.',
      'Industry standard default sort in Python, Java (Arrays.sort for objects), Android, and V8 JavaScript.',
    ],
    disadvantages: [
      'Requires O(n) auxiliary memory for merge buffer allocation.',
      'Significantly higher code complexity than basic sorting algorithms.',
    ],
    realWorldApplications: [
      { title: 'Python Standard Library', description: 'Default sorting implementation for list.sort() and sorted().' },
      { title: 'Java Standard Library', description: 'Default algorithm for Collections.sort() and Arrays.sort(Object[]).' },
      { title: 'V8 JavaScript Engine', description: 'Powering Array.prototype.sort() for stable object sorting.' },
    ],
    whenToUse: [
      'When sorting real-world data containing pre-existing ordered segments.',
      'When guaranteed stability and worst-case O(n log n) performance are mandatory.',
    ],
    whenToAvoid: [
      'When O(1) auxiliary memory is strictly required.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'Intro Sort', path: '/sorting/intro_sort', category: 'Sorting' },
    ],
  },

  comb_sort: {
    overview:
      'Comb Sort is a significant enhancement over Bubble Sort designed by Włodzimierz Dobosiewicz in 1980 and popularized by Stephen Lacey and Richard Box. By using a shrink factor of 1.3 to reduce the comparison gap on each pass, Comb Sort rapidly moves small values located near the end of the array ("turtles") toward the front.',
    howItWorks: [
      'Large Initial Gap: Initializes gap = floor(n / 1.3), comparing elements widely separated across the array.',
      'Turtle Elimination: Swapping widely separated elements moves small values near the tail directly toward the head in single operations.',
      'Shrink Factor 1.3: Decreases the gap by dividing by 1.3 after each iteration, which empirically eliminates inversions most efficiently.',
      'Comb Sort 11 Rule: If the gap calculates to 9 or 10, it is rounded up to 11 to eliminate turtle clusters before the final gap-1 passes.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Gap', detail: 'Set gap = floor(n / 1.3).' },
      { step: '2. Apply Rule 11', detail: 'If gap == 9 or gap == 10, set gap = 11.' },
      { step: '3. Stride Comparison & Swap', detail: 'Compare A[i] and A[i + gap] across array; swap if A[i] > A[i + gap].' },
      { step: '4. Terminate on Gap 1', detail: 'Repeat until gap == 1 and an entire pass completes with zero swaps.' },
    ],
    invariants: [
      'Gap Monotonicity: Gap shrinks strictly monotonically toward 1 on each pass.',
    ],
    advantages: [
      'Dramatic performance improvement over Bubble Sort (O(n log n) average vs O(n²)).',
      'In-place sort requiring O(1) auxiliary space.',
      'Simple implementation with minimal constant memory overhead.',
    ],
    disadvantages: [
      'Unstable: large gap swaps can alter relative order of duplicate elements.',
      'Worst-case performance is still O(n²) on specific adversarial inputs.',
    ],
    realWorldApplications: [
      { title: 'Graphic Subsystems & CAD', description: 'Simple low-memory rendering pipelines where microcode simplicity is vital.' },
      { title: 'Hardware Microcontrollers', description: 'Embedded microprocessors with limited flash memory incapable of storing recursive quicksort routines.' },
    ],
    whenToUse: [
      'When an in-place, non-recursive sort faster than Bubble Sort or Insertion Sort is desired.',
    ],
    whenToAvoid: [
      'When stable sorting is required or input size exceeds millions of elements.',
    ],
    relatedAlgorithms: [
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
      { name: 'Shell Sort', path: '/sorting/shell_sort', category: 'Sorting' },
      { name: 'Cocktail Shaker Sort', path: '/sorting/cocktail_shaker_sort', category: 'Sorting' },
    ],
  },

  cocktail_shaker_sort: {
    overview:
      'Cocktail Shaker Sort (Bidirectional Bubble Sort) extends Bubble Sort by traversing the array alternately in both directions. In each pass, it bubbles the maximum unsorted value forward to the right boundary, then reverses direction to sink the minimum unsorted value backward to the left boundary.',
    howItWorks: [
      'Bidirectional Traversal: Swaps between forward scan (left-to-right) and backward scan (right-to-left).',
      'Dual Narrowing Boundaries: Maintained via left pointer (starts at 0) and right pointer (starts at n-1) that contract toward the center.',
      'Turtle Mitigation: Solves Bubble Sort\'s turtle problem where small items near the end take n passes to reach the beginning.',
      'Early Termination: Halts immediately if a complete bidirectional pass finishes with zero swaps.',
    ],
    stepWalkthrough: [
      { step: '1. Forward Pass', detail: 'Bubble largest element from left boundary to right boundary; decrement right boundary.' },
      { step: '2. Check Swaps', detail: 'If no swaps occurred in forward pass, array is sorted; break.' },
      { step: '3. Backward Pass', detail: 'Sink smallest element from right boundary down to left boundary; increment left boundary.' },
      { step: '4. Repeat until Converged', detail: 'Continue until left boundary meets or exceeds right boundary.' },
    ],
    invariants: [
      'Double Boundary Sortedness: Elements A[0..left-1] and A[right+1..n-1] are permanently sorted at all times.',
    ],
    advantages: [
      'Faster than standard Bubble Sort on arrays where small elements reside near the end.',
      'Strictly stable: maintains the relative order of duplicate items.',
      'In-place sort requiring O(1) auxiliary space.',
      'O(n) best-case time complexity on sorted inputs.',
    ],
    disadvantages: [
      'Still O(n²) average and worst-case time complexity.',
      'Significantly slower than O(n log n) algorithms on general unsorted data.',
    ],
    realWorldApplications: [
      { title: 'Pedagogical Algorithm Demonstrations', description: 'Teaching bidirectional traversal and loop invariant shrinking in computer science courses.' },
    ],
    whenToUse: [
      'When educational clarity or double-ended bubbling is needed.',
      'When arrays are nearly sorted with outliers at both boundaries.',
    ],
    whenToAvoid: [
      'In any production sorting scenario on large datasets.',
    ],
    relatedAlgorithms: [
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
      { name: 'Comb Sort', path: '/sorting/comb_sort', category: 'Sorting' },
      { name: 'Gnome Sort', path: '/sorting/gnome_sort', category: 'Sorting' },
    ],
  },

  gnome_sort: {
    overview:
      'Gnome Sort (originally proposed by Hamid Sarbazi-Azad as Stupid Sort and renamed by Dick Grune) is an elementary in-place sorting algorithm inspired by a garden gnome inspecting a line of flower pots: if the current pot is in order with the previous one, the gnome steps forward; if not, the gnome swaps them and steps backward.',
    howItWorks: [
      'Single Index Pointer: Operates with a single pointer pos starting at index 0.',
      'Forward Step on Order: If pos == 0 or A[pos] >= A[pos - 1], advances pos by 1.',
      'Backward Step on Inversion: If A[pos] < A[pos - 1], swaps the pair and decrements pos by 1.',
      'Conceptual Equivalence: Functions analogously to Insertion Sort, but moves elements using repeated adjacent swaps instead of shifting.',
    ],
    stepWalkthrough: [
      { step: '1. Position Check', detail: 'If pos == 0, advance pos to 1.' },
      { step: '2. Order Inspection', detail: 'Compare A[pos] with A[pos - 1].' },
      { step: '3. Forward or Backward Step', detail: 'If ordered, pos++. If inverted, swap A[pos] and A[pos - 1], then pos--.' },
      { step: '4. Termination', detail: 'Complete when pos reaches array length n.' },
    ],
    invariants: [
      'Prefix Verification: The sub-array A[0..pos-1] has been verified to be sorted whenever the gnome steps forward.',
    ],
    advantages: [
      'Extremely simple code with no nested loops required.',
      'In-place sorting with O(1) auxiliary memory.',
      'Stable sorting behavior.',
      'O(n) best-case time on already-sorted arrays.',
    ],
    disadvantages: [
      'O(n²) average and worst-case time complexity.',
      'High number of swap operations compared to standard Insertion Sort.',
    ],
    realWorldApplications: [
      { title: 'Embedded Tiny Microcontrollers', description: 'Micro-controllers with ultra-constrained code memory (sub-kilobyte ROM).' },
    ],
    whenToUse: [
      'When code size must be minimized to absolute bare minimum instructions.',
      'When data is already sorted or nearly sorted.',
    ],
    whenToAvoid: [
      'When sorting large datasets.',
    ],
    relatedAlgorithms: [
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
      { name: 'Cocktail Shaker Sort', path: '/sorting/cocktail_shaker_sort', category: 'Sorting' },
    ],
  },

  cycle_sort: {
    overview:
      'Cycle Sort is an in-place, unstable sorting algorithm that is theoretically optimal in terms of memory writes: it minimizes the total number of writes to the original array, performing at most n - 1 writes in the worst case. It operates by decomposing the array permutation into disjoint cyclic orbits and rotating each cycle into place.',
    howItWorks: [
      'Cyclic Decomposition: Any permutation of elements can be decomposed into disjoint cyclic paths.',
      'Rank Counting: Computes the correct target index of an item by counting how many elements in the array are strictly smaller.',
      'Direct Displacement: Places the item directly into its calculated target position, taking the displaced element into hand.',
      'Cycle Closure: Continues displacing elements along the cyclic path until returning to the cycle leader.',
    ],
    stepWalkthrough: [
      { step: '1. Select Cycle Leader', detail: 'Set cycleStart from 0 to n - 2; hold item = A[cycleStart].' },
      { step: '2. Find Destination Position', detail: 'Count elements smaller than item in A[cycleStart + 1..n - 1] to determine pos.' },
      { step: '3. Skip Duplicates', detail: 'If A[pos] == item, increment pos to handle duplicates.' },
      { step: '4. Swap & Complete Orbit', detail: 'Swap item into A[pos] and continue cycling until pos == cycleStart.' },
    ],
    invariants: [
      'Write Optimality Invariant: Each element is written to its final destination memory slot at most once.',
    ],
    advantages: [
      'Optimal memory writes: at most n - 1 writes in the worst case, and 0 writes on sorted data.',
      'In-place sort requiring O(1) auxiliary space.',
      'Ideal for systems with high write costs (flash memory, EEPROM).',
    ],
    disadvantages: [
      'O(n²) time complexity in all cases (requires O(n²) comparisons to compute ranks).',
      'Unstable: equal keys can be displaced non-sequentially.',
    ],
    realWorldApplications: [
      { title: 'Flash Memory & Solid State Writes', description: 'Storage media where write cycles cause physical wear and degrade cell longevity.' },
      { title: 'EEPROM Microcontrollers', description: 'Embedded systems with hard limits on write endurance.' },
    ],
    whenToUse: [
      'When memory write operations are extremely expensive or physically degrade the storage medium.',
    ],
    whenToAvoid: [
      'When comparison time dominates or when stable sorting is required.',
    ],
    relatedAlgorithms: [
      { name: 'Selection Sort', path: '/sorting/selection_sort', category: 'Sorting' },
      { name: 'Pigeonhole Sort', path: '/sorting/pigeonhole_sort', category: 'Sorting' },
      { name: 'Counting Sort', path: '/sorting/counting_sort', category: 'Sorting' },
    ],
  },

  pigeonhole_sort: {
    overview:
      'Pigeonhole Sort is a non-comparison integer sorting algorithm suitable when the range between the minimum and maximum element (range = max - min + 1) is approximately the same as the number of elements n. It sets up an array of "pigeonholes" for each possible value, populates the holes, and sweeps through them linearly.',
    howItWorks: [
      'Range Discovery: Identifies the minimum and maximum elements to determine the total pigeonhole count range.',
      'Hole Allocation: Allocates an array of lists/counts of size range, indexed by (val - min).',
      'Distribution: Iterates over the input array, placing each element into its corresponding pigeonhole slot.',
      'Linear Sweep: Traverses pigeonhole slots in order from 0 to range - 1, collecting elements back into the array.',
    ],
    stepWalkthrough: [
      { step: '1. Find Min and Max', detail: 'Scan array to compute minimum and maximum values; range = max - min + 1.' },
      { step: '2. Allocate Pigeonholes', detail: 'Create an array of empty lists indexed from 0 to range - 1.' },
      { step: '3. Scatter Elements', detail: 'For each element val, append to pigeonhole at index val - min.' },
      { step: '4. Gather Sorted Array', detail: 'Iterate through pigeonholes in order and write elements back sequentially.' },
    ],
    invariants: [
      'Hole Ordering Invariant: All elements in hole h are identical in value and strictly less than all elements in hole h + 1.',
    ],
    advantages: [
      'Linear time complexity O(n + range), extremely fast when range is small.',
      'Stable sorting behavior preserves duplicate item ordering.',
      'Conceptually straightforward non-comparison sorting mechanism.',
    ],
    disadvantages: [
      'Memory consumption O(range) becomes catastrophic when range >> n (e.g. [1, 1000000]).',
      'Restricted to integer keys.',
    ],
    realWorldApplications: [
      { title: 'Sensor Range Binning', description: 'Sorting discrete ADC sensor readings with known bounded ranges (e.g., 8-bit values 0-255).' },
      { title: 'Exam Grade Ranking', description: 'Ranking student test scores bounded between 0 and 100.' },
    ],
    whenToUse: [
      'When key range (max - min) is comparable to or smaller than array length n.',
    ],
    whenToAvoid: [
      'When range is significantly larger than n (use Quick Sort or Radix Sort).',
    ],
    relatedAlgorithms: [
      { name: 'Counting Sort', path: '/sorting/counting_sort', category: 'Sorting' },
      { name: 'Bucket Sort', path: '/sorting/bucket_sort', category: 'Sorting' },
      { name: 'Radix Sort', path: '/sorting/radix_sort', category: 'Sorting' },
    ],
  },

  tree_sort: {
    overview:
      'Tree Sort is a sorting algorithm that builds a Binary Search Tree (BST) from the elements of the input array and then performs an In-Order traversal (Left-Root-Right) to emit elements in sorted ascending order. Its performance depends directly on the balance of the resulting search tree.',
    howItWorks: [
      'BST Construction: Sequentially inserts each element from the array into a Binary Search Tree.',
      'Binary Search Property: For each node, all keys in its left subtree are smaller, and all keys in its right subtree are greater or equal.',
      'In-Order Traversal: Traverses the constructed BST recursively: visit left child, process current node, visit right child.',
      'Sorted Emission: Due to BST invariants, in-order traversal naturally yields elements in non-decreasing order.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Empty BST', detail: 'Create an empty root node pointer.' },
      { step: '2. Insert All Elements', detail: 'Insert each array item into the BST following binary search insertion rules.' },
      { step: '3. In-Order Traversal', detail: 'Perform Left-Root-Right traversal recursively starting at the root.' },
      { step: '4. Populate Output Array', detail: 'Write each visited node value sequentially into the destination array.' },
    ],
    invariants: [
      'BST Invariant: For any node X, all keys in X.left < X.val ≤ all keys in X.right.',
      'In-Order Sortedness: An in-order walk of a valid BST produces a monotonically non-decreasing sequence.',
    ],
    advantages: [
      'O(n log n) average time complexity with self-balancing tree variants (AVL, Red-Black).',
      'Naturally supports online sorting where data arrives continuously in real time.',
      'Dual data structure utility: provides both a sorted list and an active search index.',
    ],
    disadvantages: [
      'Degenerates to O(n²) worst-case time on already-sorted data if unbalanced BST is used.',
      'Requires O(n) pointer memory overhead for tree node child references.',
    ],
    realWorldApplications: [
      { title: 'Online Streaming Sorters', description: 'Processing continuous incoming telemetry feeds where queries and insertions occur concurrently.' },
      { title: 'Database B-Tree Index Builders', description: 'Generating indexed table stores from bulk record data.' },
    ],
    whenToUse: [
      'When data is arriving incrementally and dynamic sorted lookups are needed.',
    ],
    whenToAvoid: [
      'When maximum memory efficiency is required (use Heap Sort or Quick Sort).',
    ],
    relatedAlgorithms: [
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
    ],
  },

  strand_sort: {
    overview:
      'Strand Sort is a recursive or iterative sorting algorithm that repeatedly pulls ordered sub-sequences ("strands") from an unsorted pool of elements and merges them into an accumulating sorted output list. It achieves linear O(n) performance on already sorted lists.',
    howItWorks: [
      'Unsorted Pool: Maintained as a list containing elements that have not yet been incorporated into strands.',
      'Greedy Strand Extraction: Pulls the first element into a new strand, then scans the pool, extracting any elements greater than or equal to the last strand item.',
      'Two-Way Merge: Merges the newly extracted strand into the accumulating sorted master list.',
      'Iterative Repeat: Continues extracting and merging until the unsorted pool is completely exhausted.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Output List', detail: 'Set output = [] and pool = copy(input).' },
      { step: '2. Extract Active Strand', detail: 'Pull first pool item into strand; greedily append non-decreasing items from pool.' },
      { step: '3. Merge into Output', detail: 'Execute two-way sorted merge of active strand with current output list.' },
      { step: '4. Repeat until Pool Empty', detail: 'Continue until all elements reside in the output list.' },
    ],
    invariants: [
      'Strand Monotonicity: Each extracted strand is strictly non-decreasing.',
      'Output Sortedness: The accumulated output list remains sorted after every merge step.',
    ],
    advantages: [
      'O(n) best-case time complexity when input is already sorted.',
      'Stable sorting behavior preserves duplicate item ordering.',
      'Highly efficient when implemented on linked lists due to O(1) removal without element shifting.',
    ],
    disadvantages: [
      'O(n²) worst-case time complexity on reverse-sorted inputs (each strand has length 1).',
      'Requires auxiliary list storage for the remainder pool, active strand, and output.',
    ],
    realWorldApplications: [
      { title: 'Linked List Sorters', description: 'Ideal for singly-linked lists where nodes can be spliced and merged with pointer rewiring.' },
    ],
    whenToUse: [
      'When sorting data structures organized as linked lists rather than contiguous arrays.',
      'When input contains long runs of pre-sorted elements.',
    ],
    whenToAvoid: [
      'On reverse-sorted arrays or when contiguous array shifting overhead is high.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Insertion Sort', path: '/sorting/insertion_sort', category: 'Sorting' },
      { name: 'TimSort', path: '/sorting/tim_sort', category: 'Sorting' },
    ],
  },

  pancake_sort: {
    overview:
      'Pancake Sort is a mathematical sorting algorithm in which the only allowable operation is reversing elements from the beginning of the list up to a given index k ("flipping a prefix with a spatula"). It is famous for its connection to prefix reversal combinatorial mathematics studied by Bill Gates and Christos Papadimitriou.',
    howItWorks: [
      'Spatula Flip Operation: Reverses the sub-array A[0..k] in place.',
      'Unsorted Suffix Boundary: Operates with a contracting boundary currSize from n down to 2.',
      'Flip 1 (Bring Max to Front): Finds maximum element in A[0..currSize - 1] and flips prefix of size maxIdx + 1 so max is at index 0.',
      'Flip 2 (Place Max at Suffix): Flips prefix of size currSize, placing the maximum element at index currSize - 1.',
    ],
    stepWalkthrough: [
      { step: '1. Set Boundary', detail: 'Initialize currSize = n.' },
      { step: '2. Locate Maximum', detail: 'Find index maxIdx of maximum value in A[0..currSize - 1].' },
      { step: '3. Flip Max to Index 0', detail: 'If maxIdx != 0, flip prefix [0..maxIdx].' },
      { step: '4. Flip Max to Target Suffix', detail: 'Flip prefix [0..currSize - 1] to place max at currSize - 1; decrement currSize.' },
    ],
    invariants: [
      'Prefix Reversal Invariant: Any prefix flip preserves the multiset of array elements.',
      'Suffix Sortedness: Elements from index currSize to n - 1 are in their final sorted positions.',
    ],
    advantages: [
      'Guaranteed to sort in at most 2n - 3 prefix reversals.',
      'Operates with extremely constrained primitive actions (prefix reversals only).',
      'Important theoretical model in computational biology and genome rearrangement.',
    ],
    disadvantages: [
      'O(n²) time complexity due to repeated prefix scans and reversals.',
      'Unstable sorting behavior.',
    ],
    realWorldApplications: [
      { title: 'Comparative Genomics', description: 'Modeling synteny block reversals and evolutionary mutations between species genomes.' },
      { title: 'Automated Robotic Flippers', description: 'Sorting physical stackable items where only top-spatula inversion is mechanically feasible.' },
    ],
    whenToUse: [
      'In mathematical combinatorial studies and genome rearrangement analysis.',
      'When hardware actuators only support prefix inversion.',
    ],
    whenToAvoid: [
      'In conventional software sorting where direct indexed writes and swaps are available.',
    ],
    relatedAlgorithms: [
      { name: 'Selection Sort', path: '/sorting/selection_sort', category: 'Sorting' },
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
      { name: 'Cycle Sort', path: '/sorting/cycle_sort', category: 'Sorting' },
    ],
  },

  stooge_sort: {
    overview:
      'Stooge Sort is a recursive sorting algorithm with an unusually high time complexity of O(n^(log 3 / log 1.5)) ≈ O(n^2.7095). It sorts an array by comparing endpoints, swapping them if out of order, and recursively sorting the first 2/3, the last 2/3, and the first 2/3 again.',
    howItWorks: [
      'Endpoint Comparison: If the first element is greater than the last element, swap them.',
      'Recursive Partitioning: If the partition length is 3 or greater, calculate third length t = floor(length / 3).',
      'Overlapping Recursion 1: Recursively sort the first 2/3 (indices low to high - t).',
      'Overlapping Recursion 2: Recursively sort the last 2/3 (indices low + t to high).',
      'Overlapping Recursion 3: Recursively sort the first 2/3 again to ensure correct overall ordering.',
    ],
    stepWalkthrough: [
      { step: '1. Compare Endpoints', detail: 'If A[low] > A[high], swap A[low] and A[high].' },
      { step: '2. Check Base Case', detail: 'If high - low + 1 < 3, return.' },
      { step: '3. Calculate Third Size', detail: 't = floor((high - low + 1) / 3).' },
      { step: '4. Overlapping Recursion', detail: 'Recurse on [low..high - t], then [low + t..high], then [low..high - t] again.' },
    ],
    invariants: [
      'Two-Thirds Overlap Invariant: The largest elements are guaranteed to move into the upper third after the first two recursive calls, and the final call settles the lower two thirds.',
    ],
    advantages: [
      'Fascinating theoretical recursive structure used in complexity analysis education.',
      'In-place sort requiring no auxiliary memory beyond the recursion stack.',
    ],
    disadvantages: [
      'Extremely slow: O(n^2.71) time complexity is slower than even Bubble Sort.',
      'Deep recursion call stack O(log n).',
    ],
    realWorldApplications: [
      { title: 'Algorithm Complexity Benchmarking', description: 'Used as an adversarial pedagogical example when teaching Master Theorem and recursion trees.' },
    ],
    whenToUse: [
      'Strictly for theoretical computer science education and recursive analysis.',
    ],
    whenToAvoid: [
      'In all production applications.',
    ],
    relatedAlgorithms: [
      { name: 'Merge Sort', path: '/sorting/merge_sort', category: 'Sorting' },
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
      { name: 'Bubble Sort', path: '/sorting/bubble_sort', category: 'Sorting' },
    ],
  },

  intro_sort: {
    overview:
      'Introsort (Introspective Sort) is a hybrid sorting algorithm invented by David Musser in 1997. It begins with Quick Sort to take advantage of its fast average-case performance, monitors recursion depth, and switches to Heap Sort if depth exceeds 2 × floor(log2(n)) to eliminate Quick Sort\'s O(n²) worst-case degradation. Small sub-arrays are sorted via Insertion Sort.',
    howItWorks: [
      'Quick Sort Primary: Partitions sub-arrays using median-of-three or Lomuto/Hoare partitioning.',
      'Depth Limit Monitoring: Computes depth limit = 2 × floor(log2(n)). Increments depth on each recursive call.',
      'Heap Sort Fallback: If recursion depth reaches 0, immediately switches that partition to Heap Sort, guaranteeing O(n log n) worst-case time.',
      'Insertion Sort for Small Slices: Partitions with size ≤ 5 elements switch to Insertion Sort for optimal low-overhead processing.',
    ],
    stepWalkthrough: [
      { step: '1. Set Depth Limit', detail: 'Calculate maxDepth = 2 * floor(log2(n)).' },
      { step: '2. Check Subarray Size', detail: 'If high - low + 1 <= 5, sort partition with Insertion Sort.' },
      { step: '3. Check Depth Limit', detail: 'If depthLimit == 0, sort partition with Heap Sort.' },
      { step: '4. Quick Sort Partition', detail: 'Otherwise, partition array around pivot and recurse with depthLimit - 1.' },
    ],
    invariants: [
      'Worst-Case Bound Invariant: Maximum comparison count is strictly bounded by O(n log n) due to the Heap Sort safety net.',
    ],
    advantages: [
      'Guaranteed O(n log n) worst-case time with the high average-case speed of Quick Sort.',
      'In-place sort requiring only O(log n) stack space.',
      'Defeats Quick Sort killer adversarial test patterns (anti-quicksort payloads).',
      'The standard default sorting algorithm for C++ std::sort in libstdc++ and LLVM libc++.',
    ],
    disadvantages: [
      'Unstable: equal elements can be reordered during Quicksort and Heapsort phases.',
    ],
    realWorldApplications: [
      { title: 'C++ Standard Library (std::sort)', description: 'The official implementation underlying std::sort in GCC libstdc++ and Clang libc++.' },
      { title: 'Microsoft .NET Runtime', description: 'Used in Array.Sort and List.Sort for primitive generic types.' },
    ],
    whenToUse: [
      'When building high-performance systems where both average speed and worst-case O(n log n) safety are required.',
    ],
    whenToAvoid: [
      'When sorting stability is required (use TimSort or Merge Sort).',
    ],
    relatedAlgorithms: [
      { name: 'Quick Sort', path: '/sorting/quicksort', category: 'Sorting' },
      { name: 'Heap Sort', path: '/sorting/heap_sort', category: 'Sorting' },
      { name: 'TimSort', path: '/sorting/tim_sort', category: 'Sorting' },
    ],
  },

  // ==========================================
  // SEARCHING ALGORITHMS
  // ==========================================
  linear_search: {
    overview:
      'Linear Search (Sequential Search) is the simplest search algorithm. It inspects every element in a collection one by one from beginning to end until a match is found or the collection is exhausted. It requires zero pre-conditions and operates on both unsorted and sorted data structures.',
    howItWorks: [
      'Sequential Scanning: Begins at index 0 and advances incrementally to index n - 1.',
      'Element Comparison: Evaluates current element A[i] against target value.',
      'Immediate Termination: Returns index i immediately upon match detection.',
      'Exhaustion Check: If loop reaches end of array without matching, returns -1 (not found).',
    ],
    stepWalkthrough: [
      { step: '1. Start at Beginning', detail: 'Set index pointer i = 0.' },
      { step: '2. Compare with Target', detail: 'Compare A[i] with target value.' },
      { step: '3. Match Check', detail: 'If A[i] == target, return index i.' },
      { step: '4. Increment or Terminate', detail: 'If i < n - 1, increment i and repeat. Otherwise, return -1.' },
    ],
    invariants: [
      'Absence Invariant: For all k < i, A[k] != target.',
    ],
    advantages: [
      'Works on unsorted arrays and linked lists without prior preparation.',
      'O(1) auxiliary space.',
      'O(1) best case if target is at index 0.',
    ],
    disadvantages: [
      'O(n) linear search time: slow for large datasets.',
    ],
    realWorldApplications: [
      { title: 'Searching Unsorted Small Lists', description: 'Looking up items in small configs or user inputs.' },
      { title: 'Single-Pass Streaming Filters', description: 'Searching logs or streaming network packets.' },
    ],
    whenToUse: [
      'When the collection is unsorted and will only be searched once or twice.',
      'When collection size is very small (n < 20).',
    ],
    whenToAvoid: [
      'When performing repeated searches on large datasets (sort once and use Binary Search or Hash Table).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Hash Table', path: '/basic_dsa/hash_table', category: 'Data Structures' },
    ],
  },

  binary_search: {
    overview:
      'Binary Search is an optimal divide-and-conquer search algorithm for sorted arrays. By comparing the search target with the middle element, it eliminates half of the remaining search space in each step, achieving guaranteed O(log n) logarithmic time complexity.',
    howItWorks: [
      'Pre-condition: Requires array to be sorted in ascending order.',
      'Midpoint Calculation: Computes mid = low + ⌊(high - low) / 2⌋ (safeguarding against integer overflow).',
      'Three-Way Comparison: If A[mid] == target, returns mid; if A[mid] < target, discards left half; if A[mid] > target, discards right half.',
      'Logarithmic Reduction: Search interval halves in each iteration until low > high.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Pointers', detail: 'Set low = 0 and high = n - 1.' },
      { step: '2. Compute Midpoint', detail: 'Calculate mid = Math.floor((low + high) / 2).' },
      { step: '3. Compare & Halve', detail: 'If A[mid] == target, return mid. If A[mid] < target, set low = mid + 1. If A[mid] > target, set high = mid - 1.' },
      { step: '4. Termination Check', detail: 'Repeat while low ≤ high. If low > high, target is absent; return -1.' },
    ],
    invariants: [
      'Search Interval Invariant: If target exists in array, it is strictly within A[low..high].',
    ],
    advantages: [
      'Logarithmic O(log n) time: can search 1,000,000,000 elements in at most 30 comparisons.',
      'O(1) auxiliary space in iterative implementation.',
    ],
    disadvantages: [
      'Requires pre-sorted array: sorting an unsorted array takes O(n log n).',
      'Requires random access: inefficient on linked lists.',
    ],
    realWorldApplications: [
      { title: 'Database Index B-Tree Searching', description: 'Searching sorted keys inside B-Tree disk pages.' },
      { title: 'Git Bisect', description: 'Binary searching commit history to isolate the commit that introduced a regression.' },
      { title: 'Numeric Optimization & Root Finding', description: 'Bisection method solving continuous mathematical equations.' },
    ],
    whenToUse: [
      'When searching sorted collections with random index access.',
      'When performing repeated queries on static or infrequently mutated datasets.',
    ],
    whenToAvoid: [
      'When the dataset is unsorted and queried only once.',
      'When data is stored in a linked list without O(1) random access.',
    ],
    relatedAlgorithms: [
      { name: 'Linear Search', path: '/searching/linear_search', category: 'Searching' },
      { name: 'Ternary Search', path: '/searching/ternary_search', category: 'Searching' },
      { name: 'Interpolation Search', path: '/searching/interpolation_search', category: 'Searching' },
    ],
  },

  jump_search: {
    overview:
      'Jump Search (Block Search) searches a sorted array by jumping ahead by fixed steps of size m = ⌊√n⌋ until an element greater than the target is found, then performs a linear search backward within that block. It achieves O(√n) time complexity, bridging the gap between linear and binary search.',
    howItWorks: [
      'Optimal Block Size: Step size m = ⌊√n⌋ mathematically minimizes total jumps and linear checks.',
      'Block Skipping: Compares A[m], A[2m], A[3m]... to target to bypass blocks of elements.',
      'Local Linear Search: Once A[k × m] > target, linear search scans backward from index (k - 1) × m.',
    ],
    stepWalkthrough: [
      { step: '1. Compute Step Size', detail: 'Set step = Math.floor(Math.sqrt(n)), prev = 0.' },
      { step: '2. Jump Ahead', detail: 'While A[Math.min(step, n) - 1] < target, advance prev = step and step += Math.floor(Math.sqrt(n)).' },
      { step: '3. Boundary Check', detail: 'If prev ≥ n, target does not exist; return -1.' },
      { step: '4. Linear Search Block', detail: 'Iterate from prev up to Math.min(step, n) - 1; if match found, return index.' },
    ],
    invariants: [
      'Block Invariant: Target, if present, resides within index range [prev, min(step, n) - 1].',
    ],
    advantages: [
      'O(√n) time is significantly faster than O(n) linear search.',
      'Jumps strictly backward only once: ideal for systems where backward seeking is expensive.',
    ],
    disadvantages: [
      'Slower than Binary Search O(log n).',
      'Requires sorted data.',
    ],
    realWorldApplications: [
      { title: 'One-Way Media / Tape Drives', description: 'Searching data streams where seeking forward is cheap but seeking backward is slow.' },
    ],
    whenToUse: [
      'When jumping forward is substantially cheaper than jumping backward.',
    ],
    whenToAvoid: [
      'When full random access is available (Binary Search is strictly superior).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Linear Search', path: '/searching/linear_search', category: 'Searching' },
    ],
  },

  interpolation_search: {
    overview:
      'Interpolation Search is an improvement over Binary Search for sorted arrays where values are uniformly distributed. Instead of always checking the middle, it estimates the target position using linear interpolation formula: pos = low + ⌊((target - A[low]) / (A[high] - A[low])) × (high - low)⌋, achieving average O(log log n) time.',
    howItWorks: [
      'Proportional Estimation: Models real-world phonebook lookups (looking up a name starting with "Z" near the end).',
      'Interpolation Formula: Calculates probe index based on value magnitude relative to range bounds.',
      'O(log log n) Average Time: For uniformly distributed values, search interval shrinks super-exponentially.',
    ],
    stepWalkthrough: [
      { step: '1. Bounds & Value Check', detail: 'Verify low ≤ high and A[low] ≤ target ≤ A[high].' },
      { step: '2. Compute Probe Position', detail: 'Calculate pos = low + Math.floor(((target - A[low]) * (high - low)) / (A[high] - A[low])).' },
      { step: '3. Evaluate Probe', detail: 'If A[pos] == target, return pos. If A[pos] < target, low = pos + 1. If A[pos] > target, high = pos - 1.' },
      { step: '4. Repeat or Terminate', detail: 'Continue until found or target falls outside range.' },
    ],
    invariants: [
      'Interpolation Invariant: Target value resides within [A[low], A[high]] at each iteration.',
    ],
    advantages: [
      'Average-case O(log log n) time on uniformly distributed data (faster than binary search).',
      'Minimizes total memory access probes by calculating expected target location directly.',
    ],
    disadvantages: [
      'Degenerates to O(n) worst-case time on exponentially distributed or heavily skewed data.',
      'More complex arithmetic operations (division and multiplication) per probe.',
    ],
    realWorldApplications: [
      { title: 'Uniformly Distributed Telemetry Indexes', description: 'Searching time-series timestamps sampled at regular fixed intervals.' },
    ],
    whenToUse: [
      'When keys are sorted AND known to follow a uniform probability distribution.',
    ],
    whenToAvoid: [
      'When data has severe clustering or non-linear distributions (use Binary Search).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Exponential Search', path: '/searching/exponential_search', category: 'Searching' },
    ],
  },

  exponential_search: {
    overview:
      'Exponential Search (Doubling Search) finds the range in which a target element resides by testing powers of 2 (1, 2, 4, 8, 16...) until an element greater than the target is found, then performs a Binary Search within that bounded range. It is especially useful for unbounded or infinite sorted arrays.',
    howItWorks: [
      'Range Bounding: Starts at index 1 and repeatedly doubles i *= 2 until A[i] >= target or i >= n.',
      'Subarray Binary Search: Executes binary search on the isolated sub-range [i/2, min(i, n - 1)].',
      'O(log i) Time: Where i is the actual index position of the target element.',
    ],
    stepWalkthrough: [
      { step: '1. Check Index 0', detail: 'If A[0] == target, return 0.' },
      { step: '2. Find Upper Bound by Doubling', detail: 'Set bound = 1; while bound < n and A[bound] < target, bound *= 2.' },
      { step: '3. Set Binary Search Range', detail: 'Configure low = bound / 2, high = Math.min(bound, n - 1).' },
      { step: '4. Execute Binary Search', detail: 'Run standard binary search on A[low..high].' },
    ],
    invariants: [
      'Range Bounding Invariant: Target resides strictly in [bound / 2, min(bound, n - 1)].',
    ],
    advantages: [
      'Excels when target is near the beginning of the array: runs in O(log i) time instead of O(log n).',
      'Works on unbounded or infinite arrays where the length n is not known beforehand.',
    ],
    disadvantages: [
      'Requires sorted data.',
    ],
    realWorldApplications: [
      { title: 'Infinite Stream Lookups', description: 'Searching sorted continuous data streams with unknown total length.' },
      { title: 'Unbounded Disk Logs', description: 'Searching append-only sorted log files.' },
    ],
    whenToUse: [
      'When searching unbounded arrays or when target is likely near the start.',
    ],
    whenToAvoid: [
      'When array size is known and target is uniformly distributed (standard Binary Search is simpler).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Jump Search', path: '/searching/jump_search', category: 'Searching' },
    ],
  },

  ternary_search: {
    overview:
      'Ternary Search is a divide-and-conquer search algorithm that divides a sorted array into three equal parts using two midpoints: mid1 = low + ⌊(high - low)/3⌋ and mid2 = high - ⌊(high - low)/3⌋. It eliminates two-thirds of the search space in each step, executing in O(log₃ n) time. It is also widely used in continuous optimization to find the extremum of unimodal functions.',
    howItWorks: [
      'Dual Midpoints: Divides interval [low, high] into three segments: [low, mid1-1], [mid1+1, mid2-1], [mid2+1, high].',
      'Three-Way Partitioning: Compares target against A[mid1] and A[mid2] to determine which third to discard.',
      'Unimodal Optimization: Also optimizes unimodal mathematical curves where values increase to a peak and then decrease.',
    ],
    stepWalkthrough: [
      { step: '1. Compute Dual Midpoints', detail: 'mid1 = low + Math.floor((high - low) / 3), mid2 = high - Math.floor((high - low) / 3).' },
      { step: '2. Check Matches', detail: 'If A[mid1] == target, return mid1. If A[mid2] == target, return mid2.' },
      { step: '3. Determine Active Third', detail: 'If target < A[mid1], high = mid1 - 1. Else if target > A[mid2], low = mid2 + 1. Else low = mid1 + 1, high = mid2 - 1.' },
      { step: '4. Repeat', detail: 'Continue until target is found or low > high.' },
    ],
    invariants: [
      'Trisection Invariant: If target is present, it resides within one of the three segments.',
    ],
    advantages: [
      'Reduces search space to one-third per iteration.',
      'Unbeatable for finding peaks or valleys of continuous unimodal mathematical functions.',
    ],
    disadvantages: [
      'Requires up to 4 comparisons per step for discrete arrays, making it slower in practice than Binary Search despite log₃ n.',
    ],
    realWorldApplications: [
      { title: 'Unimodal Function Optimization', description: 'Finding the maximum or minimum of unimodal mathematical functions in graphics and game physics.' },
    ],
    whenToUse: [
      'When optimizing unimodal continuous functions.',
    ],
    whenToAvoid: [
      'When searching discrete sorted arrays (Binary Search makes fewer total comparisons).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Fibonacci Search', path: '/searching/fibonacci_search', category: 'Searching' },
    ],
  },

  fibonacci_search: {
    overview:
      'Fibonacci Search is a comparison-based search algorithm for sorted arrays that divides the search interval using Fibonacci numbers. Unlike Binary Search which uses division by 2, Fibonacci Search uses only addition and subtraction to calculate split points, making it advantageous on low-power hardware lacking fast hardware division units.',
    howItWorks: [
      'Fibonacci Split: Uses the identity Fib(k) = Fib(k - 1) + Fib(k - 2) to divide the search space.',
      'Zero Division: Probe positions are calculated purely through addition and subtraction.',
      'Asymptotic Efficiency: Achieves O(log n) time complexity matching binary search.',
    ],
    stepWalkthrough: [
      { step: '1. Find Smallest Fibonacci Number', detail: 'Find Fib(k) such that Fib(k) ≥ n.' },
      { step: '2. Calculate Probe Index', detail: 'Set i = Math.min(offset + Fib(k-2), n - 1).' },
      { step: '3. Compare with Target', detail: 'If target > A[i], cut to Fib(k-1) and update offset = i. If target < A[i], cut to Fib(k-2). If match, return i.' },
      { step: '4. Termination', detail: 'Repeat until found or Fib(k) ≤ 1.' },
    ],
    invariants: [
      'Fibonacci Bounding Invariant: Search space length corresponds to a Fibonacci number at each iteration.',
    ],
    advantages: [
      'Requires only addition and subtraction: zero division or multiplication hardware required.',
      'O(log n) time complexity.',
    ],
    disadvantages: [
      'More complex to implement than binary search.',
    ],
    realWorldApplications: [
      { title: 'Low-Power Embedded Microcontrollers', description: 'CPUs without hardware division units running fast sorted lookups.' },
    ],
    whenToUse: [
      'When deploying on hardware architectures where CPU division operations are costly.',
    ],
    whenToAvoid: [
      'On modern x86/ARM processors where hardware division is instantaneous.',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Ternary Search', path: '/searching/ternary_search', category: 'Searching' },
    ],
  },

  sublist_search: {
    overview:
      'Sublist Search (Subarray / Pattern Matching) determines whether a contiguous sequence of elements (pattern) appears within a larger host list (main list), returning the starting index of the first match or verifying presence.',
    howItWorks: [
      'Sliding Pattern Alignment: Compares pattern from index 0 across all valid start positions i in [0..n-m].',
      'Prefix Verification: Checks element pairs main[i+j] and pattern[j] sequentially.',
      'Mismatch Recovery: On mismatch at offset j, resets sublist pointer and advances main list window by 1.',
      'Early Termination: Terminates immediately once all m elements match or if remaining main list is shorter than pattern.',
    ],
    stepWalkthrough: [
      { step: '1. Length Validation', detail: 'Verify pattern length m <= main list length n. If m > n, match is impossible.' },
      { step: '2. Align Pattern Window', detail: 'Align pattern starting at main index i.' },
      { step: '3. Compare Elements', detail: 'Iterate j from 0 to m-1; compare main[i+j] with pattern[j].' },
      { step: '4. Match or Shift', detail: 'If all m elements match, return i. On mismatch, advance i and repeat.' },
    ],
    invariants: [
      'Window Invariant: Any candidate occurrence must begin at an index 0 <= i <= n - m.',
    ],
    advantages: [
      'Simple and intuitive implementation requiring O(1) auxiliary space.',
      'Works on generic arrays and linked lists without pre-computation.',
    ],
    disadvantages: [
      'Worst-case O(n · m) time complexity on redundant repetitive patterns (KMP improves this to O(n + m)).',
    ],
    realWorldApplications: [
      { title: 'Text & Keyword Searching', description: 'Finding exact phrases or substrings in documents and codebases.' },
      { title: 'Packet Payload Inspection', description: 'Network security firewalls matching signature byte patterns in streaming packets.' },
    ],
    whenToUse: [
      'When searching for small patterns in moderate-sized sequences.',
    ],
    whenToAvoid: [
      'When searching large texts repeatedly with long repetitive patterns (use KMP or Boyer-Moore).',
    ],
    relatedAlgorithms: [
      { name: 'Linear Search', path: '/searching/linear_search', category: 'Searching' },
      { name: 'Sliding Window Search', path: '/searching/sliding_window', category: 'Searching' },
    ],
  },

  binary_search_on_answer: {
    overview:
      'Binary Search on Answer solves optimization problems by binary searching over the domain of possible answers [low, high] rather than search array elements. It relies on a monotonic predicate isFeasible(x) where if x is feasible, all values greater (or lesser) than x are also feasible.',
    howItWorks: [
      'Monotonic Predicate: Identifies a decision function isFeasible(capacity) that is strictly monotonic.',
      'Domain Identification: Defines lower bound low (min possible answer) and upper bound high (max possible answer).',
      'Midpoint Evaluation: Computes mid and evaluates predicate in polynomial time (typically O(n)).',
      'Search Space Halving: Shrinks domain to [low..mid-1] or [mid+1..high] based on predicate outcome.',
    ],
    stepWalkthrough: [
      { step: '1. Bound Answer Range', detail: 'Set low = max(arr) and high = sum(arr).' },
      { step: '2. Compute Mid Candidate', detail: 'Calculate mid = Math.floor((low + high) / 2).' },
      { step: '3. Verify Feasibility', detail: 'Simulate allocation: count partitions needed with max capacity mid.' },
      { step: '4. Update Domain', detail: 'If feasible, record best answer = mid and test lower half high = mid - 1. Else low = mid + 1.' },
    ],
    invariants: [
      'Monotonicity Invariant: For all x >= optimal, isFeasible(x) is true; for all x < optimal, isFeasible(x) is false.',
    ],
    advantages: [
      'Turns complex NP-hard looking minimax optimization problems into straightforward O(n log(range)) algorithms.',
      'Guaranteed convergence to the globally optimal threshold.',
    ],
    disadvantages: [
      'Requires problem to exhibit strict monotonicity with respect to the predicate.',
    ],
    realWorldApplications: [
      { title: 'Resource & Capacity Planning', description: 'Finding minimum truck capacity to ship packages across D days (LeetCode 1011).' },
      { title: 'Painter Partition & Book Allocation', description: 'Equitably distributing workload across K workers to minimize peak time.' },
    ],
    whenToUse: [
      'When asked to find the minimum possible maximum, or maximum possible minimum value.',
    ],
    whenToAvoid: [
      'When the feasibility predicate is non-monotonic or exhibits local oscillations.',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Ternary Search', path: '/searching/ternary_search', category: 'Searching' },
    ],
  },

  two_pointers: {
    overview:
      'The Two Pointers Technique uses two converging or co-directional index references to traverse a sequence simultaneously. In sorted array target sum problems, starting one pointer at the beginning and the other at the end achieves optimal O(n) linear search without hash table memory.',
    howItWorks: [
      'Opposing Convergence: Left pointer starts at index 0 (smallest); right pointer starts at index n-1 (largest).',
      'Current Sum Evaluation: Calculates sum = arr[left] + arr[right].',
      'Directional Shift: If sum < target, left++ increases the sum; if sum > target, right-- decreases the sum.',
      'Linear Convergence: Pointers move monotonically inward, inspecting each element at most once.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Pointers', detail: 'Set left = 0 and right = n - 1 on sorted array.' },
      { step: '2. Compute Sum', detail: 'Evaluate sum = arr[left] + arr[right].' },
      { step: '3. Compare with Target', detail: 'If sum == target, return [left, right]. If sum < target, left++. If sum > target, right--.' },
      { step: '4. Terminate', detail: 'Continue while left < right. If left >= right, no such pair exists.' },
    ],
    invariants: [
      'Search Boundary Invariant: If a valid pair exists, its indices must reside within [left, right].',
    ],
    advantages: [
      'O(n) linear time without allocating auxiliary memory: runs in strictly O(1) extra space.',
      'Exceptional cache locality and minimal branch misprediction.',
    ],
    disadvantages: [
      'Requires array to be pre-sorted: if unsorted, sorting costs O(n log n).',
    ],
    realWorldApplications: [
      { title: 'Sorted Two-Sum / Three-Sum', description: 'Finding numbers that sum to a zero or target balance in financial ledgers.' },
      { title: 'Container with Most Water', description: 'Computing maximum geometric area enclosed between vertical coordinate lines.' },
    ],
    whenToUse: [
      'When searching pairs in sorted data where auxiliary hash memory is restricted.',
    ],
    whenToAvoid: [
      'When data is unsorted and queried only once (hash map offers O(n) without sorting).',
    ],
    relatedAlgorithms: [
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
      { name: 'Sliding Window Search', path: '/searching/sliding_window', category: 'Searching' },
    ],
  },

  sliding_window: {
    overview:
      'The Sliding Window Technique maintains an active contiguous subsegment [left..right] that dynamically expands and contracts to search for target sums, maximum metrics, or substring properties in amortized O(n) linear time.',
    howItWorks: [
      'Right Boundary Expansion: Iterates right pointer from 0 to n-1, adding new elements into running window state.',
      'Left Boundary Contraction: When window sum exceeds target or violates constraints, advances left pointer to shrink window.',
      'Running State Maintenance: Updates state incrementally (add incoming element, subtract outgoing element) in O(1).',
      'Amortized O(n) Efficiency: Both pointers move strictly forward, yielding 2n operations total.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Window', detail: 'Set left = 0, currentSum = 0.' },
      { step: '2. Expand Right', detail: 'Add arr[right] to currentSum.' },
      { step: '3. Contract Left', detail: 'While currentSum > target and left < right, subtract arr[left] and increment left.' },
      { step: '4. Check Target', detail: 'If currentSum == target, return window range [left..right].' },
    ],
    invariants: [
      'Contiguity Invariant: Active window [left..right] always represents an uninterrupted subsegment.',
    ],
    advantages: [
      'Converts brute-force O(n²) nested loop searches into single-pass O(n) algorithms.',
      'O(1) extra memory overhead.',
    ],
    disadvantages: [
      'Variable-size window expansion/contraction requires positive numbers for monotonic sum behavior.',
    ],
    realWorldApplications: [
      { title: 'Network Congestion & Rate Limiting', description: 'Sliding window protocol regulating TCP packet throughput.' },
      { title: 'Financial Moving Averages', description: 'Computing rolling metrics and volume thresholds over real-time tick data.' },
    ],
    whenToUse: [
      'When searching for contiguous subarrays or substrings with target constraints.',
    ],
    whenToAvoid: [
      'When searching non-contiguous subsequences or when negative numbers break monotonicity.',
    ],
    relatedAlgorithms: [
      { name: 'Two Pointers Search', path: '/searching/two_pointers', category: 'Searching' },
      { name: 'Sublist Search', path: '/searching/sublist_search', category: 'Searching' },
    ],
  },

  hash_search: {
    overview:
      'Hash-Based Search uses a hash function to map arbitrary keys directly to bucket indices in a hash table. It achieves average O(1) constant-time search detection, resolving collisions via separate chaining or open addressing.',
    howItWorks: [
      'Direct Key Hashing: Computes bucket slot h = hash(key) = (key % m + m) % m in O(1) time.',
      'Instant Bucket Navigation: Directly accesses bucket array index without sequential comparisons.',
      'Collision Resolution: In separate chaining, traverses the linked chain of elements sharing the same hash slot.',
      'Constant-Time Performance: When load factor α = n/m is low, chains are short (1-2 items), yielding O(1) average lookup.',
    ],
    stepWalkthrough: [
      { step: '1. Compute Hash Index', detail: 'Evaluate h = hash(target) = ((target % m) + m) % m.' },
      { step: '2. Inspect Bucket Slot', detail: 'Check bucket[h]. If empty, target is absent in O(1) time.' },
      { step: '3. Traverse Collision Chain', detail: 'Iterate entries in bucket[h]; compare each element value with target.' },
      { step: '4. Return Result', detail: 'If match found, return original index. If chain exhausted, return -1.' },
    ],
    invariants: [
      'Deterministic Mapping Invariant: If key exists in table, it must reside in bucket[hash(key)].',
    ],
    advantages: [
      'Average O(1) constant-time search: drastically faster than O(n) linear search or O(log n) binary search.',
      'Does not require data to be sorted.',
    ],
    disadvantages: [
      'Requires auxiliary O(n) memory for hash table buckets and pointers.',
      'Worst-case O(n) if pathological hash collisions occur.',
    ],
    realWorldApplications: [
      { title: 'Database Index & In-Memory Caches', description: 'Redis key lookups, Memcached, and database hash join algorithms.' },
      { title: 'Compiler Symbol Tables', description: 'Looking up variable identifiers and functions in programming language compilers.' },
    ],
    whenToUse: [
      'When frequent lookups are performed on large datasets and auxiliary memory is available.',
    ],
    whenToAvoid: [
      'When memory is extremely constrained or when range queries (min, max, successor) are required.',
    ],
    relatedAlgorithms: [
      { name: 'Hash Table', path: '/basic_dsa/hash_table', category: 'Data Structures' },
      { name: 'Linear Search', path: '/searching/linear_search', category: 'Searching' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  bfs: {
    overview:
      'Breadth-First Search (BFS) is a fundamental graph and tree traversal algorithm. It explores vertices level by level in concentric circles outward from a starting source node, discovering all immediate neighbors at depth d before moving on to nodes at depth d + 1. It guarantees the shortest path on unweighted graphs.',
    howItWorks: [
      'FIFO Queue: Discovered vertices are enqueued and processed in chronological order.',
      'Visited Tracking: A visited set prevents revisiting nodes and avoiding infinite loops in cyclic graphs.',
      'Level-by-Level Exploration: Explores all nodes at distance 1, then distance 2, etc.',
      'Shortest Path Guarantee: Because edges are unweighted, the first time a target node is visited is guaranteed to be via the fewest edges.',
    ],
    stepWalkthrough: [
      { step: '1. Initialize Queue & Visited Set', detail: 'Enqueue start node and mark as visited.' },
      { step: '2. Dequeue Current Node', detail: 'Extract front node u from queue.' },
      { step: '3. Explore Adjacent Neighbors', detail: 'For each unvisited neighbor v of u: mark v as visited, record parent[v] = u, and enqueue v.' },
      { step: '4. Repeat Until Empty', detail: 'Continue until queue is empty or target node is discovered.' },
    ],
    invariants: [
      'Monotonic Distance Invariant: Nodes are dequeued in non-decreasing order of distance from source.',
    ],
    advantages: [
      'Guarantees shortest path on unweighted graphs.',
      'Never gets trapped in infinite depth branches (unlike DFS without depth limits).',
    ],
    disadvantages: [
      'High memory consumption: stores up to O(V) nodes in the frontier queue for wide graphs.',
    ],
    realWorldApplications: [
      { title: 'Social Network Degree of Separation', description: 'Finding shortest connection path between two members on LinkedIn or Facebook.' },
      { title: 'Web Crawlers & Spiders', description: 'Crawling web pages level by level outward from starting seed URLs.' },
      { title: 'Peer-to-Peer Torrent Discovery', description: 'Broadcasting peer discovery requests to neighbor nodes.' },
    ],
    whenToUse: [
      'When you need the shortest path on an unweighted graph.',
      'When searching for solutions that are likely close to the starting root.',
    ],
    whenToAvoid: [
      'When graphs have non-uniform weights (use Dijkstra).',
      'When memory is tightly constrained and trees are very wide (use DFS).',
    ],
    relatedAlgorithms: [
      { name: 'Depth-First Search', path: '/searching/dfs', category: 'Searching' },
      { name: 'Graph Workbench', path: '/basic_dsa/graph_list_matrix', category: 'Graphs' },
      { name: 'Queue', path: '/basic_dsa/queue', category: 'Data Structures' },
    ],
  },

  dfs: {
    overview:
      'Depth-First Search (DFS) is an essential graph traversal algorithm that explores as deeply as possible along each branch before backtracking. It is naturally implemented via recursion or an explicit LIFO stack and is the foundation for cycle detection, topological sorting, connected components, and maze generation.',
    howItWorks: [
      'LIFO Exploration: Traverses along an edge branch until reaching a dead end, then backtracks to the most recent branching node.',
      'Visited Set Tracking: Maintains visited nodes to prevent cycles.',
      'Discovery and Finish Timestamps: Records entry and exit times for topological ordering.',
      'Low Memory Footprint: Memory consumption is bounded by the maximum depth of the graph: O(depth).',
    ],
    stepWalkthrough: [
      { step: '1. Mark Node Visited', detail: 'Mark current node as visited and record discovery timestamp.' },
      { step: '2. Traverse Neighbors', detail: 'Iterate unvisited neighbors; recursively call DFS on each.' },
      { step: '3. Dead-End Backtrack', detail: 'When all neighbors are visited, record finish timestamp and backtrack to parent.' },
      { step: '4. Check Components', detail: 'If unvisited nodes remain in the graph, start new DFS pass to find all connected components.' },
    ],
    invariants: [
      'Parenthesis Theorem: For any two nodes u and v, their active discovery/finish intervals are either completely disjoint or one is nested inside the other.',
    ],
    advantages: [
      'Low memory consumption: O(h) space where h is graph depth (much less than BFS on wide graphs).',
      'Powers topological sort, strongly connected components (Kosaraju, Tarjan), and cycle detection.',
    ],
    disadvantages: [
      'Does not find the shortest path.',
      'Can get trapped in deep branches or stack overflow without depth limiting on deep graphs.',
    ],
    realWorldApplications: [
      { title: 'Topological Build Sorting', description: 'Build tools (Make, Webpack) ordering tasks with prerequisite dependencies.' },
      { title: 'Maze Solving & Generation', description: 'Depth-first backtracking generating and navigating mazes.' },
      { title: 'Cycle Detection in Dependency Graphs', description: 'Detecting circular import dependencies in module loaders.' },
    ],
    whenToUse: [
      'When detecting cycles or performing topological sorting.',
      'When searching all possible game paths (chess, tic-tac-toe) or solving puzzles.',
    ],
    whenToAvoid: [
      'When shortest path routing is required (use BFS or Dijkstra).',
    ],
    relatedAlgorithms: [
      { name: 'Breadth-First Search', path: '/searching/bfs', category: 'Searching' },
      { name: 'Graph Workbench', path: '/basic_dsa/graph_list_matrix', category: 'Graphs' },
      { name: 'Stack', path: '/basic_dsa/stack', category: 'Data Structures' },
    ],
  },

  red_black_tree: {
    overview:
      'A Red-Black Tree is a self-balancing Binary Search Tree where each node stores an extra color bit (RED or BLACK). By enforcing five structural invariants, the tree ensures no simple path from the root to any leaf is more than twice as long as any other path, strictly bounding worst-case operations to O(log n) while requiring fewer rotations during modifications than AVL trees.',
    howItWorks: [
      'Color Invariant: Every node is either RED or BLACK. Root is unconditionally BLACK.',
      'Sentinel Leaves: All leaf nodes (NIL) are considered BLACK.',
      'No Consecutive Reds: If a node is RED, both of its children must be BLACK.',
      'Equal Black-Height: Every path from a node to descendant leaves contains the exact same number of black nodes.',
      'Insert Fixup: Inserts as RED node; resolves double-red conflicts via uncle recoloring (Case 1) or triangle/line rotations (Cases 2 & 3).',
      'Delete Fixup: Resolves double-black deficiencies through sibling rotations and recolorings across 4 standard cases.',
    ],
    stepWalkthrough: [
      { step: '1. Standard BST Insertion / Deletion', detail: 'Locate position and insert new node colored RED, or splice out node during deletion.' },
      { step: '2. Invariant Check', detail: 'Check if insertion created two consecutive RED nodes, or if deletion removed a BLACK node.' },
      { step: '3. Uncle / Sibling Inspection', detail: 'Inspect uncle color (for insert) or sibling color and children (for delete).' },
      { step: '4. Recoloring & Rotations', detail: 'Apply appropriate recoloring and single/double rotations to restore all 5 invariants.' },
    ],
    invariants: [
      '1. Every node is either red or black.',
      '2. The root is always black.',
      '3. Every leaf (NIL) is black.',
      '4. If a node is red, both its children are black (no consecutive red nodes).',
      '5. For each node, all simple paths from the node to descendant leaves contain the same number of black nodes.',
    ],
    advantages: [
      'Guaranteed O(log n) search, insert, and delete performance bounded by 2 log₂(n + 1).',
      'Requires at most 2 rotations on insert and at most 3 rotations on delete (faster write throughput than AVL).',
      'Industry standard balancing engine powering high-performance associative containers.',
    ],
    disadvantages: [
      'Slightly taller tree height than strictly balanced AVL trees, resulting in marginally slower lookup times.',
      'Complex case-based fixup implementation logic.',
      'Stores color metadata alongside left, right, and parent pointers.',
    ],
    realWorldApplications: [
      { title: 'C++ STL std::map & std::set', description: 'Underlying self-balancing search tree in standard associative template libraries.' },
      { title: 'Linux Completely Fair Scheduler (CFS)', description: 'Indexes runnable tasks ordered by execution virtual runtime in an RB-Tree.' },
      { title: 'Java java.util.TreeMap', description: 'Red-Black tree backing NavigableMap and NavigableSet interfaces.' },
    ],
    whenToUse: [
      'When operations involve a balanced mix of search, insertion, and deletion.',
      'When predictable worst-case latency is mandatory for transactional data.',
    ],
    whenToAvoid: [
      'When reads overwhelmingly dominate writes (use AVL Tree for shallower search depth).',
      'When keys are simple strings (use Trie for prefix matching).',
    ],
    relatedAlgorithms: [
      { name: 'AVL Tree', path: '/trees/avl_tree', category: 'Trees' },
      { name: 'B-Tree', path: '/basic_dsa/b_tree', category: 'Trees' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  trie: {
    overview:
      'A Trie (Prefix Tree) is an ordered tree data structure used to store an associative array where keys are sequences (usually strings). Unlike a binary search tree, no node in the tree stores the key associated with that node; instead, its position in the tree defines the key with which it is associated. All descendants of a node share a common string prefix, enabling sub-millisecond retrieval, prefix searching, and predictive autocompletion.',
    howItWorks: [
      'Shared Prefixes: Strings sharing common prefixes traverse identical branches starting from the ROOT node.',
      'Character Transitions: Each directed edge corresponds to an individual character in the key.',
      'End of Word Flag: Nodes contain an isEndOfWord boolean flag distinguishing complete dictionary words from intermediate sub-prefixes.',
      'Subtree Discovery: All completions of a given prefix string reside in the subtree rooted at that prefix node.',
    ],
    stepWalkthrough: [
      { step: '1. Root Initialization', detail: 'Begin traversal from the empty string ROOT node.' },
      { step: '2. Character Traversal', detail: 'For each character in the word, follow the corresponding child edge or allocate a new child node if absent.' },
      { step: '3. Terminal Flag Setting', detail: 'At the final character node, set isEndOfWord = true to mark word completion.' },
      { step: '4. Prefix Query / Pruning', detail: 'For prefix search: traverse prefix and collect subtree words. For delete: unmark flag and prune leaf branches bottom-up.' },
    ],
    invariants: [
      'Prefix Equivalence Invariant: Two keys share identical ancestor nodes if and only if they share that common character prefix.',
      'Depth Invariant: The depth of any node is strictly equal to the length of the prefix it represents.',
    ],
    advantages: [
      'Ultra-fast O(L) search, insert, and delete where L is key length, completely independent of dictionary size.',
      'Instant prefix autocompletion and wildcard matching.',
      'Zero hash collisions compared to hash tables.',
    ],
    disadvantages: [
      'High pointer memory footprint when storing sparse vocabulary without prefix overlap.',
      'Restricted to sequential string or discrete symbol key types.',
    ],
    realWorldApplications: [
      { title: 'Search Engine Autocomplete', description: 'Suggesting candidate query completions in sub-millisecond windows.' },
      { title: 'IP Routing Longest Prefix Match (LPM)', description: 'Hardware routers resolving destination IP subnets to network interfaces.' },
      { title: 'Spell Checkers & Predictive Text', description: 'Identifying invalid words and suggesting close vocabulary branches.' },
    ],
    whenToUse: [
      'When building search suggestions, autocomplete, or spell checking.',
      'When prefix filtering operations (startsWith) are frequently executed.',
    ],
    whenToAvoid: [
      'When keys have zero common prefixes or are large arbitrary binary objects.',
    ],
    relatedAlgorithms: [
      { name: 'Hash Table', path: '/basic_dsa/hash_table', category: 'Data Structures' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  segment_tree: {
    overview:
      'A Segment Tree is a binary tree used for storing intervals or segments. It allows querying which of the stored segments contain a given point, or performing aggregate associative operations (such as Range Sum, Range Minimum, or Range Maximum) over an arbitrary array range in O(log n) time, while supporting point and range updates with identical logarithmic efficiency.',
    howItWorks: [
      'Interval Partitioning: Root represents [0..n-1]. Each node [L..R] divides into left child [L..mid] and right child [mid+1..R].',
      'Leaf Base Cases: Nodes with L == R correspond to individual array elements array[L].',
      'Associative Merging: Internal nodes store the associative combination of their two children (e.g. sum = left.sum + right.sum).',
      'Canonical Decomposition: Any range query [qL..qR] is decomposed into at most 2 disjoint canonical nodes per tree level.',
    ],
    stepWalkthrough: [
      { step: '1. Divide and Conquer Build', detail: 'Recursively build left and right subtrees, combining leaf values up to root in O(n) total time.' },
      { step: '2. Range Overlap Evaluation', detail: 'Classify node interval against query: Disjoint (prune), Total Overlap (return sum), or Partial (recurse).' },
      { step: '3. Result Aggregation', detail: 'Sum results from left and right child queries and return total.' },
      { step: '4. Point Update', detail: 'Traverse down to leaf, modify element, and recompute ancestor sums back up to root.' },
    ],
    invariants: [
      'Range Partition Invariant: For every internal node [L..R], left.R + 1 == right.L and left.L == L and right.R == R.',
      'Canonical Covering Invariant: Any contiguous range [qL..qR] is covered by a unique minimal set of disjoint segment tree nodes.',
    ],
    advantages: [
      'Versatile: supports any associative operation (Sum, Min, Max, GCD, Matrix Multiplication).',
      'Guaranteed O(log n) query and update latency.',
      'Extensible to lazy propagation for O(log n) range updates.',
    ],
    disadvantages: [
      'Requires up to 4n linear memory buffer.',
      'Higher constant overhead compared to Fenwick Tree for simple range sums.',
    ],
    realWorldApplications: [
      { title: 'Geographic Information Systems (GIS)', description: 'Window bounding box spatial range queries over map points.' },
      { title: 'Financial Time Series', description: 'Dynamic rolling volatility, max drawdown, and running volume tallies.' },
      { title: 'Graphics & Ray Tracing', description: 'Bounding Volume Hierarchy (BVH) interval intersection tests.' },
    ],
    whenToUse: [
      'When arrays experience frequent interleaved point/range updates and range queries.',
      'When queries involve non-invertible operations like Range Minimum Query (RMQ).',
    ],
    whenToAvoid: [
      'When the array is completely static (use Sparse Table for O(1) RMQ or Prefix Sums for O(1) sums).',
      'When only point updates and prefix sums are needed (use Fenwick Tree for simpler 1D buffer).',
    ],
    relatedAlgorithms: [
      { name: 'Fenwick Tree', path: '/basic_dsa/fenwick_tree', category: 'Data Structures' },
      { name: 'AVL Tree', path: '/trees/avl_tree', category: 'Trees' },
    ],
  },

  fenwick_tree: {
    overview:
      'A Fenwick Tree (Binary Indexed Tree / BIT) is an exceptionally compact data structure that efficiently maintains prefix sums of a dynamic array of numbers. Invented by Peter Fenwick in 1994, it uses bitwise operations on two\'s complement binary representations (LSB = i & -i) to store cumulative sub-interval sums in a flat array of size n+1, executing both prefix sum queries and point updates in O(log n) time with zero pointer memory overhead.',
    howItWorks: [
      '1-Based LSB Indexing: Each node at index i is responsible for the sub-interval [i - (i & -i) + 1 .. i].',
      'LSB Isolation: The expression (i & -i) isolates the lowest set bit (the largest power of 2 dividing i).',
      'Prefix Sum Peeling: To query prefix sum [1..i], accumulate tree[i] and peel off the lowest bit: i -= (i & -i) until i = 0.',
      'Point Update Climbing: To add delta to array[i], add delta to tree[i] and advance to parent intervals: i += (i & -i) until i > n.',
    ],
    stepWalkthrough: [
      { step: '1. Isolate LSB', detail: 'Compute lowest set bit via bitwise AND with two\'s complement negation: lsb = i & (-i).' },
      { step: '2. Accumulate or Modify', detail: 'For query: add tree[i] to running sum. For update: add delta to tree[i].' },
      { step: '3. Bitwise Hop', detail: 'For query: step down (i -= lsb). For update: step up (i += lsb).' },
      { step: '4. Range Query', detail: 'Compute range sum [L..R] as query(R) - query(L - 1).' },
    ],
    invariants: [
      'Binary Power Invariant: The length of the interval covered by index i is exactly 2^k where k is the index of the lowest set bit in i.',
      'Disjoint Covering Invariant: The path from index i to 0 visits a strictly disjoint partition of intervals summing to prefix(i).',
    ],
    advantages: [
      'Exact O(n) memory consumption with zero pointer overhead (a flat primitive array of size n+1).',
      'Extremely high CPU cache performance and minimal constant execution factor.',
      'Very concise code implementation (under 15 lines of code).',
    ],
    disadvantages: [
      'Restricted to invertible group operations (such as addition, multiplication, XOR).',
      'Difficult to compute Range Minimum/Maximum queries without extensions.',
    ],
    realWorldApplications: [
      { title: 'Competitive Gaming Leaderboards', description: 'Maintaining real-time ranking and frequency distributions of millions of player scores.' },
      { title: 'Inversion Counting', description: 'Counting inverted pairs in an array in O(n log n) time during sorting and permutation analysis.' },
      { title: 'Data Compression (Arithmetic Coding)', description: 'Tracking adaptive cumulative symbol frequencies in statistical compression engines.' },
    ],
    whenToUse: [
      'When calculating running prefix/range sums with frequent element modifications.',
      'When memory efficiency and execution speed are paramount.',
    ],
    whenToAvoid: [
      'When operations are non-invertible (e.g. Range Minimum Query; use Segment Tree).',
    ],
    relatedAlgorithms: [
      { name: 'Segment Tree', path: '/basic_dsa/segment_tree', category: 'Data Structures' },
      { name: 'Binary Search', path: '/searching/binary_search', category: 'Searching' },
    ],
  },

  dsu: {
    overview:
      'Disjoint Set Union (DSU), also known as Union-Find, is a data structure that tracks a set of elements partitioned into a number of disjoint (non-overlapping) subsets. It provides near-constant time operations to determine which subset an element belongs to (find) and join two subsets into a single subset (union). Combining Path Compression with Union by Rank achieves an amortized time complexity of O(alpha(n)) per operation, where alpha is the inverse Ackermann function (effectively alpha(n) < 5 for all practical universe sizes).',
    howItWorks: [
      'Forest Representation: Subsets are represented as trees of directed parent pointers. The root node represents the canonical set identifier.',
      'Root Representative: A node is a set root if and only if parent[x] == x.',
      'Path Compression: During find(x), the algorithm traverses up to the root, then flattens the tree by rewiring all visited nodes directly to the root.',
      'Union by Rank: When merging two sets, the root with smaller rank is attached as a child of the root with larger rank, keeping tree depth minimal.',
    ],
    stepWalkthrough: [
      { step: '1. makeSet(n)', detail: 'Initialize n singleton elements with parent[i] = i and rank[i] = 0.' },
      { step: '2. find(x) with Path Compression', detail: 'Climb parent pointers to locate root representative, then rewire all traversed nodes directly to root.' },
      { step: '3. Root Comparison', detail: 'In union(x, y): compute rootX = find(x) and rootY = find(y). If rootX == rootY, abort (already in same set).' },
      { step: '4. Union by Rank Attachment', detail: 'Attach smaller rank root under larger rank root. If ranks are tied, attach rootY under rootX and increment rank[rootX].' },
    ],
    invariants: [
      'Partition Invariant: Every element belongs to exactly one subset; subsets are pairwise disjoint.',
      'Root Invariant: Exactly one canonical representative exists per connected component satisfying parent[root] == root.',
    ],
    advantages: [
      'Amortized near-constant time O(alpha(n)) per operation (effectively O(1)).',
      'Minimal memory overhead: requires only two 1D integer arrays (parent and rank).',
      'Core foundation of Kruskal\'s Minimum Spanning Tree and dynamic connectivity.',
    ],
    disadvantages: [
      'Cannot split previously merged sets (monotonically non-decreasing connectivity).',
      'Restricted to undirected equivalence relations.',
    ],
    realWorldApplications: [
      { title: 'Kruskal\'s Minimum Spanning Tree', description: 'Cycle detection while iteratively adding minimal-weight edges in graph theory.' },
      { title: 'Network Connectivity & Percolation', description: 'Tracking dynamic physical cluster connections in materials science and social graphs.' },
      { title: 'Image Segmentation', description: 'Connected component labeling grouping contiguous pixels of similar color into segments.' },
    ],
    whenToUse: [
      'When determining whether two elements belong to the same component.',
      'When iteratively merging clusters or detecting cycles in undirected graphs.',
    ],
    whenToAvoid: [
      'When directed edge reachability is required (use BFS, DFS, or Tarjan).',
      'When operations require separating or splitting existing sets.',
    ],
    relatedAlgorithms: [
      { name: 'Breadth-First Search', path: '/searching/bfs', category: 'Searching' },
      { name: 'Depth-First Search', path: '/searching/dfs', category: 'Searching' },
      { name: 'Graph Workbench', path: '/basic_dsa/graph_list_matrix', category: 'Graphs' },
    ],
  },
};

