#!/usr/bin/env python3
"""Publication hebdomadaire sur les réseaux (GitHub Actions).

Chaque semaine : choisit une page du site déjà publiée et pas encore partagée,
fabrique une image 1200x630, puis publie sur chaque canal dont les secrets existent.
Un canal sans secret est ignoré (pas d'erreur). Résultat journalisé dans data/social-log.json.

Canaux automatisés : Bluesky, Mastodon, page Facebook, Instagram, Threads, Pinterest,
Blogger, WordPress.com. Les autres (Medium, Substack, Reddit, YouTube, LinkedIn, X)
n'ont pas d'API d'écriture accessible : ils restent manuels ou passent par le navigateur.

Variables : DRY_RUN=1 (rien n'est publié), ONLY=bluesky,mastodon (limiter les canaux),
ROUTE=/candy-ai/ (forcer une page).
"""
import json, os, re, sys, glob, datetime, textwrap, io, html
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = os.environ.get("SITE_URL", "https://www.aigirlfriendrated.com").rstrip("/")
REPO = os.environ.get("GITHUB_REPOSITORY", "Rabary17/candyai.com")
BRANCH = os.environ.get("GITHUB_REF_NAME", "main")
DRY = os.environ.get("DRY_RUN", "") in ("1", "true")
ONLY = [x for x in os.environ.get("ONLY", "").split(",") if x]
TODAY = os.environ.get("FAKE_TODAY") or datetime.date.today().isoformat()
LOG = ROOT / "data" / "social-log.json"
CARDS = ROOT / "social" / "cards"
UA = {"User-Agent": "aigirlfriendrated-social/1.0"}


# ---------- choix de la page ----------
def front(path):
    s = path.read_text(encoding="utf-8")
    if not s.startswith("---"):
        return None, s
    _, fm, body = s.split("---", 2)
    d = {}
    for line in fm.splitlines():
        m = re.match(r'^([A-Za-z0-9]+):\s*(.*)$', line)
        if m:
            v = m.group(2).strip()
            if v.startswith('"') and v.endswith('"'):
                v = v[1:-1].replace('\\"', '"')
            d[m.group(1)] = v
    return d, body


def route_of(path):
    rel = path.relative_to(ROOT / "content").with_suffix("")
    parts = list(rel.parts)
    lang = parts.pop(0)
    if parts and parts[-1] == "index":
        parts.pop()
    r = "/" + "/".join(parts) + ("/" if parts else "")
    return lang, (r if lang == "en" else f"/{lang}{r}")


def faq(body, n=2):
    out = []
    for q, a in re.findall(r'\{\s*q:\s*"((?:[^"\\]|\\.)*)",\s*a:\s*"((?:[^"\\]|\\.)*)"\s*\}', body):
        out.append((q.replace('\\"', '"'), a.replace('\\"', '"')))
    return out[:n]


def pick():
    done = {e["route"] for e in json.loads(LOG.read_text())} if LOG.exists() else set()
    forced = os.environ.get("ROUTE")
    cands = []
    for p in glob.glob(str(ROOT / "content" / "*" / "**" / "*.mdx"), recursive=True):
        p = Path(p)
        lang, route = route_of(p)
        if lang not in ("en", "fr"):
            continue
        d, body = front(p)
        if not d or d.get("template") in ("page", None):
            continue
        if d.get("publishAt", "0000") > TODAY:
            continue
        if forced and route != forced:
            continue
        if not forced and route in done:
            continue
        cands.append((d.get("publishAt") or d.get("updated") or "", lang == "en", route, lang, d, body))
    if not cands:
        return None
    # La plus récente d'abord, l'anglais avant le français (audience des réseaux).
    cands.sort(key=lambda c: (c[0], c[1]), reverse=True)
    _, _, route, lang, d, body = cands[0]
    return {"route": route, "lang": lang, "url": SITE + route, "title": d.get("title", ""), "h1": d.get("h1", ""),
            "desc": d.get("description", ""), "lede": d.get("lede", ""), "image": d.get("image", ""),
            "faq": faq(body)}


# ---------- image ----------
def font(size, bold=True):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
              "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f):
            from PIL import ImageFont
            return ImageFont.truetype(f, size)
    from PIL import ImageFont
    return ImageFont.load_default()


