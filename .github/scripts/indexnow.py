"""Notify IndexNow only of public sitemap URLs and changes after publication."""
import json, os, re, subprocess, time, urllib.request, urllib.error
from pathlib import Path
from urllib.parse import urlsplit, quote, unquote
from xml.etree import ElementTree as ET

HOST = "jormanbravo.com"
ORIGIN = "https://" + HOST
KEY = "3e62ef72a917401cba7e25d7579c957c"
KEY_FILE = KEY + ".txt"
KEY_URL = ORIGIN + "/" + KEY_FILE
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"

def git(*args):
    return subprocess.check_output(["git", *args])

def sitemap(raw):
    return {e.text.strip() for e in ET.fromstring(raw).iter(NS + "loc")
            if e.text and urlsplit(e.text.strip()).scheme == "https"
            and urlsplit(e.text.strip()).netloc == HOST}

def path_for(url):
    p = unquote(urlsplit(url).path).lstrip("/")
    if not p or p.endswith("/"):
        p += "index.html"
    if ".." in Path(p).parts:
        raise ValueError("Invalid sitemap path")
    return p

# Cache-busting asset versions (e.g. cookies.js?v=7, styles.css?v11) are not content changes.
ASSET_VERSION = re.compile(rb"(\.(?:css|js|mjs|webp|png|jpe?g|gif|svg|avif|ico|woff2?))\?v=?[\w.-]*")

def only_asset_versions_changed(path):
    try:
        previous = git("show", before + ":" + path)
    except subprocess.CalledProcessError:
        return False
    current_file = Path(path)
    if not current_file.is_file():
        return False
    return ASSET_VERSION.sub(rb"\1", previous) == ASSET_VERSION.sub(rb"\1", current_file.read_bytes())

def get(url):
    req = urllib.request.Request(url, headers={"Cache-Control": "no-cache",
                                                "User-Agent": "JBStudio-IndexNow/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as e:
        return e.code, b""

current = sitemap(Path("sitemap.xml").read_bytes())
before = os.environ.get("BEFORE", "")
initial = os.environ.get("EVENT") == "workflow_dispatch" or not before or not before.strip("0")
old = set()
if not initial:
    try:
        old = sitemap(git("show", before + ":sitemap.xml"))
        git("cat-file", "-e", before + ":" + KEY_FILE)
    except subprocess.CalledProcessError:
        initial = True

if initial:
    candidates = current
else:
    changed = set(git("diff", "--name-only", "--no-renames", "-z", before, "HEAD")
                  .decode().strip("\0").split("\0"))
    candidates = (current - old) | {url for url in current | old if path_for(url) in changed
                                    and not (url in current and url in old
                                             and only_asset_versions_changed(path_for(url)))}
    # Removed sitemap entries are submitted only if their page was actually deleted.
    candidates |= {url for url in old - current if not Path(path_for(url)).exists()}

pending = {}
for url in sorted(candidates):
    path = Path(path_for(url))
    if path.is_file() and url in current:
        pending[url] = path.read_bytes()
    elif not path.exists() and url in old:
        pending[url] = None

if not pending:
    print("No changed public sitemap URLs; nothing to notify.")
    raise SystemExit(0)

# Check the deployed key and exact deployed HTML before notifying. .nojekyll
# ensures these static HTML files are published without template conversion.
deadline = time.monotonic() + 600
while True:
    try:
        status, body = get(KEY_URL)
        key_ready = status == 200 and body.decode().strip() == KEY
        ready = key_ready and all(
            (status in (404, 410) if expected is None else status == 200 and body == expected)
            for url, expected in pending.items()
            for status, body in [get(url)]
        )
        if ready:
            break
    except (OSError, UnicodeError):
        pass
    if time.monotonic() >= deadline:
        raise SystemExit("Public deployment not verified; rerun after deployment.")
    time.sleep(15)

urls = sorted(pending)
for start in range(0, len(urls), 10000):
    batch = urls[start:start+10000]
    payload = json.dumps({"host": HOST, "key": KEY, "keyLocation": KEY_URL,
                          "urlList": batch}).encode()
    request = urllib.request.Request("https://api.indexnow.org/indexnow",
        data=payload, headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST")
    with urllib.request.urlopen(request, timeout=30) as response:
        if response.status not in (200, 202):
            raise SystemExit("Unexpected IndexNow response: " + str(response.status))
        print("IndexNow HTTP", response.status, "URLs:", len(batch))
        for url in batch:
            print(url)
