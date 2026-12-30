#!/usr/bin/env python3
"""Convert a public football stats CSV into RetroXI's normalized players.json schema.

Zero external dependencies or API keys are required (Python 3.9+ stdlib only).

Expected CSV columns (case-insensitive; aliases supported):
    name            Full display name (required)
    short_name      Card label; defaults to last word of `name`
    position        GK | DEF | MID | FWD (also maps ST, LW, CM, CB, RB, etc.)
    rating          Overall rating (1-99; aliases: overall, ovr)
    era             modern | 2000s | 90s | icon (defaults to `modern`)
    tier            bronze | silver | gold | vintage | elite | icon (optional; inferred)
    club_code       3-letter club code (aliases: club, clubCode; sanitized to A-Z)
    country_code    2-letter ISO code (aliases: country, nationality, countryCode)
    jersey_number   Shirt number 1-99 (aliases: jerseyNumber, number; defaults to 10)
    pac, sho, pas, dri, def, phy
                    Six face stats clamped to 1-99 (defaults to rating-based estimates)

Usage:
    python scripts/csv_to_players.py input.csv --out src/data/players.json
    python scripts/csv_to_players.py input.csv --out out.json --default-era 2000s --limit 80
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from typing import Any

# Map granular tactical positions from public datasets into RetroXI's 4 groups.
POSITION_MAP: dict[str, str] = {
    "GK": "GK",
    "GOALKEEPER": "GK",
    "DEF": "DEF",
    "CB": "DEF",
    "LB": "DEF",
    "RB": "DEF",
    "LWB": "DEF",
    "RWB": "DEF",
    "SW": "DEF",
    "DF": "DEF",
    "MID": "MID",
    "CDM": "MID",
    "CM": "MID",
    "CAM": "MID",
    "LM": "MID",
    "RM": "MID",
    "DM": "MID",
    "AM": "MID",
    "MF": "MID",
    "FWD": "FWD",
    "ST": "FWD",
    "CF": "FWD",
    "LW": "FWD",
    "RW": "FWD",
    "LF": "FWD",
    "RF": "FWD",
    "SS": "FWD",
    "FW": "FWD",
}

VALID_ERAS = {"modern", "2000s", "90s", "icon"}
VALID_TIERS = {"bronze", "silver", "gold", "vintage", "elite", "icon"}
STAT_KEYS = ("pac", "sho", "pas", "dri", "def", "phy")


def clamp(value: int, low: int = 1, high: int = 99) -> int:
    """Clamp an integer attribute safely into [low, high]."""
    return max(low, min(high, value))


def parse_int(raw: str | None, fallback: int) -> int:
    """Parse an integer from a CSV cell, tolerating floats or empty strings."""
    if raw is None:
        return fallback
    cleaned = raw.strip()
    if not cleaned:
        return fallback
    try:
        return int(round(float(cleaned)))
    except ValueError:
        return fallback


def pick(row: dict[str, str], *keys: str, default: str = "") -> str:
    """Return the first non-empty matching column value (case-insensitive)."""
    for key in keys:
        value = row.get(key.lower())
        if value is not None and value.strip():
            return value.strip()
    return default


def normalize_position(raw: str) -> str:
    """Normalize granular positions (e.g., 'CB, RB') into GK | DEF | MID | FWD."""
    first_token = re.split(r"[,;/|\s]+", raw.strip().upper())[0] if raw else ""
    if first_token in POSITION_MAP:
        return POSITION_MAP[first_token]
    raise ValueError(f"Unsupported position value: {raw!r}")


def normalize_era(raw: str, default_era: str) -> str:
    """Normalize era labels to one of: modern, 2000s, 90s, icon."""
    token = raw.strip().lower()
    if not token:
        return default_era
    aliases = {
        "2020s": "modern",
        "2010s": "modern",
        "current": "modern",
        "00s": "2000s",
        "2000": "2000s",
        "1990s": "90s",
        "90": "90s",
        "classic": "90s",
        "legend": "icon",
        "icons": "icon",
    }
    normalized = aliases.get(token, token)
    if normalized not in VALID_ERAS:
        raise ValueError(f"Unsupported era value: {raw!r} (expected {sorted(VALID_ERAS)})")
    return normalized


def infer_tier(rating: int, era: str, raw_tier: str) -> str:
    """Use an explicit valid tier if provided; otherwise infer from era and rating."""
    candidate = raw_tier.strip().lower()
    if candidate in VALID_TIERS:
        return candidate
    if era == "icon":
        return "icon"
    if era == "90s":
        return "vintage"
    if rating >= 87:
        return "elite"
    if rating >= 83:
        return "gold"
    if rating >= 80:
        return "silver"
    return "bronze"


def sanitize_code(raw: str, length: int, fallback: str) -> str:
    """Extract uppercase ASCII letters of exact length for club/country codes."""
    letters = re.sub(r"[^A-Za-z]", "", raw or "").upper()
    if len(letters) >= length:
        return letters[:length]
    return (letters + fallback)[:length]


def row_to_player(row: dict[str, str], index: int, default_era: str) -> dict[str, Any]:
    """Transform a single lowercased CSV row dict into a RetroXI Player record."""
    name = pick(row, "name", "player", "full_name")
    if not name:
        raise ValueError(f"Row {index}: missing required 'name' column")

    short_name = pick(row, "short_name", "shortName", "display_name")
    if not short_name:
        short_name = name.split()[-1]

    position = normalize_position(pick(row, "position", "pos", "positions"))
    rating = clamp(parse_int(pick(row, "rating", "overall", "ovr"), 80), 40, 99)
    era = normalize_era(pick(row, "era"), default_era)
    tier = infer_tier(rating, era, pick(row, "tier"))

    club_code = sanitize_code(pick(row, "club_code", "clubCode", "club", "team"), 3, "XXX")
    country_code = sanitize_code(
        pick(row, "country_code", "countryCode", "country", "nationality"),
        2,
        "XX",
    )
    jersey_number = clamp(
        parse_int(pick(row, "jersey_number", "jerseyNumber", "number", "shirt"), 10),
        1,
        99,
    )

    stats = {
        key: clamp(parse_int(pick(row, key), rating - 2))
        for key in STAT_KEYS
    }

    return {
        "id": f"p-{index:03d}",
        "name": name,
        "shortName": short_name,
        "position": position,
        "rating": rating,
        "era": era,
        "tier": tier,
        "clubCode": club_code,
        "countryCode": country_code,
        "jerseyNumber": jersey_number,
        "stats": stats,
    }


def convert_csv(
    csv_path: Path,
    default_era: str = "modern",
    limit: int | None = None,
) -> list[dict[str, Any]]:
    """Read a UTF-8 CSV file and return normalized RetroXI player dicts."""
    players: list[dict[str, Any]] = []
    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if not reader.fieldnames:
            raise ValueError("CSV file has no header row.")

        for raw_row in reader:
            if limit is not None and len(players) >= limit:
                break
            lowercased = {
                (k or "").strip().lower(): (v or "")
                for k, v in raw_row.items()
            }
            players.append(row_to_player(lowercased, len(players) + 1, default_era))

    return players


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Convert a public football stats CSV into RetroXI players.json format."
    )
    parser.add_argument("csv_path", type=Path, help="Path to source CSV file.")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("src/data/players.json"),
        help="Output JSON file path (default: src/data/players.json).",
    )
    parser.add_argument(
        "--default-era",
        choices=sorted(VALID_ERAS),
        default="modern",
        help="Era assigned when a CSV row omits the 'era' column.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Optional maximum number of players to convert.",
    )
    args = parser.parse_args()

    if not args.csv_path.is_file():
        print(f"Error: CSV file not found: {args.csv_path}", file=sys.stderr)
        return 1

    try:
        players = convert_csv(args.csv_path, default_era=args.default_era, limit=args.limit)
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(players, indent=2) + "\n", encoding="utf-8")
    print(f"Converted {len(players)} player(s) -> {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
