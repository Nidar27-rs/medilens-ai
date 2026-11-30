from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from dotenv import load_dotenv
import os
import logging

load_dotenv()

logger = logging.getLogger("medilens.db")

DEFAULT_LOCAL_URI = "mongodb://127.0.0.1:27017"
DB_NAME = os.getenv("MONGO_DB_NAME", "medilens_ai")


def _resolve_mongo_uri() -> tuple[str, str]:
    """Resolve a reachable MongoDB URI without exposing credentials in logs."""
    configured_uri = os.getenv("MONGO_URI") or os.getenv("MONGODB_URI")
    if configured_uri:
        try:
            probe = MongoClient(configured_uri, serverSelectionTimeoutMS=4000)
            probe.admin.command("ping")
            probe.close()
            mode = "atlas" if "mongodb+srv://" in configured_uri or "mongodb.net" in configured_uri else "configured"
            logger.info("Connected to primary MongoDB (%s).", mode)
            return configured_uri, mode
        except Exception as exc:
            logger.warning(
                "Primary MongoDB unreachable (%s). Checking local fallback...",
                type(exc).__name__,
            )

    try:
        local_probe = MongoClient(DEFAULT_LOCAL_URI, serverSelectionTimeoutMS=2500)
        local_probe.admin.command("ping")
        local_probe.close()
        logger.info("Connected to local MongoDB fallback.")
        return DEFAULT_LOCAL_URI, "local_fallback"
    except Exception as exc:
        logger.error("Local MongoDB fallback also unreachable (%s).", type(exc).__name__)
        return configured_uri or DEFAULT_LOCAL_URI, "unavailable"


ACTIVE_URI, DB_CONNECTION_MODE = _resolve_mongo_uri()

client = AsyncIOMotorClient(ACTIVE_URI, serverSelectionTimeoutMS=5000)
database = client[DB_NAME]

patients = database["patients"]
reports = database["reports"]
files = database["files"]
