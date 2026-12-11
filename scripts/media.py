"""Prepare web media in public/media and write src/media.json.
Films: if a 720p proxy exists in _source/video/<slug>.mp4 (made by _source/tools/fetch.py) it is cut into
a short silent loop and a watchable film; otherwise only the still from _source/stills is used.
Photos: _source/photos/<set>/*.jpg -> two webp sizes."""
import glob, json, os, subprocess
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "_source"); OUT = os.path.join(ROOT, "public", "media")
FILM_MAX = 80          # seconds kept for the watchable cut
LOOP = 6               # seconds of the silent hover loop
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def enhance(im, strength=1.0):
    """Gentle clean-up: recover a little contrast, lift colour slightly, sharpen for the web size."""
    auto = ImageOps.autocontrast(im, cutoff=(0.15, 0.15), preserve_tone=True)
    im = Image.blend(im, auto, 0.55 * strength)
    im = ImageEnhance.Color(im).enhance(1 + 0.09 * strength)
    im = ImageEnhance.Contrast(im).enhance(1 + 0.04 * strength)
    return im
def webp(im, path, w, q=82):
    im = im.copy(); im.thumbnail((w, w * 3), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=70, threshold=2))
    im.save(path, "WEBP", quality=q, method=6); return im.size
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
        im = enhance(Image.open(still).convert("RGB"), 0.6)
        land = im.width >= im.height
        w, h = webp(im, base + ".webp", 1920 if land else 1080, 84)
        webp(im, base + "-s.webp", 960 if land else 540, 80)
        e.update(poster=f"/media/films/{s}.webp", small=f"/media/films/{s}-s.webp", w=w, h=h)
    media["films"][s] = e
for d in sorted(glob.glob(os.path.join(SRC, "photos", "*"))):
    name = os.path.basename(d); os.makedirs(os.path.join(OUT, name), exist_ok=True); items = []
    for f in sorted(glob.glob(os.path.join(d, "*.jpg"))):
        k = os.path.basename(f)[:-4].lower().replace("_", "-"); im = enhance(Image.open(f).convert("RGB"))
        w, h = webp(im, os.path.join(OUT, name, k + ".webp"), 2400, 86); webp(im, os.path.join(OUT, name, k + "-s.webp"), 1100, 82)
        items.append({"id": k, "src": f"/media/{name}/{k}.webp", "small": f"/media/{name}/{k}-s.webp", "w": w, "h": h})
    media["photos"][name] = items
# ---- Home page reel. Real footage when at least three of these films have been fetched;
# until then a montage of stills with slow zooms and crossfades.
REEL = ["iit-delhi-aftermovie", "hop-aftermovie", "smk-ride-helmet", "iit-delhi-day-2-recap", "jim-corbett-annual-outing-1-0", "radhika-das-aftermovie", "devfolio-x-ethindia-1-o", "school-1-8"]
REEL_PHOTOS = [("keysight", "dsc-7548"), ("keysight", "dsc-8256")]
def reel():
    out = os.path.join(OUT, "reel.mp4"); W, H, SEG, X = 1280, 720, 3.6, 0.8
    proxies = [os.path.join(SRC, "video", s + ".mp4") for s in REEL if os.path.exists(os.path.join(SRC, "video", s + ".mp4"))]
    inputs, chains = [], []
    if len(proxies) >= 3:
        kind = "footage"
        for i, p in enumerate(proxies):
            dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p).stdout or 0)
            inputs += ["-ss", f"{max(0, dur * 0.35):.2f}", "-t", str(SEG), "-i", p]
            chains.append(f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps=30,setsar=1,format=yuv420p[v{i}]")
    else:
        kind = "stills"
        stills = [os.path.join(OUT, "films", s + ".webp") for s in REEL] + [os.path.join(OUT, a, b + ".webp") for a, b in REEL_PHOTOS]
        stills = [f for f in stills if os.path.exists(f)]
        tmp = os.path.join(SRC, "_reel"); os.makedirs(tmp, exist_ok=True)
        for i, f in enumerate(stills):
            j = os.path.join(tmp, f"{i}.jpg"); ImageOps.fit(Image.open(f).convert("RGB"), (W * 2, H * 2), Image.LANCZOS).save(j, quality=92)
            n = int(SEG * 30); z = "1+0.10*on/%d" % n if i % 2 == 0 else "1.10-0.10*on/%d" % n
            inputs += ["-loop", "1", "-t", str(SEG), "-i", j]
            chains.append(f"[{i}:v]zoompan=z='{z}':x='iw/2-(iw/zoom/2)+{(i % 3 - 1) * 30}*on/{n}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps=30,setsar=1,format=yuv420p[v{i}]")
    n = len(chains)
    if n < 2: return None
    last = "v0"
    for i in range(1, n):
        chains.append(f"[{last}][v{i}]xfade=transition=fade:duration={X}:offset={i * (SEG - X):.2f}[x{i}]"); last = f"x{i}"
    r = run("ffmpeg", "-v", "error", *inputs, "-filter_complex", ";".join(chains), "-map", f"[{last}]", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-y", out)
    if r.returncode: print("reel failed:", r.stderr[-300:]); return None
    return {"src": "/media/reel.mp4", "kind": kind, "clips": n, "mb": round(os.path.getsize(out) / 1e6, 1)}
media["reel"] = reel()
json.dump(media, open(os.path.join(ROOT, "src", "media.json"), "w"), indent=1)
print("reel", media["reel"])
print("films", len(media["films"]), "with video", sum(1 for v in media["films"].values() if "film" in v), "| photos", {k: len(v) for k, v in media["photos"].items()})
