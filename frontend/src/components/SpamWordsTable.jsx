import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function SpamWordsTable({ refreshKey }) {
  const [words, setWords] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/analytics/spam-words`)
      .then(res => res.json())
      .then(setWords);
  }, [refreshKey]);

  return (
    <div className="card" style={{ marginTop: "20px" }}>
      <h3>Top Spam Indicators</h3>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "8px" }}>Word</th>
            <th style={{ textAlign: "right", padding: "8px" }}>
              Spam Weight
            </th>
          </tr>
        </thead>
        <tbody>
          {words.map((item, idx) => (
            <tr key={idx}>
              <td style={{ padding: "8px" }}>{item.word}</td>
              <td style={{ padding: "8px", textAlign: "right" }}>
                {item.weight}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
