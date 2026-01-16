Spam Detection System with Explainable Machine Learning

An end-to-end spam detection web application that classifies text messages as Spam or Not Spam, provides model explainability, tracks analytics, and incorporates a human-in-the-loop feedback mechanism for continuous improvement.


Features
Core Functionality

Spam classification using classical Machine Learning
Confidence-based predictions with tunable threshold
Web-based UI for real-time predictions

Model Explainability

Displays word-level contributions for each prediction
Visual bars show how strongly each word influenced the model
Helps users understand why a message was flagged as spam

Analytics Dashboard

Total predictions count
Spam vs Ham distribution
Spam rate and average confidence


Real-time updates from stored predictions

Feedback Loop (Human-in-the-Loop)
Users can mark predictions as correct or incorrect
Feedback is stored for future retraining
Designed for batch retraining to avoid noisy updates

Machine Learning Approach
 
Model

Logistic Regression
Chosen for:

Interpretability
Low latency
Strong performance on short text
Easy deployment


Feature Engineering

TF-IDF (unigrams + bigrams) for text representation
Behavioral features:
Message length
Exclamation count
URL presence
Capital letter ratio
Datasets
SMS Spam Collection
Enron Email Spam Dataset

The datasets are combined to improve generalization across message styles.


Decision Threshold

Default threshold: 0.7
Optimized to reduce false positives
Messages near the threshold may be flagged as borderline spam
This reflects real-world trade-offs between precision and recall.


Explainability Method

For each prediction:
word contribution = TF-IDF(word) × model coefficient
Positive contribution → pushes toward spam
Negative contribution → pushes toward ham
Contributions are normalized for UI visualization

This provides transparent and interpretable predictions.


System Architecture

Frontend (React + Vite)
        ↓
FastAPI Backend
        ↓
ML Inference Layer (scikit-learn)
        ↓
SQLite Analytics Database

Tech Stack

Backend

Python
FastAPI
scikit-learn
SQLAlchemy
SQLite

Frontend

React
Vite
CSS (custom styling)

Feedback & Continuous Learning

User feedback is not applied instantly to retrain the model.

Instead:

Feedback is collected and stored
Validated corrections are reviewed
The model is retrained periodically in batches

This avoids:

Noisy updates
Malicious feedback
Model instability

This design follows real-world ML deployment practices.

⚠️ Known Limitations

Conversational spam may result in false negatives

Language and spam patterns can drift over time

Model performance depends on retraining frequency

Mitigations:

Feedback loop

Periodic retraining

Threshold adjustment

▶️ Running the Project
Backend
cd backend
python -m uvicorn app.main:app --reload


Access API docs:

http://127.0.0.1:8000/docs

Frontend
cd frontend
npm install
npm run dev

💬 Interview Talking Points

You can confidently say:

“I built this as a full ML system, not just a model.”

“I prioritized interpretability and deployment practicality.”

“The feedback loop enables continuous improvement while controlling noise.”

“Threshold tuning reflects business trade-offs.”

📌 Future Improvements

Automated retraining pipeline

Drift detection

Inline text highlighting

User trust weighting for feedback

👤 Author

Built as a portfolio project to demonstrate practical Machine Learning, explainability, and system design.