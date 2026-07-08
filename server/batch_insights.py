import asyncio
from datetime import datetime, timedelta
from collections import defaultdict
from sqlmodel import Session, select
from database import engine
from models import User, Transaction, Insight
from geocode import reverse_geocode
from stats import weekly_stats, find_anomalies
from llm import generate
import json

async def process_user(session: Session, user: User):
    now = datetime.now()
    week_ago = now - timedelta(days=7)

    # 1. reverse-geocode unresolved transactions (respect Nominatim 1 req/sec)
    pending = session.exec(
        select(Transaction).where(
            Transaction.user_id == user.id,
            Transaction.lat.is_not(None),
            Transaction.place_resolved == False,   # noqa: E712
        )
    ).all()
    for t in pending:
        place = await reverse_geocode(t.lat, t.lng)
        t.place = place
        t.place_resolved = True
        session.add(t)
        session.commit()
        await asyncio.sleep(1.1)                   # Nominatim rate limit

    # 2. this week's transactions
    week_txns = session.exec(
        select(Transaction).where(
            Transaction.user_id == user.id,
            Transaction.created_at >= week_ago,
        )
    ).all()
    if not week_txns:
        return

    stats = weekly_stats(week_txns)

    # 3. summary insight
    prompt = (
        "You are a sharp personal-finance analyst. Write ONE punchy sentence (max 18 words) "
        "revealing something NON-OBVIOUS about this week's spending — a pattern, a concentration, "
        "a place, or a shift. Do NOT restate totals the user can already see. No preamble. "
        "Round rupees to whole numbers.\n"
        f"Data: total ₹{int(stats['total'])}, {stats['count']} transactions. "
        f"By category: {stats['by_category']}. "
        + (f"Concentrated around {stats['top_place']}. " if stats['top_place'] else "")
        + f"Top category {stats['top_category']} is "
        f"{round(stats['by_category'][stats['top_category']]/stats['total']*100)}% of spend."
    )
    try:
        body = await generate(prompt)
    except Exception as e:
        body = (f"You spent ₹{stats['total']} across {stats['count']} transactions this week, "
                f"mostly on {stats['top_category']}"
                + (f" around {stats['top_place']}." if stats['top_place'] else "."))  # templated fallback
    session.add(Insight(
        user_id=user.id,
        kind="summary",
        period="weekly",
        title="Weekly summary",
        body=body,
        data=json.dumps(stats),                 # ← the exact numbers behind this sentence
        period_start=week_ago,
        period_end=now,
    ))

    # 4. anomalies (stats detect, LLM phrases)
    all_txns = session.exec(
        select(Transaction).where(Transaction.user_id == user.id)
    ).all()
    hist = defaultdict(list)
    for t in all_txns:
        hist[t.category].append(t.amount)
    for a in find_anomalies(week_txns, hist):
        t = a["txn"]
        body = (f"₹{t.amount} on {t.category} is unusually high — about "
                f"{a['z']}x above your typical {t.category} spend (₹{a['cat_mean']}).")
        session.add(Insight(
            user_id=user.id,
            kind="anomaly",
            period="weekly",
            title="Unusual spend",
            body=body,
            data=json.dumps({
                "txn_id": t.id,
                "amount": t.amount,
                "category": t.category,
                "z_score": a["z"],
                "category_mean": a["cat_mean"],
            }),                                  # ← provenance for this exact anomaly
            period_start=week_ago,
            period_end=now,
        ))
    session.commit()

async def main():
    with Session(engine) as session:
        users = session.exec(select(User)).all()
        for user in users:
            try:
                await process_user(session, user)
            except Exception as e:
                print(f"[batch] user {user.id} failed: {e}")   # isolate failures
                session.rollback()
                
if __name__ == "__main__":
    asyncio.run(main())