from collections import defaultdict
from statistics import mean, pstdev

def weekly_stats(txns: list) -> dict:
    if not txns:
        return {}
    total = sum(t.amount for t in txns)
    by_cat = defaultdict(float)
    for t in txns:
        by_cat[t.category] += t.amount
    top_cat = max(by_cat, key=by_cat.get)
    by_place = defaultdict(float)
    for t in txns:
        if t.place:
            by_place[t.place] += t.amount
    top_place = max(by_place, key=by_place.get) if by_place else None
    return {
        "total": round(total, 2),
        "count": len(txns),
        "by_category": {k: round(v, 2) for k, v in by_cat.items()},
        "top_category": top_cat,
        "top_place": top_place,
    }

def find_anomalies(txns: list, history_by_cat: dict) -> list:
    """z-score each txn against its category's historical mean/stddev. Flag |z| > 2."""
    out = []
    for t in txns:
        hist = history_by_cat.get(t.category, [])
        if len(hist) < 5:            # need enough history to judge
            continue
        m, sd = mean(hist), pstdev(hist)
        if sd == 0:
            continue
        z = (t.amount - m) / sd
        if z > 2:                    # unusually high spend
            out.append({"txn": t, "z": round(z, 1), "cat_mean": round(m, 2)})
    return out