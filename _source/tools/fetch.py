"""Download each Drive video once, write a 720p web proxy to ../video, delete the original.
Photos go to ../photos. Re-run any time: finished files are skipped."""
import json, os, re, subprocess, sys, time, urllib.request
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36"
HERE = os.path.dirname(os.path.abspath(__file__)); VID = os.path.join(HERE, "..", "video"); PH = os.path.join(HERE, "..", "photos")
def slug(p): return re.sub(r'[^A-Za-z0-9]+', '-', p.split('/')[-1].rsplit('.', 1)[0]).strip('-').lower()
def url(i): return f"https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t"
def log(*a):
    s = time.strftime("%H:%M:%S ") + " ".join(str(x) for x in a); print(s, flush=True)
    open(os.path.join(HERE, "fetch.log"), "a", encoding="utf8").write(s + "\n")
def fetch(o, dest):
    tmp = dest + ".part"
    try:
        r = urllib.request.urlopen(urllib.request.Request(url(o["id"]), headers={"User-Agent": UA}), timeout=90)
        if "text/html" in (r.headers.get("content-type") or ""): return "blocked"
        with open(tmp, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                f.write(b)
        os.replace(tmp, dest); return "ok"
    except Exception as e:
        if os.path.exists(tmp): os.remove(tmp)
        return "error " + repr(e)[:80]
def photos():
    for o in json.load(open(os.path.join(HERE, "tree.json"))):
        if o["dir"] or not o["path"].lower().endswith(".jpg"): continue
        d = os.path.join(PH, "keysight" if "Keysight" in o["path"] else "hmlc"); os.makedirs(d, exist_ok=True)
        dest = os.path.join(d, o["path"].split("/")[-1])
        if os.path.exists(dest): continue
        log("photo", o["path"], fetch(o, dest)); time.sleep(1)
def videos():
    vids = sorted(json.load(open(os.path.join(HERE, "videos.json"))), key=lambda v: v["dur"])
    left = 0; blocked = 0
    for v in vids:
        out = os.path.join(VID, slug(v["path"]) + ".mp4")
        if os.path.exists(out): continue
        if blocked >= 2: left += 1; continue   # network is throttled: stop asking until the next pass
        raw = os.path.join(VID, "_raw_" + slug(v["path"]) + os.path.splitext(v["path"])[1])
        st = fetch(v, raw); log("video", v["path"], st)
        if st != "ok": left += 1; blocked += 1; time.sleep(5); continue
        blocked = 0
        land = v["w"] >= v["h"]; scale = "scale=-2:720" if land else "scale=720:-2"
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", raw, "-vf", scale + ",fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", "-c:a", "aac", "-b:a", "112k", "-ac", "2", "-movflags", "+faststart", "-y", out + ".tmp.mp4"], capture_output=True, text=True)
        if r.returncode == 0: os.replace(out + ".tmp.mp4", out); log("  proxy ok", round(os.path.getsize(out) / 1e6, 1), "MB")
        else: log("  ffmpeg failed", r.stderr[-200:]); left += 1
        os.remove(raw)
    return left
for p in range(int(sys.argv[1]) if len(sys.argv) > 1 else 1):
    left = videos(); log("pass", p, "left", left)
    if not left: break
    time.sleep(60 * 60)
log("done")
