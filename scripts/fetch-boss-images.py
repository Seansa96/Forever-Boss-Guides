"""Fetch the boss portraits identified on Method's public raid guide pages."""
import concurrent.futures
import json
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
BOSSES = {
    "hyjal-summit": ["bandalar", "tracker-stillwind", "old-gloomlurker", "anara-chillwind", "kathris-the-haunted", "gharalis-the-abyssal", "elder-minderel", "the-wild-king", "nythus-the-dreambound", "time-lost-battalion", "sylvestris-dusksong", "ancient-of-decay"],
    "the-barrow-deeps": ["chillhowl", "khalith-the-dreadspinner", "amethrax", "well-of-sorrow", "elder-tangleclaw"],
}

def fetch_boss(item):
    raid, boss = item
    image_url = f"https://www.method.gg/images/guides/raids/{raid}/{boss}.png"
    request = urllib.request.Request(image_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        data = response.read()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError(f"Not a PNG: {boss}")
    destination = ROOT / "assets" / "bosses" / f"{boss}.png"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)
    guide_available = raid == "the-barrow-deeps" or boss in ["bandalar", "old-gloomlurker", "anara-chillwind", "kathris-the-haunted", "time-lost-battalion", "ancient-of-decay"]
    source = f"https://www.method.gg/wow-forever/raids/{raid}/{boss}" if guide_available else "https://www.method.gg/wow-forever/raids"
    return {"boss": boss, "image": f"assets/bosses/{boss}.png", "original": image_url, "source": source, "credit": "World of Warcraft imagery © Blizzard Entertainment; portrait source: Method."}

if __name__ == "__main__":
    items = [(raid, boss) for raid, bosses in BOSSES.items() for boss in bosses]
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        portraits = list(pool.map(fetch_boss, items))
    (ROOT / "assets" / "image-sources.json").write_text(json.dumps(portraits, indent=2) + "\n", encoding="utf-8")
    print(f"Downloaded {len(portraits)} verified PNG portraits.")
