# backend/ml/predict.py

import joblib
import re
import numpy as np
from pathlib import Path
from scipy.sparse import hstack


# =====================
# LOAD ARTIFACTS
# =====================

BASE_DIR = Path(__file__).resolve().parent / "models"

model = joblib.load(BASE_DIR / "spam_model.pkl")
vectorizer = joblib.load(BASE_DIR / "vectorizer.pkl")
threshold = joblib.load(BASE_DIR / "threshold.pkl")


# =====================
# TEXT PREPROCESSING
# (must match training)
# =====================

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", " URL ", text)
    text = re.sub(r"\d+", " NUM ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_behavioral_features(text: str):
    return np.array([[
        len(text),
        text.count("!"),
        int("http" in text.lower() or "www" in text.lower()),
        sum(1 for c in text if c.isupper()) / max(len(text), 1)
    ]])


# =====================
# PREDICTION FUNCTION
# =====================

def predict_spam(text: str):
    cleaned = clean_text(text)

    X_text = vectorizer.transform([cleaned])
    X_behavior = extract_behavioral_features(text)

    X = hstack([X_text, X_behavior])

    spam_prob = model.predict_proba(X)[0, 1]
    is_spam = spam_prob >= threshold

    explanation = explain_prediction(text)

    return {
        "spam_probability": round(float(spam_prob), 4),
        "is_spam": bool(is_spam),
        "threshold": threshold,
        "explanation": explanation
    }

def get_top_spam_words(top_n=15):
    import joblib
    import numpy as np
    from pathlib import Path

    MODEL_DIR = Path(__file__).resolve().parent / "models"

    model = joblib.load(MODEL_DIR / "spam_model.pkl")
    vectorizer = joblib.load(MODEL_DIR / "vectorizer.pkl")

    feature_names = vectorizer.get_feature_names_out()
    coefs = model.coef_[0]

    spam_features = sorted(
        zip(feature_names, coefs),
        key=lambda x: x[1],
        reverse=True
    )

    top_spam = [
        {"word": word, "weight": round(weight, 3)}
        for word, weight in spam_features[:top_n]
    ]

    return top_spam


def explain_prediction(text, top_n=5):
    import numpy as np
    import joblib
    from pathlib import Path

    MODEL_DIR = Path(__file__).resolve().parent / "models"

    model = joblib.load(MODEL_DIR / "spam_model.pkl")
    vectorizer = joblib.load(MODEL_DIR / "vectorizer.pkl")

    cleaned = clean_text(text)

    # TF-IDF features only
    X_text = vectorizer.transform([cleaned]).toarray()[0]

    feature_names = vectorizer.get_feature_names_out()

    # Model coefficients: split text vs behavioral
    coefs = model.coef_[0]
    text_coefs = coefs[: len(feature_names)]

    # Contribution = TF-IDF * coefficient
    contributions = X_text * text_coefs

    top_idx = np.argsort(np.abs(contributions))[::-1]

    results = []
    for idx in top_idx:
        if contributions[idx] == 0:
            continue
        results.append({
            "word": feature_names[idx],
            "contribution": round(contributions[idx], 3)
        })
        if len(results) == top_n:
            break

    return results






# =====================
# CLI TEST
# =====================

if __name__ == "__main__":
    print("\n=== SPAM DETECTOR ===")
    print("Type a message and press Enter (Ctrl+C to quit)\n")

    while True:
        try:
            text = input("> ")
            result = predict_spam(text)
            print(result)
        except KeyboardInterrupt:
            print("\nExiting.")
            break
