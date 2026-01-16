import { useEffect, useState } from "react";

export default function FeedbackList({ refreshKey }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    setLoading(true);

    fetch("http://127.0.0.1:8000/predictions")
      .then((res) => res.json())
      .then((data) => {
        setItems(data);
        setLoading(false);
      });
  }, [refreshKey]);

  if (loading) return <p>Loading predictions...</p>;
  if (items.length === 0) return <p>No messages submitted yet.</p>;

  return (
    <div className="card">
      <h3>Prediction History</h3>

      {items.map((p) => {
        const isOpen = openId === p.id;

        return (
          <div
            key={p.id}
            style={{
              borderBottom: "1px solid #eee",
              padding: "10px 0",
              cursor: "pointer"
            }}
            onClick={() => setOpenId(isOpen ? null : p.id)}
          >
            {/* HEADER (always visible) */}
            <p>
              <strong>
                #{p.id} —{" "}
                <span className={p.is_spam ? "spam" : "ham"}>
                  {p.is_spam ? "SPAM" : "NOT SPAM"}
                </span>
              </strong>
              {" · "}
              {(p.spam_probability * 100).toFixed(1)}%
            </p>

            {/* DETAILS (click to expand) */}
            {isOpen && (
              <div style={{ marginTop: "8px", fontSize: "14px" }}>
                <p>
                  <strong>Text:</strong> {p.text}
                </p>

                <p>
                  <strong>Feedback:</strong>{" "}
                  {p.feedback ? (
                    <span
                      style={{
                        color: p.feedback === "correct" ? "green" : "red",
                        fontWeight: "bold"
                      }}
                    >
                      {p.feedback.toUpperCase()}
                    </span>
                  ) : (
                    <span style={{ color: "#999" }}>Pending</span>
                  )}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
