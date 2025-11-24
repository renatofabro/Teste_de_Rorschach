from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base
from pydantic import BaseModel, EmailStr
from typing import Optional, List

# SQLAlchemy Models
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("UserProfile", back_populates="user", uselist=False)
    test_sessions = relationship("TestSession", back_populates="user")

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    age = Column(Integer)
    gender = Column(String)
    education_level = Column(String)
    occupation = Column(String, nullable=True)
    previous_therapy = Column(Boolean, default=False)

    user = relationship("User", back_populates="profile")

class TestSession(Base):
    __tablename__ = "test_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    completed = Column(Boolean, default=False)

    user = relationship("User", back_populates="test_sessions")
    responses = relationship("TestResponse", back_populates="session")
    result = relationship("TestResult", back_populates="session", uselist=False)

class TestResponse(Base):
    __tablename__ = "test_responses"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("test_sessions.id"))
    card_number = Column(Integer)  # 1-10 (Rorschach tem 10 pranchas)
    response_text = Column(Text)
    response_time = Column(Integer)  # em segundos

    session = relationship("TestSession", back_populates="responses")

class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("test_sessions.id"))
    analysis = Column(Text)
    insights = Column(Text)
    recommendations = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("TestSession", back_populates="result")


# Pydantic Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserProfileCreate(BaseModel):
    name: str
    age: int
    gender: str
    education_level: str
    occupation: Optional[str] = None
    previous_therapy: bool = False

class UserProfileResponse(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    education_level: str
    occupation: Optional[str]
    previous_therapy: bool

    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    email: str
    profile: Optional[UserProfileResponse] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class TestResponseCreate(BaseModel):
    card_number: int
    response_text: str
    response_time: int

class TestResponseSchema(BaseModel):
    id: int
    card_number: int
    response_text: str
    response_time: int

    class Config:
        from_attributes = True

class TestSessionCreate(BaseModel):
    pass

class TestSessionResponse(BaseModel):
    id: int
    created_at: datetime
    completed: bool
    responses: List[TestResponseSchema] = []

    class Config:
        from_attributes = True

class TestResultSchema(BaseModel):
    id: int
    analysis: str
    insights: str
    recommendations: str
    created_at: datetime

    class Config:
        from_attributes = True
