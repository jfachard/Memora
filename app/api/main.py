from fastapi import FastAPI
from db.mongodb import connect_db, close_db
from routers import auth, decks, cards, upload

app = FastAPI(title="Memora API", version="0.1.0")

# Register the router — equivalent of AuthModule in app.module.ts
app.include_router(auth.router)
app.include_router(decks.router)
app.include_router(cards.router)
app.include_router(upload.router)

@app.on_event("startup")
async def startup():
    await connect_db()

@app.on_event("shutdown")
async def shutdown():
    await close_db()

@app.get("/")
async def root():
    return {"message": "Memora API is running 🧠"}