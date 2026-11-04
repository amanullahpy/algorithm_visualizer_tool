import os

BASE_DIR = r"d:\empty\ideas\algorithm_visualizer_tool"
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
BRAND_DIR = os.path.join(PUBLIC_DIR, "brand")

os.makedirs(BRAND_DIR, exist_ok=True)

# Scalable vector paths for official AlgoViz LogoMark
# ViewBox: 0 0 100 100
# Outer A: Smooth rounded peak, angled legs, rounded feet, inner arch.
# Inner algorithmic structure: central circle, orbiting C-arc, branching nodes.

def get_logomark_svg(variant="default"):
    # variant: 'default' (transparent background, green gradient)
    #          'dark' (dark squircle background with subtle glow)
    #          'light' (mint squircle background)
    
    bg_element = ""
    glow_element = ""
    
    if variant == "dark":
        bg_element = '<rect width="100" height="100" rx="22" fill="#0f172a" />'
        glow_element = '<circle cx="50" cy="52" r="32" fill="#10b981" opacity="0.18" filter="url(#glow-blur)" />'
    elif variant == "light":
        bg_element = '<rect width="100" height="100" rx="22" fill="#f0fdf4" />'
        
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" fill="none">
  <defs>
    <linearGradient id="algoviz-leg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4ade80" />
      <stop offset="45%" stop-color="#22c55e" />
      <stop offset="100%" stop-color="#16a34a" />
    </linearGradient>
    <linearGradient id="algoviz-node-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <linearGradient id="algoviz-branch-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <filter id="glow-blur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>

  {bg_element}
  {glow_element}

  <!-- Main Stylized 'A' Frame -->
  <path
    d="M 46.8 13.8 C 48.3 10.8 51.7 10.8 53.2 13.8 L 84.8 77.2 C 86.4 80.4 84.1 84.2 80.5 84.2 L 72.4 84.2 C 70.2 84.2 68.2 82.9 67.2 80.9 L 52.8 48.5 C 51.8 46.2 48.2 46.2 47.2 48.5 L 32.8 80.9 C 31.8 82.9 29.8 84.2 27.6 84.2 L 19.5 84.2 C 15.9 84.2 13.6 80.4 15.2 77.2 Z
       M 50.0 32.5 C 50.8 32.5 51.5 33.1 51.9 33.9 L 60.5 52.8 C 57.5 49.8 53.5 48.2 49.2 48.5 C 44.2 48.8 40.2 51.2 38.0 54.8 L 48.1 33.9 C 48.5 33.1 49.2 32.5 50.0 32.5 Z"
    fill="url(#algoviz-leg-grad)"
  />

  <!-- Algorithmic Inner Core: C-Arc, Central Node & Branching Tree Nodes -->
  <g id="algorithmic-nodes">
    <!-- Orbiting C-Arc around central node -->
    <path
      d="M 54.2 49.2 C 48.8 47.5 42.5 49.8 40.2 55.2 C 37.8 60.8 40.5 67.2 46.2 69.5 C 49.5 70.8 53.0 70.2 55.5 68.4"
      stroke="url(#algoviz-branch-grad)"
      stroke-width="4.2"
      stroke-linecap="round"
      fill="none"
    />

    <!-- Central Node (Root / Computation Center) -->
    <circle cx="49.8" cy="58.6" r="4.8" fill="url(#algoviz-node-grad)" />

    <!-- Branching Stem & Graph Edges -->
    <path
      d="M 53.5 67.2 L 59.2 63.8 M 59.2 63.8 L 65.5 58.2 M 59.2 63.8 L 65.8 70.5"
      stroke="url(#algoviz-node-grad)"
      stroke-width="3.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />

    <!-- Branch Node 1 (Upper-Right) -->
    <circle cx="65.8" cy="58.0" r="3.6" fill="url(#algoviz-node-grad)" />

    <!-- Branch Node 2 (Lower-Right) -->
    <circle cx="66.2" cy="71.0" r="3.6" fill="url(#algoviz-node-grad)" />
  </g>
