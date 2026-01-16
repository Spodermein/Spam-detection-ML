# backend/ml/train.py

import pandas as pd
from pathlib import Path
import re
import numpy as np
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, precision_recall_fscore_support
from scipy.sparse import hstack


# =====================
# DATA LOADERS
# =====================

def load_sms_spam(path: Path):
    df = pd.read_csv(path, encoding="latin-1")
    df = df[['v1', 'v2']]
    df = df.rename(columns={'v1': 'label', 'v2': 'text'})
    df['label'] = df['label'].map({'ham': 0, 'spam': 1})
    df['source'] = 'sms'
    return df


def load_email_spam(path: Path):
    df = pd.read_csv(path)
    df = df[['text', 'label_num']]
    df = df.rename(columns={'label_num': 'label'})
    df['source'] = 'email'
    return df


# =====================
# TEXT PROCESSING
# =====================

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", " URL ", text)
    text = re.sub(r"\d+", " NUM ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_behavioral_features(texts):
    features = []
    for text in texts:
        features.append([
            len(text),
            text.count("!"),
            int("http" in text.lower() or "www" in text.lower()),
            sum(1 for c in text if c.isupper()) / max(len(text), 1)
        ])
    return np.array(features)


def load_and_clean_data():
    base = Path(__file__).resolve().parents[2] / "data"

    sms_df = load_sms_spam(base / "spam.csv")
    email_df = load_email_spam(base / "spam_ham_dataset.csv")

    df = pd.concat([sms_df, email_df], ignore_index=True)
    df = df.dropna(subset=['text', 'label'])
    df['clean_text'] = df['text'].apply(clean_text)

    return df


# =====================
# MAIN TRAINING PIPELINE
# =====================

if __name__ == "__main__":

    df = load_and_clean_data()

    print("\n=== DATASET SOURCES ===")
    print(df['source'].value_counts())

    # === FEATURE ENGINEERING ===
    tfidf = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=5,
        max_df=0.9,
        stop_words="english"
    )

    X_text = tfidf.fit_transform(df['clean_text'])
    X_behavior = extract_behavioral_features(df['text'])
    X = hstack([X_text, X_behavior])
    y = df['label']

    # === SPLIT ===
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    # === MODEL COMPARISON ===
    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced"),
        "Naive Bayes": MultinomialNB(),
        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            max_depth=20,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )
    }

    for name, model in models.items():
        print(f"\n=== {name.upper()} ===")

        if name == "Random Forest":
            model.fit(X_train.toarray(), y_train)
            preds = model.predict(X_test.toarray())
        else:
            model.fit(X_train, y_train)
            preds = model.predict(X_test)

        print(classification_report(y_test, preds, target_names=["ham", "spam"]))

    # === THRESHOLD TUNING (LOGISTIC REGRESSION) ===
    lr = LogisticRegression(max_iter=1000, class_weight="balanced")
    lr.fit(X_train, y_train)
    probs = lr.predict_proba(X_test)[:, 1]

    print("\n=== THRESHOLD TUNING ===")
    for t in [0.3, 0.5, 0.7, 0.85]:
        preds = (probs >= t).astype(int)
        p, r, f1, _ = precision_recall_fscore_support(
            y_test, preds, average="binary", pos_label=1
        )
        print(f"Threshold={t:.2f} | Precision={p:.3f} | Recall={r:.3f} | F1={f1:.3f}")

    # === FINAL MODEL SAVE ===
    FINAL_THRESHOLD = 0.70
    model_dir = Path(__file__).resolve().parent / "models"
    model_dir.mkdir(exist_ok=True)

    joblib.dump(lr, model_dir / "spam_model.pkl")
    joblib.dump(tfidf, model_dir / "vectorizer.pkl")
    joblib.dump(FINAL_THRESHOLD, model_dir / "threshold.pkl")

    print("\n=== MODEL SAVED ===")
