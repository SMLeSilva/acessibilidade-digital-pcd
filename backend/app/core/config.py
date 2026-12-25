import os

DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "https://acessibilidade-digital-pcd.vercel.app"
]

def get_cors_origins() -> list:
    """Lê CORS_ORIGINS (origens separadas por vírgula) ou usa as origens padrão."""
    raw_origins = os.getenv("CORS_ORIGINS", "").split(",")
    origins = [origin.strip().rstrip("/") for origin in raw_origins if origin.strip()]
    return origins or DEFAULT_CORS_ORIGINS
