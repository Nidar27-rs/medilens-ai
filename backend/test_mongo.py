from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
import asyncio

load_dotenv()

async def test():
    client = AsyncIOMotorClient(os.getenv("MONGO_URI"))
    try:
        await client.admin.command("ping")
        print("✅ Connected to MongoDB!")
    except Exception as e:
        print("❌ Connection Failed:")
        print(e)

asyncio.run(test())
