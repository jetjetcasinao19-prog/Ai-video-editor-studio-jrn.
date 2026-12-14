#!/usr/bin/env python3
"""Join several finished shorts into one 16:9 video for YouTube's main feed, with a title card before each.

  python3 origin3d/longform.py out.mp4 "Santa Was Not Made by Coke=projects/santa-o3d/out/santa-o3d.mp4" "Super Soaker=…" [--title "5 Origins You Got Wrong"]

Each short sits in the middle of the 1920 × 1080 frame on a blurred, darkened copy of itself; a 1.5 s chapter card
(title on the channel's black and gold) comes before it; the whole thing is loudness-matched to −14 LUFS.
"""
import os, subprocess, sys, tempfile
argv = sys.argv[1:]
if '--title' in argv: k = argv.index('--title'); argv = argv[:k] + argv[k + 2:]   # the title's value isn't a part
args = [a for a in argv if not a.startswith('--')]; out = args[0]; parts = [a.split('=', 1) for a in args[1:]]
title = sys.argv[sys.argv.index('--title') + 1] if '--title' in sys.argv else None
font = '/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf'
tmp = tempfile.mkdtemp(); seq = []
def card(text, path, d=1.5):
    t = text.replace("'", "’").replace(':', '\\:')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=c=0x0a0806:s=1920x1080:d={d}:r=30', '-f', 'lavfi', '-i', f'anullsrc=r=44100:cl=stereo:d={d}',
        '-vf', f"drawtext=fontfile={font}:text='{t}':fontcolor=0xf5c400:fontsize=88:x=(w-text_w)/2:y=(h-text_h)/2,fade=in:0:8,fade=out:st={d - .3:.2f}:d=0.3", '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', path], check=True)
if title: card(title, os.path.join(tmp, 'title.mp4'), 2.2); seq.append(os.path.join(tmp, 'title.mp4'))
for i, (name, mp4) in enumerate(parts):
    c = os.path.join(tmp, f'c{i}.mp4'); card(f'{i + 1}. {name}', c); seq.append(c)
    v = os.path.join(tmp, f'v{i}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-filter_complex', '[0:v]split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:3,eq=brightness=-0.25[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,fps=30,format=yuv420p[v]',
        '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '20', '-c:a', 'aac', '-ar', '44100', '-ac', '2', v], check=True); seq.append(v)
lst = os.path.join(tmp, 'list.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in seq))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
print('long-form video →', out)
# YouTube chapters for the description (the first starts at 0:00; each part begins at its title card)
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout or 0)
t, ch = 0.0, []
for f in seq:
    if os.path.basename(f).startswith('c'): ch.append(t)
    t += dur(f)
lines = [f"{'0:00' if i == 0 else f'{int(c // 60)}:{int(c % 60):02d}'} {name}" for i, ((name, _), c) in enumerate(zip(parts, ch))]
open(os.path.splitext(out)[0] + '-chapters.txt', 'w').write('\n'.join(lines) + '\n'); print('chapters:\n' + '\n'.join(lines))
