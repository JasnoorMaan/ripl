import os
from sqlmodel import SQLModel, Session, create_engine
from sqlalchemy import text

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///ripl.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def migrate_db():
    """Apply any missing column migrations safely (idempotent)."""
    with engine.connect() as conn:
        # insight.data — added when we attached stats provenance to each insight
        try:
            conn.execute(text("ALTER TABLE insight ADD COLUMN data TEXT"))
            conn.commit()
        except Exception:
            pass  # column already exists

def get_session():
    with Session(engine) as session:
        yield session