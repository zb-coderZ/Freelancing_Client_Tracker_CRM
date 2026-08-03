from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError

from app.config import settings
from app.database import ensure_indexes
from app.routers import activities, auth, clients, dashboard, followups, integrations, profile

app = FastAPI(
    title="Freelance Client Tracker API",
    description="API for managing freelance leads, clients, follow-ups, and activity history.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    await ensure_indexes()


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation error", "errors": exc.errors()},
    )


@app.exception_handler(PyMongoError)
async def mongo_exception_handler(request: Request, exc: PyMongoError):
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Database error. Please try again later."},
    )


@app.get("/api/health", tags=["Health"])
async def health_check():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(clients.router)
app.include_router(followups.router)
app.include_router(activities.router)
app.include_router(dashboard.router)
app.include_router(profile.router)
app.include_router(integrations.router)
