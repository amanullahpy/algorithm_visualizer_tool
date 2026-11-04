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
};
