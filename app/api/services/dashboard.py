from services import deck as deck_service
from services import review as review_service
from services import stats as stats_service
from services.serialize import normalize_deck_doc


async def get_dashboard(user_id: str, include_archived: bool = False) -> dict:
    decks = await deck_service.get_decks(user_id, include_archived)
    deck_stats = await stats_service.get_deck_stats(user_id, include_archived=True)
    summary = await stats_service.get_summary(user_id)
    due_summary = await review_service.get_due_summary(user_id)

    stats_by_deck = {stat["deck_id"]: stat for stat in deck_stats}
    dashboard_decks = []

    for deck in decks:
        normalized = normalize_deck_doc(deck) if "_id" in deck else deck
        deck_id = normalized["_id"]
        stats = stats_by_deck.get(deck_id, {})
        total = stats.get("total", 0)
        mastered = stats.get("mastered", 0)
        dashboard_decks.append({
            **normalized,
            "due_count": due_summary["by_deck"].get(deck_id, 0),
            "total": total,
            "mastered": mastered,
            "learning": stats.get("learning", 0),
            "new": stats.get("new", 0),
            "mastery_pct": round((mastered / total) * 100) if total > 0 else 0,
        })

    dashboard_decks.sort(
        key=lambda d: (-d["due_count"], d.get("title", "").lower()),
    )

    focus = next(
        (d for d in dashboard_decks if not d.get("is_archived") and d["due_count"] > 0),
        None,
    )

    return {
        "decks": dashboard_decks,
        "summary": summary,
        "total_due": due_summary["total"],
        "focus_deck_id": focus["_id"] if focus else None,
    }
