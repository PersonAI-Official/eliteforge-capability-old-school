#!/usr/bin/env python3
"""Verify the generated Tron theme capability pack and standalone theme ZIP."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path

THEME_ID = "old-school-v3"
THEME_NAME = "Old School"
THEME_PROTOCOL = 3
THEME_DIR = f"themes/{THEME_ID}"
THEME_MANIFEST = "tron/themes.json"
THEME_SKIN_ENTRY = f"{THEME_DIR}/skin.json"
REQUIRED_PACK_FILES = {
    "manifest.json",
    "checksums.json",
    "build-info.json",
    "README.md",
    "README.zh-CN.md",
    "docs/preview.png",
    THEME_MANIFEST,
    THEME_SKIN_ENTRY,
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def read_json(archive, name):
    try:
        return json.loads(archive.read(name).decode("utf-8"))
    except KeyError as error:
        raise ValueError(f"missing archive entry: {name}") from error


def native_magic(head):
    if head.startswith(b"\x7fELF"):
        return "ELF"
    if head[:4].hex() in {"feedface", "cefaedfe", "feedfacf", "cffaedfe", "cafebabe", "bebafeca", "cafebabf"}:
        return "Mach-O"
    if head[:2] == b"MZ" and len(head) >= 0x40:
        offset = int.from_bytes(head[0x3c:0x40], "little")
        if head[offset : offset + 4] == b"PE\0\0":
            return "PE"
    return None


def main():
    require(len(sys.argv) == 3, "usage: verify_archive.py <pack.zip> <theme.zip>")
    pack_path, theme_path = (Path(arg).resolve() for arg in sys.argv[1:])
    theme_bytes = theme_path.read_bytes()

    with zipfile.ZipFile(theme_path) as theme:
        standalone_skin_bytes = theme.read("skin.json")
        skin = json.loads(standalone_skin_bytes.decode("utf-8"))
        css_rel = skin.get("resources", {}).get("css")
        require(isinstance(css_rel, str) and css_rel.startswith("assets/") and css_rel.endswith(".css"), "theme CSS resource mismatch")
        theme_names = sorted(theme.namelist())
        require(theme_names == sorted([css_rel, "skin.json"]), f"unexpected theme entries: {theme_names}")
        standalone_css_bytes = theme.read(css_rel)
        require(skin.get("id") == THEME_ID, "theme id mismatch")
        require(skin.get("name") == THEME_NAME, "theme name mismatch")
        require(skin.get("version") == THEME_PROTOCOL, "theme protocol version must be 3")
        require(set(skin.get("variants", {})) == {"light", "dark"}, "theme must provide light and dark variants")
        require(skin.get("resources", {}).get("background") is None and skin.get("resources", {}).get("font") is None, "theme must stay offline and CSS-only")
        require(standalone_css_bytes.decode("utf-8").strip(), "theme CSS must not be empty")
    theme_css_entry = f"{THEME_DIR}/{css_rel}"

    with zipfile.ZipFile(pack_path) as pack:
        infos = pack.infolist()
        names = [info.filename for info in infos]
        require(len(names) == len(set(names)), "pack ZIP contains duplicate entries")
        require(all(not info.is_dir() for info in infos), "pack ZIP should contain files only")
        require(all((info.external_attr >> 16) & 0o170000 != 0o120000 for info in infos), "pack ZIP contains a symlink")
        require(set(names) >= REQUIRED_PACK_FILES | {theme_css_entry}, f"missing required pack entries: {sorted((REQUIRED_PACK_FILES | {theme_css_entry}) - set(names))}")
        require(f"{THEME_DIR}.zip" not in names, "pack ZIP must not embed a nested theme ZIP")

        manifest = read_json(pack, "manifest.json")
        require(manifest.get("id") == "tron.old-school", "unexpected pack id")
        require(manifest.get("category") == "themes", "pack category must be themes")
        require(manifest.get("platform") == "any" and manifest.get("runtime") == "declarative", "pack must be universal declarative")
        require(manifest.get("manifest_version") == 1, "manifest_version must be 1")
        require(manifest.get("framework") == "^1.2.0", "unexpected framework range")
        require(manifest.get("backend") is None, "declarative pack must not declare backend")
        resources = set(manifest.get("resources", []))
        require(set(names) - {"manifest.json", "checksums.json"} <= resources, "pack has entries not declared in manifest.resources")
        require(resources <= set(names), f"manifest.resources entries missing from ZIP: {sorted(resources - set(names))}")
        require({THEME_MANIFEST, THEME_SKIN_ENTRY, theme_css_entry} <= resources, "theme declaration and payload must be declared resources")

        themes_decl = read_json(pack, THEME_MANIFEST)
        require(themes_decl == {"version": 1, "themes": [{"file": THEME_SKIN_ENTRY}]}, "unexpected tron/themes.json contents")

        checksums = read_json(pack, "checksums.json")
        require(set(checksums) == set(names) - {"checksums.json"}, "checksums.json must cover every non-checksum entry")
        for name in names:
            raw = pack.read(name)
            if name != "checksums.json":
                require(checksums[name] == sha(raw), f"checksum mismatch: {name}")
            require(native_magic(raw[:4096]) is None, f"declarative pack contains a native binary: {name}")

        pack_skin_bytes = pack.read(THEME_SKIN_ENTRY)
        pack_css_bytes = pack.read(theme_css_entry)
        require(pack_skin_bytes == standalone_skin_bytes, "pack skin.json differs from standalone theme ZIP")
        require(pack_css_bytes == standalone_css_bytes, "pack CSS differs from standalone theme ZIP")

        info = read_json(pack, "build-info.json")
        theme_meta = info.get("theme", {})
        require(theme_meta.get("id") == THEME_ID, "build-info theme id mismatch")
        require(theme_meta.get("entry") == THEME_SKIN_ENTRY, "build-info theme entry mismatch")
        require(theme_meta.get("stylesheet") == theme_css_entry, "build-info theme stylesheet mismatch")
        require(theme_meta.get("skinSha256") == sha(pack_skin_bytes), "build-info skin sha256 mismatch")
        require(theme_meta.get("cssSha256") == sha(pack_css_bytes), "build-info css sha256 mismatch")
        require(theme_meta.get("standaloneZipSha256") == sha(theme_bytes), "build-info standalone zip sha256 mismatch")
        require(theme_meta.get("standaloneZipBytes") == len(theme_bytes), "build-info standalone zip size mismatch")

    print(f"OK: verified {pack_path.name} and {theme_path.name} ({len(theme_bytes)} standalone theme bytes)")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, zipfile.BadZipFile, json.JSONDecodeError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)
