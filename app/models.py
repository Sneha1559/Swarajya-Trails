
from datetime import datetime, timezone

from sqlalchemy import (
    Column, Integer, String, Text, DateTime,
    ForeignKey, JSON
)
from sqlalchemy.orm import relationship

from app.database import Base


def current_time():
    return datetime.now(timezone.utc)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), unique=True, nullable=False, index=True)
    display_name = Column(String(150), nullable=True)
    preferences = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=current_time)
    updated_at = Column(
        DateTime(timezone=True),
        default=current_time,
        onupdate=current_time
    )


class Fort(Base):
    __tablename__ = "forts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), unique=True, nullable=False)
    region = Column(String(150))
    district = Column(String(150))
    difficulty = Column(String(50))
    description = Column(Text)
    metadata_json = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=current_time)


class SavedItinerary(Base):
    __tablename__ = "saved_itineraries"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(150), nullable=False, index=True)
    user_id = Column(
        String(100),
        ForeignKey("user_profiles.user_id"),
        nullable=True
    )
    destination = Column(String(200))
    duration_days = Column(Integer)
    preferences = Column(JSON, default=dict)
    itinerary_content = Column(Text)
    created_at = Column(DateTime(timezone=True), default=current_time)
    updated_at = Column(
        DateTime(timezone=True),
        default=current_time,
        onupdate=current_time
    )


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    session_id = Column(String(150), primary_key=True)
    user_id = Column(
        String(100),
        ForeignKey("user_profiles.user_id"),
        nullable=True
    )
    session_state = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=current_time)
    updated_at = Column(
        DateTime(timezone=True),
        default=current_time,
        onupdate=current_time
    )
