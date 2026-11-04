import os
from datetime import datetime

routes = [
    ("", 1.0, "weekly"),
    ("/sorting", 0.9, "weekly"),
    ("/searching", 0.9, "weekly"),
    ("/basic_dsa", 0.9, "weekly"),
    ("/graphs", 0.9, "weekly"),
    ("/trees", 0.9, "weekly"),
    ("/sorting/bubble_sort", 0.8, "monthly"),
    ("/sorting/selection_sort", 0.8, "monthly"),
    ("/sorting/insertion_sort", 0.8, "monthly"),
    ("/sorting/merge_sort", 0.8, "monthly"),
    ("/sorting/quicksort", 0.85, "monthly"),
    ("/sorting/heap_sort", 0.8, "monthly"),
    ("/sorting/counting_sort", 0.75, "monthly"),
    ("/sorting/radix_sort", 0.75, "monthly"),
    ("/sorting/bucket_sort", 0.75, "monthly"),
    ("/searching/linear_search", 0.8, "monthly"),
    ("/searching/binary_search", 0.85, "monthly"),
    ("/searching/jump_search", 0.75, "monthly"),
    ("/searching/interpolation_search", 0.75, "monthly"),
    ("/searching/exponential_search", 0.75, "monthly"),
    ("/searching/ternary_search", 0.75, "monthly"),
    ("/searching/fibonacci_search", 0.75, "monthly"),
    ("/searching/bfs", 0.8, "monthly"),
    ("/searching/dfs", 0.8, "monthly"),
    ("/basic_dsa/array", 0.85, "monthly"),
    ("/basic_dsa/linked_list", 0.8, "monthly"),
    ("/basic_dsa/doubly_linked_list", 0.75, "monthly"),
    ("/basic_dsa/stack", 0.8, "monthly"),
    ("/basic_dsa/queue", 0.8, "monthly"),
    ("/basic_dsa/circular_queue", 0.8, "monthly"),
    ("/basic_dsa/priority_queue", 0.8, "monthly"),
    ("/basic_dsa/hash_table", 0.8, "monthly"),
    ("/basic_dsa/binary_tree", 0.85, "monthly"),
    ("/basic_dsa/b_tree", 0.8, "monthly"),
    ("/basic_dsa/graph_list_matrix", 0.85, "monthly"),
    ("/trees/avl_tree", 0.85, "monthly"),
]

today = datetime.now().strftime("%Y-%m-%d")

xml_lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
]

for path, prio, freq in routes:
    loc = f"https://algoviztool.vercel.app{path}"
    xml_lines.append(f"  <url>")
    xml_lines.append(f"    <loc>{loc}</loc>")
    xml_lines.append(f"    <lastmod>{today}</lastmod>")
    xml_lines.append(f"    <changefreq>{freq}</changefreq>")
    xml_lines.append(f"    <priority>{prio:.2f}</priority>")
    xml_lines.append(f"  </url>")

xml_lines.append("</urlset>")

target = r"d:\empty\ideas\algorithm_visualizer_tool\public\sitemap.xml"
with open(target, "w", encoding="utf-8") as f:
    f.write("\n".join(xml_lines) + "\n")

print(f"Generated {len(routes)} sitemap entries into: {target}")
