# RentFlow AI Service
# Kaam: AI features ke liye alag Python service (FastAPI)

# FastAPI library import karo, is se API banti hai
from fastapi import FastAPI

# App banao, title docs page par nazar aayega
app = FastAPI(title="RentFlow AI Service")


# Health route: ye check karta hai service zinda hai ya nahi
# Browser me /health kholo to ye jawab milega
@app.get("/health")
def health_check():
    # Simple jawab bhejo, taake pata chale service theek chal rahi hai
    return {
        "success": True,
        "service": "rentflow-ai",
        "status": "ok",
    }