def card(p):
    from PIL import Image, ImageDraw, ImageEnhance
    W, H = 1200, 630
    bg = None
    if p["image"]:
        src = ROOT / "public" / p["image"].lstrip("/")
        if src.exists():
            bg = Image.open(src).convert("RGB")
    if bg is None:
        bg = Image.new("RGB", (W, H), (20, 15, 45))
    r = max(W / bg.width, H / bg.height)
    bg = bg.resize((int(bg.width * r) + 1, int(bg.height * r) + 1))
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    bg = ImageEnhance.Brightness(bg).enhance(0.35).convert("RGBA")
    ov = Image.new("RGBA", (W, H), (20, 15, 45, 0))
    d = ImageDraw.Draw(ov)
    d.rectangle([0, H - 150, W, H], fill=(20, 15, 45, 255))
    bg.alpha_composite(ov)
    d = ImageDraw.Draw(bg)
    title = p["h1"] or p["title"]
    lines = textwrap.wrap(title, 28)[:4]
    y = 70
    for ln in lines:
        d.text((60, y), ln, font=font(62), fill=(255, 255, 255))
        y += 76
    logo = ROOT / "public" / "brand" / "logo-horizontal.png"
    if logo.exists():
        lg = Image.open(logo).convert("RGBA")
        k = 90 / lg.height
        lg = lg.resize((int(lg.width * k), 90))
        bg.alpha_composite(lg, (40, H - 120))
    d.text((W - 60, H - 78), SITE.replace("https://", ""), font=font(28, False), fill=(255, 197, 61), anchor="rm")
    CARDS.mkdir(parents=True, exist_ok=True)
    slug = p["route"].strip("/").replace("/", "-") or "home"
    out = CARDS / f"{TODAY}-{slug}.jpg"
    bg.convert("RGB").save(out, quality=88)
    return out


def raw_url(path):
    return f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/{path.relative_to(ROOT).as_posix()}"


# ---------- textes ----------
TAGS = "#AIGirlfriend #AICompanion #AIApps"
TAGS_FR = "#PetiteAmieIA #CompagnonIA #IA"


def short(p, limit):
    tags = TAGS if p["lang"] == "en" else TAGS_FR
    base = p["desc"] or p["lede"]
    room = limit - len(p["url"]) - len(tags) - 4
    if len(base) > room:
        base = base[: max(0, room - 1)].rsplit(" ", 1)[0] + "…"
    return f"{base}\n\n{p['url']}\n{tags}"


def long_html(p):
    more = "Read the full review" if p["lang"] == "en" else "Lire l'article complet"
    parts = [f"<p>{html.escape(p['lede'] or p['desc'])}</p>"]
    for q, a in p["faq"]:
        parts.append(f"<h3>{html.escape(q)}</h3><p>{html.escape(a)}</p>")
    parts.append(f'<p><a href="{p["url"]}">{more}: {html.escape(p["h1"] or p["title"])}</a></p>')
    return "\n".join(parts)


# ---------- canaux ----------
def http():
    import requests
    s = requests.Session()
    s.headers.update(UA)
    return s


def bluesky(p, img, env):
    s = http()
    sess = s.post("https://bsky.social/xrpc/com.atproto.server.createSession",
                  json={"identifier": env["BLUESKY_HANDLE"], "password": env["BLUESKY_APP_PASSWORD"]}).json()
    hdr = {"Authorization": "Bearer " + sess["accessJwt"]}
    blob = s.post("https://bsky.social/xrpc/com.atproto.repo.uploadBlob", data=img.read_bytes(),
                  headers={**hdr, "Content-Type": "image/jpeg"}).json()["blob"]
    text = short(p, 300).replace(p["url"] + "\n", "").replace("\n\n\n", "\n\n")
    rec = {"$type": "app.bsky.feed.post", "text": text[:300], "createdAt": datetime.datetime.utcnow().isoformat() + "Z",
           "embed": {"$type": "app.bsky.embed.external", "external": {"uri": p["url"], "title": p["title"][:300],
                                                                     "description": p["desc"][:300], "thumb": blob}}}
    r = s.post("https://bsky.social/xrpc/com.atproto.repo.createRecord", headers=hdr,
               json={"repo": sess["did"], "collection": "app.bsky.feed.post", "record": rec})
    r.raise_for_status()
    return r.json().get("uri")


def mastodon(p, img, env):
    s = http()
    base = env["MASTODON_INSTANCE"].rstrip("/")
    hdr = {"Authorization": "Bearer " + env["MASTODON_TOKEN"]}
    m = s.post(base + "/api/v2/media", headers=hdr, files={"file": (img.name, img.read_bytes(), "image/jpeg")},
               data={"description": p["h1"] or p["title"]}).json()
    r = s.post(base + "/api/v1/statuses", headers=hdr, data={"status": short(p, 500), "media_ids[]": m["id"]})
    r.raise_for_status()
    return r.json().get("url")


def facebook(p, img, env):
    s = http()
    r = s.post(f"https://graph.facebook.com/v21.0/{env['FB_PAGE_ID']}/photos",
               data={"url": raw_url(img), "caption": short(p, 1500), "access_token": env["FB_PAGE_TOKEN"]})
    r.raise_for_status()
    return r.json().get("post_id") or r.json().get("id")


def instagram(p, img, env):
    s = http()
    g = "https://graph.facebook.com/v21.0/"
    cap = (p["desc"] or p["lede"]) + ("\n\nFull review: link in bio.\n" if p["lang"] == "en" else "\n\nArticle complet : lien en bio.\n") \
        + (TAGS if p["lang"] == "en" else TAGS_FR)
    c = s.post(g + env["IG_USER_ID"] + "/media", data={"image_url": raw_url(img), "caption": cap,
                                                        "access_token": env["FB_PAGE_TOKEN"]}).json()
    r = s.post(g + env["IG_USER_ID"] + "/media_publish", data={"creation_id": c["id"], "access_token": env["FB_PAGE_TOKEN"]})
    r.raise_for_status()
    return r.json().get("id")


