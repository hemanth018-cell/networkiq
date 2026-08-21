import os
import logging
from typing import Dict, Any, List, Optional
try:
    import pymongo
    from pymongo import MongoClient
    PYMONGO_AVAILABLE = True
except ImportError:
    PYMONGO_AVAILABLE = False

logger = logging.getLogger("networkiq.mongodb")

DEFAULT_MONGO_URI = os.getenv(
    "MONGODB_URL",
    "mongodb+srv://chintahemanth018_db_user:Hackathon%40123@cluster0.ldqbgyl.mongodb.net/networkiq?appName=Cluster0"
)
DB_NAME = os.getenv("MONGODB_DB_NAME", "networkiq")

class MongoDBManager:
    """Manager for MongoDB Atlas cloud connection, health checks, and document persistence."""
    
    def __init__(self, uri: str = DEFAULT_MONGO_URI, db_name: str = DB_NAME):
        self.uri = uri
        self.db_name = db_name
        self.client: Optional[Any] = None
        self.db: Optional[Any] = None

    def connect(self, custom_uri: Optional[str] = None) -> bool:
        if not PYMONGO_AVAILABLE:
            logger.warning("pymongo is not installed.")
            return False

        target_uri = custom_uri or self.uri
        try:
            # 8 second timeout for cloud connection
            self.client = MongoClient(target_uri, serverSelectionTimeoutMS=8000)
            # Ping to verify server connection
            self.client.admin.command('ping')
            self.db = self.client[self.db_name]
            self.uri = target_uri
            logger.info(f"Successfully connected to MongoDB Atlas Cloud Database")
            return True
        except Exception as e:
            logger.warning(f"MongoDB connection failed: {e}")
            self.client = None
            self.db = None
            return False

    def is_connected(self) -> bool:
        return self.client is not None and self.db is not None

    def test_connection(self, uri: str) -> Dict[str, Any]:
        """Test connection to a specific MongoDB URI."""
        if not PYMONGO_AVAILABLE:
            return {"connected": False, "error": "pymongo package is missing"}
        try:
            test_client = MongoClient(uri, serverSelectionTimeoutMS=8000)
            ping_res = test_client.admin.command('ping')
            db_names = test_client.list_database_names()
            test_client.close()
            return {
                "connected": True,
                "ping": ping_res,
                "database_names": db_names,
                "uri": uri,
                "message": "MongoDB Atlas Cloud Connection Successful! 🟢"
            }
        except Exception as e:
            return {
                "connected": False,
                "uri": uri,
                "error": str(e),
                "message": f"Cloud Connection Failed: {str(e)}"
            }

    def get_stats(self) -> Dict[str, Any]:
        """Get collection document counts and database status."""
        connected = self.connect()
        if not connected or self.db is None:
            return {
                "engine": "MongoDB Atlas Cloud",
                "connected": False,
                "uri": self.uri,
                "database_name": self.db_name,
                "collections": {},
                "total_documents": 0,
                "status": "DISCONNECTED"
            }

        try:
            collections = ["skus", "locations", "inventory", "transfer_matrix", "recommendations", "audit_logs", "scenario_configs"]
            counts = {}
            total_docs = 0
            for col in collections:
                cnt = self.db[col].count_documents({})
                counts[col] = cnt
                total_docs += cnt

            return {
                "engine": "MongoDB Atlas Cloud (Cluster0.ldqbgyl.mongodb.net)",
                "connected": True,
                "uri": self.uri,
                "database_name": self.db_name,
                "collections": counts,
                "total_documents": total_docs,
                "status": "CONNECTED TO ATLAS CLOUD 🟢"
            }
        except Exception as e:
            return {
                "engine": "MongoDB Atlas Cloud",
                "connected": False,
                "uri": self.uri,
                "error": str(e),
                "status": f"ERROR: {str(e)}"
            }

    def sync_from_dicts(self, skus: List[Dict], locations: List[Dict], inventory: List[Dict], transfers: List[Dict], recommendations: List[Dict]) -> Dict[str, Any]:
        """Sync relational data into MongoDB documents."""
        if not self.connect():
            return {"success": False, "message": "Could not connect to MongoDB Atlas Cloud server to perform sync."}

        try:
            # Sync SKUs
            if skus:
                self.db.skus.delete_many({})
                self.db.skus.insert_many([dict(s) for s in skus])

            # Sync Locations
            if locations:
                self.db.locations.delete_many({})
                self.db.locations.insert_many([dict(l) for l in locations])

            # Sync Inventory
            if inventory:
                self.db.inventory.delete_many({})
                self.db.inventory.insert_many([dict(i) for i in inventory])

            # Sync Transfer Matrix
            if transfers:
                self.db.transfer_matrix.delete_many({})
                self.db.transfer_matrix.insert_many([dict(t) for t in transfers])

            # Sync Recommendations
            if recommendations:
                self.db.recommendations.delete_many({})
                self.db.recommendations.insert_many([dict(r) for r in recommendations])

            stats = self.get_stats()
            return {
                "success": True,
                "message": f"Successfully synced {stats['total_documents']} enterprise documents into MongoDB Atlas database '{self.db_name}'!",
                "stats": stats
            }
        except Exception as e:
            return {"success": False, "error": str(e), "message": f"Sync failed: {str(e)}"}

mongo_manager = MongoDBManager()
