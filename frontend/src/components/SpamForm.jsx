import { useState } from "react";
import { predictSpam } from "../api";
import"../styles.css";
import { Link } from "react-router-dom";

export default function SpamForm({ onPredict }) {
  console.log("SpamForm mounted");
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!text.trim()) {
      setError("Please enter some text");
      return;
    }

    setLoading(true);
    try {
      const data = await predictSpam(text);
      setResult(data);
      console.log("Prediction result:", data);
      if (onPredict) {
        onPredict();
      }
    } catch {
      setError("Backend not reachable");
    } finally {
      setLoading(false);
    }
  };


  async function sendFeedback(value) {
    try {
      await fetch(
        `http://127.0.0.1:8000/feedback/${result.prediction_id}?feedback=${value}`,
        { method: "POST" }
      );

      alert("Feedback recorded");

      if (onPredict) {
        onPredict(); // refresh analytics
      }
    } catch {
      alert("Failed to send feedback");
    }
  }


  return (
    <div className="card">
      <div className='card-content'>
        <h2>Spam Detector</h2>
        <p style={{ fontSize: "14px", color: "#666" }}>
          Paste a message or email to check if it’s spam.
        </p>


        <form onSubmit={handleSubmit}>
          <textarea
            rows="6"
            placeholder="Paste a message here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button disabled={loading}>
            {loading ? "Detecting..." : "Detect Spam"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="result">
            <p>
              Result:{" "}
              <strong className={result.is_spam ? "spam" : "ham"}>
                {result.is_spam ? "SPAM" : "NOT SPAM"}
              </strong>
            </p>

            <p>Spam probability: {(result.spam_probability * 100).toFixed(2)}%</p>
          </div>
        )}


        {result?.explanation?.length > 0 && (
          <div className="result explanation-card">
            <h4>Why this prediction?</h4>

            <div className="explanation-list">
              {result.explanation.map((item, idx) => {
                const strength = Math.min(
                  Math.abs(item.contribution) / 1.2 * 100,
                  100
                )

                return (
                  <div className="explanation-item" key={idx}>
                    <div className="explanation-header">
                      <span className="word">{item.word}</span>
                      <span
                        className={
                          item.contribution > 0 ? "contrib spam" : "contrib ham"
                        }
                      >
                        {item.contribution > 0 ? "+" : ""}
                        {item.contribution}
                      </span>
                    </div>

                    <div className="bar-bg">
                      <div
                        className={
                          item.contribution > 0 ? "bar spam" : "bar ham"
                        }
                        style={{ width: `${Math.max(strength, 15)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="explanation-note">
              Bars show how strongly each word influenced the model.
            </p>
          </div>
        )}

        {true && (
          <div className="feedback-box">
            <p style={{ marginBottom: "6px" }}>
              Was this prediction correct?
            </p>

            <button
              className="feedback-btn correct"
              onClick={() => sendFeedback("correct")}
            >
              👍 Yes
            </button>

            <button
              className="feedback-btn wrong"
              onClick={() => sendFeedback("wrong")}
            >
              👎 No
            </button>
          </div>
        )}


        <div style={{ marginTop: "16px" }}>
          <Link to="/history">
            <button style={{ padding: "6px 12px" }}>
              📊 View Prediction History
            </button>
          </Link>
        </div>
        </div>
      </div>
  );
}
