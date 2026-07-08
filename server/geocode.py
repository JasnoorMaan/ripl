import httpx

async def reverse_geocode(lat: float, lng: float) -> str | None:
    """Coordinate → human locality via OpenStreetMap Nominatim. Rate limit: 1 req/sec."""
    url = "https://nominatim.openstreetmap.org/reverse"
    params = {"lat": lat, "lon": lng, "format": "json", "zoom": 16, "addressdetails": 1}
    headers = {"User-Agent": "ripl-expense-tracker/1.0 (contact: you@example.com)"}  # required by Nominatim
    try:
        async with httpx.AsyncClient(timeout=15) as c:
            r = await c.get(url, params=params, headers=headers)
            if r.status_code != 200:
                return None
            addr = r.json().get("address", {})
            # prefer neighbourhood/suburb → city; fall back to display_name
            parts = [addr.get("suburb") or addr.get("neighbourhood") or addr.get("residential"),
                     addr.get("city") or addr.get("town") or addr.get("state_district")]
            parts = [p for p in parts if p]
            return ", ".join(parts) if parts else r.json().get("display_name", "").split(",")[0]
    except Exception:
        return None