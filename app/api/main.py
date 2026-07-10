from fastapi import FastAPI

app = FastAPI(title="Memora API", version="0.1.0")

@app.get("/")
async def root():
    return {"message": "Memora API is running 🧠"}