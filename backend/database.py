from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

print("MONGO_URI =", os.getenv("MONGO_URI"))

client = AsyncIOMotorClient(os.getenv("MONGO_URI"))

database = client["medilens_ai"]

patients = database["patients"]
reports = database["reports"]
files = database["files"]
