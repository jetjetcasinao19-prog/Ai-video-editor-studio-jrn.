#!/usr/bin/env bash
# One-time setup for code-animated shorts. Safe to run again.
set -e
cd "$(dirname "$0")"
need() { command -v "$1" >/dev/null 2>&1 || { echo "missing: $1 — $2"; exit 1; }; }
need node   "install Node.js 22+ (https://nodejs.org)"
need ffmpeg "install FFmpeg (apt-get install -y ffmpeg / brew install ffmpeg)"
need python3 "install Python 3"
node -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)' || { echo "Node 22+ needed (found $(node -v))"; exit 1; }
python3 -c 'import numpy' 2>/dev/null || python3 -m pip install --quiet numpy
[ -d node_modules/@napi-rs/canvas ] && [ -d node_modules/@fontsource/special-elite ] && [ -d node_modules/@fontsource/libre-franklin ] && [ -d node_modules/world-atlas ] || npm install --no-audit --no-fund
node -e "require('@napi-rs/canvas').createCanvas(8,8)" && echo "canvas ok"
node -e "const t=require('topojson-client'),w=require('world-atlas/countries-50m.json');if(t.feature(w,w.objects.countries).features.length<200)process.exit(1)" && echo "world map ok (OTTOMAN VOX)"
python3 -c 'import numpy; print("numpy", numpy.__version__)'
ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libx264 && echo "ffmpeg + libx264 ok" || { echo "ffmpeg has no libx264"; exit 1; }
if [ "$1" = "--blender" ]; then  # the real-3D cartoon renderer (Blender as a Python module, ~400 MB, CPU only)
  [ -x .venv-blender/bin/python ] || { (command -v python3.13 >/dev/null && python3.13 -m venv .venv-blender) || python3 -m venv .venv-blender; }
  .venv-blender/bin/python -c 'import bpy' 2>/dev/null || .venv-blender/bin/python -m pip install --quiet "bpy==5.3.0" pillow numpy
  .venv-blender/bin/python -c 'import bpy; print("blender", bpy.app.version_string)' && echo "3D ok: .venv-blender/bin/python blender/render.py projects/<name>"
fi
if [ "$1" = "--voice" ]; then  # local text-to-speech for script-only videos (~400 MB, one time)
  node -e "import('./voice.mjs').then(m => m.ensureKokoro())" && echo "kokoro voice ok"
fi
echo "ready: node render.mjs projects/<name>"
