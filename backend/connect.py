import os
import mariadb
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

def get_connection():
        return mariadb.connect(
            host=os.environ.get("DB_HOST", "127.0.0.1"),
            port=int(os.environ.get("DB_PORT", 3306)),
            database=os.environ.get("DB_NAME", "flight_game"),
            user=os.environ.get("MARIA_DB_USERNAME"),
            password=os.environ.get("MARIA_DB_PASSWORD"), 
            autocommit=True   
        )