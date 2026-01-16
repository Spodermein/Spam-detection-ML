from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.schemas import SpamRequest, SpamResponse
from ml.predict import predict_spam
from app.database import SessionLocal
from app.models import Prediction
from ml.predict import get_top_spam_words

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/predict", response_model=SpamResponse)
def predict(request: SpamRequest, db: Session = Depends(get_db)):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    result = predict_spam(request.text)

    record = Prediction(
        text=request.text,
        spam_probability=result["spam_probability"],
        is_spam=int(result["is_spam"])
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        **result,
        "prediction_id": record.id
    }



@router.get("/analytics")
def analytics(db: Session = Depends(get_db)):
    total = db.query(Prediction).count()
    spam = db.query(Prediction).filter(Prediction.is_spam == 1).count()
    ham = total - spam

    avg_confidence = db.query(
        Prediction.spam_probability
    ).all()

    avg_confidence = (
        sum(p[0] for p in avg_confidence) / len(avg_confidence)
        if avg_confidence else 0
    )

    return {
        "total_predictions": total,
        "spam_count": spam,
        "ham_count": ham,
        "spam_rate": round(spam / total, 3) if total else 0,
        "average_confidence": round(avg_confidence, 3)
    }


@router.post("/feedback/{prediction_id}")
def feedback(prediction_id: int, feedback: str, db: Session = Depends(get_db)):
    record = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not record:
        return {"error": "Prediction not found"}

    record.feedback = feedback
    db.commit()

    return {"status": "feedback recorded"}

@router.get("/feedback")
def get_feedback(db: Session = Depends(get_db)):
    records = (
        db.query(Prediction)
        .filter(Prediction.feedback.isnot(None))
        .all()
    )

    return [
        {
            "id": r.id,
            "text": r.text,
            "is_spam": bool(r.is_spam),
            "spam_probability": r.spam_probability,
            "feedback": r.feedback
        }
        for r in records
    ]


@router.get("/predictions")
def get_all_predictions(db: Session = Depends(get_db)):
    records = db.query(Prediction).order_by(Prediction.id.desc()).all()

    return [
        {
            "id": r.id,
            "text": r.text,
            "is_spam": bool(r.is_spam),
            "spam_probability": r.spam_probability,
            "feedback": r.feedback  # can be null
        }
        for r in records
    ]



@router.get("/analytics/spam-words")
def spam_words():
    return get_top_spam_words()