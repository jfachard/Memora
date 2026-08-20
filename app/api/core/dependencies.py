from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from core.security import decode_token
from db.mongodb import get_db

# HTTPBearer extrait automatiquement le token du header Authorization: Bearer <token>
bearer_scheme = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
) -> dict:
    """
    Dépendance injectable — vérifie le JWT et retourne le payload.
    Equivalent de @UseGuards(JwtAuthGuard) en NestJS.
    
    Usage sur une route :
        @router.get("/me")
        async def get_me(current_user = Depends(get_current_user)):
            ...
    """
    token = credentials.credentials
    payload = decode_token(token)

    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type"
        )

    return payload  # { "sub": user_id, "type": "access", "exp": ... }