</svg>'''

def get_full_logo_svg(theme="dark", with_subtitle=True):
    # theme: 'dark' (white text, for dark backgrounds) or 'light' (slate-900 text)
    text_color = "#ffffff" if theme == "dark" else "#0f172a"
    sub_color = "#94a3b8" if theme == "dark" else "#64748b"
    
    subtitle_elem = ""
    view_h = 44 if not with_subtitle else 54
    mark_y = 4 if not with_subtitle else 5
    
    if with_subtitle:
        subtitle_elem = f'<text x="56" y="44" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, sans-serif" font-size="9" font-weight="500" fill="{sub_color}" letter-spacing="0.2">Algorithm Visualization Lab</text>'

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 {view_h}" width="100%" height="100%" fill="none">
  <defs>
    <linearGradient id="algoviz-leg-grad-{theme}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4ade80" />
      <stop offset="45%" stop-color="#22c55e" />
      <stop offset="100%" stop-color="#16a34a" />
    </linearGradient>
    <linearGradient id="algoviz-node-grad-{theme}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <linearGradient id="algoviz-branch-grad-{theme}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
  </defs>

  <!-- LogoMark at Left -->
  <g transform="translate(4, {mark_y}) scale(0.42)">
    <path
      d="M 46.8 13.8 C 48.3 10.8 51.7 10.8 53.2 13.8 L 84.8 77.2 C 86.4 80.4 84.1 84.2 80.5 84.2 L 72.4 84.2 C 70.2 84.2 68.2 82.9 67.2 80.9 L 52.8 48.5 C 51.8 46.2 48.2 46.2 47.2 48.5 L 32.8 80.9 C 31.8 82.9 29.8 84.2 27.6 84.2 L 19.5 84.2 C 15.9 84.2 13.6 80.4 15.2 77.2 Z
         M 50.0 32.5 C 50.8 32.5 51.5 33.1 51.9 33.9 L 60.5 52.8 C 57.5 49.8 53.5 48.2 49.2 48.5 C 44.2 48.8 40.2 51.2 38.0 54.8 L 48.1 33.9 C 48.5 33.1 49.2 32.5 50.0 32.5 Z"
      fill="url(#algoviz-leg-grad-{theme})"
    />
    <path
      d="M 54.2 49.2 C 48.8 47.5 42.5 49.8 40.2 55.2 C 37.8 60.8 40.5 67.2 46.2 69.5 C 49.5 70.8 53.0 70.2 55.5 68.4"
      stroke="url(#algoviz-branch-grad-{theme})"
      stroke-width="4.2"
      stroke-linecap="round"
      fill="none"
    />
    <circle cx="49.8" cy="58.6" r="4.8" fill="url(#algoviz-node-grad-{theme})" />
    <path
      d="M 53.5 67.2 L 59.2 63.8 M 59.2 63.8 L 65.5 58.2 M 59.2 63.8 L 65.8 70.5"
      stroke="url(#algoviz-node-grad-{theme})"
      stroke-width="3.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />
    <circle cx="65.8" cy="58.0" r="3.6" fill="url(#algoviz-node-grad-{theme})" />
    <circle cx="66.2" cy="71.0" r="3.6" fill="url(#algoviz-node-grad-{theme})" />
  </g>

  <!-- Wordmark: "Algo" + "Viz" + "." -->
  <text x="56" y="28" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, sans-serif" font-size="24" font-weight="800" fill="{text_color}" letter-spacing="-0.5">Algo<tspan fill="#10b981">Viz</tspan><tspan fill="#34d399">.</tspan></text>
  {subtitle_elem}
</svg>'''

# Write SVG files
with open(os.path.join(PUBLIC_DIR, "favicon.svg"), "w", encoding="utf-8") as f:
    f.write(get_logomark_svg("default"))

with open(os.path.join(BRAND_DIR, "logomark.svg"), "w", encoding="utf-8") as f:
    f.write(get_logomark_svg("default"))

with open(os.path.join(BRAND_DIR, "logomark-dark.svg"), "w", encoding="utf-8") as f:
    f.write(get_logomark_svg("dark"))

with open(os.path.join(BRAND_DIR, "logomark-light.svg"), "w", encoding="utf-8") as f:
    f.write(get_logomark_svg("light"))

with open(os.path.join(BRAND_DIR, "logo.svg"), "w", encoding="utf-8") as f:
    f.write(get_full_logo_svg("dark", with_subtitle=True))

with open(os.path.join(BRAND_DIR, "logo-dark.svg"), "w", encoding="utf-8") as f:
    f.write(get_full_logo_svg("dark", with_subtitle=True))

with open(os.path.join(BRAND_DIR, "logo-light.svg"), "w", encoding="utf-8") as f:
    f.write(get_full_logo_svg("light", with_subtitle=True))

with open(os.path.join(BRAND_DIR, "logo-compact.svg"), "w", encoding="utf-8") as f:
    f.write(get_full_logo_svg("dark", with_subtitle=False))

print("All SVG assets written successfully!")
