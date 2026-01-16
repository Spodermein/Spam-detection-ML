import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles.css";


function previewText(text, wordLimit = 20) {
  if (!text) return "";
  const words = text.split(/\s+/);
  if (words.length <= wordLimit) return text;
  return words.slice(0, wordLimit).join(" ") + " …";
}


export default function PredictionHistory({ refreshKey }) {
  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/predictions")
      .then((res) => res.json())
      .then(setItems);
  }, [refreshKey]);

  return (
    <div className="container">
      <h2>Prediction History</h2>

      <Link to="/">
        ← Back to Spam Detector
      </Link>

      <table
        style={{
          width: "100%",
          marginTop: "16px",
          borderCollapse: "collapse"
        }}
      >
        <thead>
        <tr style={{ borderBottom: "2px solid #ddd" }}>
            <th>ID</th>
            <th>Text (preview)</th>
            <th>Prediction</th>
            <th>Confidence</th>
            <th>Feedback</th>
        </tr>
        </thead>


        <tbody>
        {items.map((p) => {
            const isOpen = openId === p.id;

            return (
            <>
                <tr
                key={p.id}
                onClick={() => setOpenId(isOpen ? null : p.id)}
                style={{ cursor: "pointer" }}
                >
                <td>{p.id}</td>
                <td>{previewText(p.text)}</td>
                <td className={p.is_spam ? "spam" : "ham"}>
                    {p.is_spam ? "SPAM" : "NOT SPAM"}
                </td>
                <td>{(p.spam_probability * 100).toFixed(1)}%</td>
                <td>{p.feedback ? p.feedback.toUpperCase() : "Pending"}</td>
                </tr>

                {isOpen && (
                <tr>
                    <td colSpan="5">
                    <strong>Full text:</strong> {p.text}
                    </td>
                </tr>
                )}
            </>
            );
        })}
        </tbody>


      </table>
    </div>
  );
}
