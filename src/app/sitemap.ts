import { MetadataRoute } from 'next';

const BASE_URL = 'https://algoviztool.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: {
    path: string;
    priority: number;
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  }[] = [
    // Core Homepage & Hubs
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/sorting', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/searching', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/basic_dsa', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/graphs', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/trees', priority: 0.9, changeFrequency: 'weekly' },

    // Sorting Visualizers
    { path: '/sorting/bubble_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/selection_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/insertion_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/merge_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/quicksort', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/sorting/heap_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/counting_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/radix_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/bucket_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/shell_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/tim_sort', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/sorting/comb_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/cocktail_shaker_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/gnome_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/cycle_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/pigeonhole_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/tree_sort', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/sorting/strand_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/pancake_sort', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sorting/stooge_sort', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/sorting/intro_sort', priority: 0.85, changeFrequency: 'monthly' },

    // Searching Visualizers
    { path: '/searching/linear_search', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/searching/binary_search', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/searching/jump_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/interpolation_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/exponential_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/ternary_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/fibonacci_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/bfs', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/searching/dfs', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/searching/sublist_search', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/binary_search_on_answer', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/searching/two_pointers', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/sliding_window', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/searching/hash_search', priority: 0.75, changeFrequency: 'monthly' },

    // Data Structures Visualizers
    { path: '/basic_dsa/array', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/basic_dsa/linked_list', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/doubly_linked_list', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/basic_dsa/stack', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/queue', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/circular_queue', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/priority_queue', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/hash_table', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/binary_tree', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/basic_dsa/b_tree', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/graph_list_matrix', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/trees/avl_tree', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/trees/red_black_tree', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/basic_dsa/trie', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/segment_tree', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/fenwick_tree', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/basic_dsa/dsu', priority: 0.8, changeFrequency: 'monthly' },
  ];

  const lastModified = new Date();

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