def threads(p, img, env):
    s = http()
    g = "https://graph.threads.net/v1.0/"
    c = s.post(g + env["THREADS_USER_ID"] + "/threads", data={"media_type": "IMAGE", "image_url": raw_url(img),
                                                                "text": short(p, 500), "access_token": env["THREADS_TOKEN"]}).json()
    import time
    time.sleep(20)
    r = s.post(g + env["THREADS_USER_ID"] + "/threads_publish", data={"creation_id": c["id"], "access_token": env["THREADS_TOKEN"]})
    r.raise_for_status()
    return r.json().get("id")


def pinterest(p, img, env):
    s = http()
    r = s.post("https://api.pinterest.com/v5/pins", headers={"Authorization": "Bearer " + env["PINTEREST_TOKEN"]},
               json={"board_id": env["PINTEREST_BOARD_ID"], "link": p["url"], "title": (p["h1"] or p["title"])[:100],
                     "description": (p["desc"])[:500], "media_source": {"source_type": "image_url", "url": raw_url(img)}})
    r.raise_for_status()
    return r.json().get("id")


def google_token(env):
    s = http()
    r = s.post("https://oauth2.googleapis.com/token", data={"client_id": env["GOOGLE_CLIENT_ID"], "client_secret": env["GOOGLE_CLIENT_SECRET"],
                                                           "refresh_token": env["BLOGGER_REFRESH_TOKEN"], "grant_type": "refresh_token"})
    r.raise_for_status()
    return r.json()["access_token"]


def blogger(p, img, env):
    s = http()
    content = f'<p><img src="{raw_url(img)}" alt="{html.escape(p["h1"] or p["title"])}" width="1200" height="630"></p>' + long_html(p)
    r = s.post(f"https://www.googleapis.com/blogger/v3/blogs/{env['BLOGGER_BLOG_ID']}/posts/",
               headers={"Authorization": "Bearer " + google_token(env)},
               json={"title": p["h1"] or p["title"], "content": content, "labels": ["AI companion", "Reviews"]})
    r.raise_for_status()
    return r.json().get("url")


def wordpress(p, img, env):
    s = http()
    content = f'<img src="{raw_url(img)}" alt="{html.escape(p["h1"] or p["title"])}" width="1200" height="630">' + long_html(p)
    r = s.post(f"https://public-api.wordpress.com/rest/v1.1/sites/{env['WPCOM_SITE']}/posts/new",
               headers={"Authorization": "Bearer " + env["WPCOM_TOKEN"]},
               data={"title": p["h1"] or p["title"], "content": content, "tags": "AI companion,AI girlfriend,reviews"})
    r.raise_for_status()
    return r.json().get("URL")


CHANNELS = {
    "bluesky": (bluesky, ["BLUESKY_HANDLE", "BLUESKY_APP_PASSWORD"]),
    "mastodon": (mastodon, ["MASTODON_INSTANCE", "MASTODON_TOKEN"]),
    "facebook": (facebook, ["FB_PAGE_ID", "FB_PAGE_TOKEN"]),
    "instagram": (instagram, ["IG_USER_ID", "FB_PAGE_TOKEN"]),
    "threads": (threads, ["THREADS_USER_ID", "THREADS_TOKEN"]),
    "pinterest": (pinterest, ["PINTEREST_TOKEN", "PINTEREST_BOARD_ID"]),
    "blogger": (blogger, ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "BLOGGER_REFRESH_TOKEN", "BLOGGER_BLOG_ID"]),
    "wordpress": (wordpress, ["WPCOM_SITE", "WPCOM_TOKEN"]),
}


def main():
    p = pick()
    if not p:
        print("Aucune page à partager cette semaine.")
        return 0
    print("Page :", p["url"])
    img = card(p)
    print("Image :", img.relative_to(ROOT))
    if os.environ.get("STAGE") == "card":
        Path(os.environ.get("GITHUB_OUTPUT", "/dev/null")).open("a").write(f"route={p['route']}\n")
        return 0
    results = {}
    for name, (fn, keys) in CHANNELS.items():
        if ONLY and name not in ONLY:
            continue
        env = {k: os.environ.get(k, "") for k in keys}
        if not all(env.values()):
            results[name] = "ignoré (secrets absents)"
            continue
        if DRY:
            results[name] = "dry-run"
            continue
        try:
            results[name] = "ok " + str(fn(p, img, env))
        except Exception as e:
            results[name] = "erreur " + str(e)[:200]
    for k, v in results.items():
        print(f"  {k:10} {v}")
    if not DRY:
        log = json.loads(LOG.read_text()) if LOG.exists() else []
        log.append({"date": TODAY, "route": p["route"], "image": img.relative_to(ROOT).as_posix(), "results": results})
        LOG.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
