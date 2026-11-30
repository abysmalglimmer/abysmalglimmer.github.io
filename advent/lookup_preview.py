#!/usr/bin/env python3
"""Find an Apple Music 30-second preview for the Advent Calbumdar.

Usage:
    python3 advent/lookup_preview.py "Slayyyter" "BRITTANY MURPHY"
    python3 advent/lookup_preview.py "Slayyyter"            # list albums to pick from

Prints lines you can paste straight into an album entry in advent-data.js
(release date, Apple Music link, preview URL and track ID).
Uses Apple's free iTunes Search API; no account or key needed.
"""
import json
import re
import sys
import urllib.parse
import urllib.request

API = "https://itunes.apple.com"
COUNTRY = "gb"


def get(path, **params):
    params.setdefault("country", COUNTRY)
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    with urllib.request.urlopen(url, timeout=15) as r:
        return json.load(r)["results"]


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def albums_by(artist):
    artists = [a for a in get("search", term=artist, entity="musicArtist", limit=10)
               if norm(a.get("artistName", "")) == norm(artist)]
    if not artists:
        return []
    results = get("lookup", id=artists[0]["artistId"], entity="album", limit=200)
    return [a for a in results if a.get("wrapperType") == "collection"]


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    artist = sys.argv[1]
    track = sys.argv[2] if len(sys.argv) > 2 else None

    albums = albums_by(artist)
    if not albums:
        sys.exit(f"No albums found for {artist!r}. Check the spelling.")

    if not track:
        for a in sorted(albums, key=lambda a: a.get("releaseDate", ""), reverse=True):
            print(f'{a["releaseDate"][:10]}  {a["collectionName"]}  ({a["trackCount"]} tracks)')
        return

    # Check every track on each of the artist's albums.
    matches = []
    for a in albums:
        for t in get("lookup", id=a["collectionId"], entity="song")[1:]:
            if norm(track) in norm(t.get("trackName", "")) and t.get("previewUrl"):
                matches.append((a, t))
    if not matches:
        sys.exit(f"No preview found for {track!r} by {artist!r}.")

    # Prefer the original album: skip singles/EPs (< 5 tracks) if possible, then take the
    # earliest release, so a later deluxe edition doesn't win.
    matches.sort(key=lambda m: (m[0]["trackCount"] < 5, m[0]["releaseDate"]))
    a, t = matches[0]
    print(f'// {t["trackName"]} — from {a["collectionName"]}')
    print(f'    date: "{a["releaseDate"][:10]}",')
    print(f'    appleMusic: "https://music.apple.com/album/{a["collectionId"]}",')
    print("// For an album, add this line inside its previews: [ ... ]")
    print(f'      {{ track: {json.dumps(t["trackName"], ensure_ascii=False)}, previewTrackId: {t["trackId"]},')
    print(f'        snippet: "{t["previewUrl"]}" }},')
    print("// For a Songbumdar song, use these two lines instead")
    print(f'    snippet: "{t["previewUrl"]}",')
    print(f'    previewTrackId: {t["trackId"]},')
    if len(matches) > 1:
        others = sorted({m[0]["collectionName"] for m in matches[1:]})
        print(f"// (also on: {', '.join(others)})")


if __name__ == "__main__":
    main()
