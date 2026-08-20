from fastapi import FastAPI
from db.mongodb import connect_db, close_db
from routers import auth

app = FastAPI(title="Memora API", version="0.1.0")

# Enregistre le router — equivalent de AuthModule dans app.module.ts
app.include_router(auth.router)

@app.on_event("startup")
async def startup():
    await connect_db()

@app.on_event("shutdown")
async def shutdown():
    await close_db()

@app.get("/")
async def root():
    return {"message": "Memora API is running 🧠"}