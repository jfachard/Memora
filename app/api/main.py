from fastapi import FastAPI
from db.mongodb import connect_db, close_db
from routers import auth, decks, cards, upload, review, stats

app = FastAPI(title="Memora API", version="0.1.0", redirect_slashes=False)

# Register the router — equivalent of AuthModule in app.module.ts
app.include_router(auth.router)
app.include_router(decks.router)
app.include_router(cards.router)
app.include_router(upload.router)
app.include_router(review.router)
app.include_router(stats.router)

@app.on_event("startup")
async def startup():
    await connect_db()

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
