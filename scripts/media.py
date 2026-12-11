"""Prepare web media in public/media and write src/media.json.
Films: if a 720p proxy exists in _source/video/<slug>.mp4 (made by _source/tools/fetch.py) it is cut into
a short silent loop and a watchable film; otherwise only the still from _source/stills is used.
Photos: _source/photos/<set>/*.jpg -> two webp sizes."""
import glob, json, os, subprocess
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "_source"); OUT = os.path.join(ROOT, "public", "media")
FILM_MAX = 80          # seconds kept for the watchable cut
LOOP = 6               # seconds of the silent hover loop
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def webp(im, path, w, q=80):
    im = im.copy(); im.thumbnail((w, w * 3)); im.save(path, "WEBP", quality=q, method=5); return im.size
media = {"films": {}, "photos": {}}
os.makedirs(os.path.join(OUT, "films"), exist_ok=True)
slugs = sorted({os.path.basename(f)[:-4] for f in glob.glob(os.path.join(SRC, "stills", "*.jpg"))} | {os.path.basename(f)[:-4] for f in glob.glob(os.path.join(SRC, "video", "*.mp4")) if not os.path.basename(f).startswith("_raw_") and ".tmp" not in f})
for s in slugs:
    proxy = os.path.join(SRC, "video", s + ".mp4"); still = os.path.join(SRC, "stills", s + ".jpg")
    base = os.path.join(OUT, "films", s); e = {}
    if os.path.exists(proxy):
        dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", proxy).stdout or 0)
        if not os.path.exists(base + ".mp4"):
            run("ffmpeg", "-v", "error", "-i", proxy, "-t", str(FILM_MAX), "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-y", base + ".mp4")
        if not os.path.exists(base + "-loop.mp4"):
            start = max(0, min(dur * 0.3, dur - LOOP - 0.5))
            run("ffmpeg", "-v", "error", "-ss", f"{start:.2f}", "-i", proxy, "-t", str(LOOP), "-an", "-vf", "scale='if(gt(iw,ih),-2,480)':'if(gt(iw,ih),480,-2)'", "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-movflags", "+faststart", "-y", base + "-loop.mp4")
        if not os.path.exists(still):
            run("ffmpeg", "-v", "error", "-ss", f"{dur * 0.3:.2f}", "-i", proxy, "-frames:v", "1", "-q:v", "3", "-y", still)
        e.update(film=f"/media/films/{s}.mp4", loop=f"/media/films/{s}-loop.mp4", dur=round(min(dur, FILM_MAX)), full=round(dur))
    if os.path.exists(still):
        im = Image.open(still).convert("RGB")
        land = im.width >= im.height
        w, h = webp(im, base + ".webp", 1400 if land else 720)
        webp(im, base + "-s.webp", 700 if land else 420, 74)
        e.update(poster=f"/media/films/{s}.webp", small=f"/media/films/{s}-s.webp", w=w, h=h)
    media["films"][s] = e
for d in sorted(glob.glob(os.path.join(SRC, "photos", "*"))):
    name = os.path.basename(d); os.makedirs(os.path.join(OUT, name), exist_ok=True); items = []
    for f in sorted(glob.glob(os.path.join(d, "*.jpg"))):
        k = os.path.basename(f)[:-4].lower().replace("_", "-"); im = Image.open(f).convert("RGB")
        w, h = webp(im, os.path.join(OUT, name, k + ".webp"), 1800, 82); webp(im, os.path.join(OUT, name, k + "-s.webp"), 800, 76)
        items.append({"id": k, "src": f"/media/{name}/{k}.webp", "small": f"/media/{name}/{k}-s.webp", "w": w, "h": h})
    media["photos"][name] = items
json.dump(media, open(os.path.join(ROOT, "src", "media.json"), "w"), indent=1)
print("films", len(media["films"]), "with video", sum(1 for v in media["films"].values() if "film" in v), "| photos", {k: len(v) for k, v in media["photos"].items()})
