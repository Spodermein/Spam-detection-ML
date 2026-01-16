from sqlalchemy import Column, Integer, Float, String
from app.database import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String)
    spam_probability = Column(Float)
    is_spam = Column(Integer)
    feedback = Column(String, nullable=True)  # "correct" or "wrong"
