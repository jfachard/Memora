from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from db.indexes import ensure_indexes
from db.maintenance import run_startup_maintenance
from db.mongodb import close_db, connect_db
from routers import auth, cards, dashboard, decks, review, stats, upload

app = FastAPI(title="Memora API", version="0.1.0", redirect_slashes=False)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(decks.router)
app.include_router(cards.router)
app.include_router(upload.router)
app.include_router(review.router)
app.include_router(stats.router)


@app.on_event("startup")
async def startup():
    await connect_db()
    await ensure_indexes()
    await run_startup_maintenance()


@app.on_event("shutdown")
async def shutdown():
    await close_db()


@app.get("/")
async def root():
    return {"message": "Memora API is running 🧠"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_excludes=["venv*", "**/venv/**", "*.pyc"],
    )
