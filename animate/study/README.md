# study/ — watch a video and reverse-engineer how it is made

```bash
pip install yt-dlp                       # once (ffmpeg and numpy are already here)
python3 study/study.py video  <file | url>          # one video
python3 study/study.py channel <channel-url>        # a channel's uploads + thumbnails
python3 study/study.py summary <dir> <dir> ...      # averages of several video reports
```

**video** writes `report.md`, `report.json`, `sheet.png` (one frame per shot) and
`strip.png` (a frame every second) into `study/.cache/<name>/` (or `--out DIR`):

- every cut, including fast whips, zooms and wipes: a shot list with lengths, cuts a
  minute, cuts in the first 3 s, the longest shot
- the camera in each shot: still, drift, pan, tilt, push in, pull out
- the colours (k-means palette) and the grade: brightness, contrast, saturation, warmth
- loudness (EBU R128) and sound hits a second (onsets)
- the voice-over (Groq Whisper through `../transcribe.mjs`; `--no-voice` skips it):
  - the script with word timings and words a minute
  - the hook line and its length, sentence length and pauses
  - whether the last line loops back into the first

**channel** lists every upload (title, views, length) and ranks the title patterns
by median views ("Why …", "The X That …", "How …", …). It fetches every thumbnail
(public images) into a contact sheet and measures their colours.

URLs are fetched with yt-dlp from sites that serve them. YouTube asks cloud servers
to sign in ("confirm you're not a bot"). The tool stops there and says so. It never
tries to get around that. On your own computer it works, and a downloaded file
always works. Downloads stay in `study/.cache/`, which is not committed.

Tested by `test/animate.test.mjs` ("study tool"): a synthetic three-shot video
gives two cuts at 1 s and 2 s. On a CINEMA 2 render with a known shot list, it
found 18 of 19 transitions with one false cut.

## extra/ — frame-by-frame measures (added for the five-video Rick's Clips study)

Run `study.py video` first; these read its `report.json` (for the cut list and word
timings). Run from `animate/`:

```bash
python3 -I study/extra/camera.py   <file> <report.json> <out.json>  # per shot: pan, tilt, zoom, roll, speed, easing; caption band
python3 -I study/extra/cuts.py     <file> <report.json>             # each cut: dissolve (and its frames), whip/blur or hard
python3 -I study/extra/sound.py    <file> <report.json>             # stereo width, bass/treble, peak, the bed under the voice
python3 -I study/extra/cutsheet.py <file> <report.json> <out.png>   # picture: frames around every cut
python3 -I study/extra/startend.py <file> <report.json> <out.png>   # picture: first and last frame of every shot
```

`camera.py` needs `pip install opencv-python-headless`, `sound.py` needs `scipy`.
Its zoom totals are rough when characters or parallax move a lot, so check them against
`startend.py`'s picture. Keep the outputs in `study/.cache/` (not committed): they show
other creators' frames.
