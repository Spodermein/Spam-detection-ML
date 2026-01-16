import { useState } from "react";
import SpamForm from "./components/SpamForm";
import Analytics from "./components/Analytics";
import "./styles.css";
import SpamWordsTable from "./components/SpamWordsTable";
import FeedbackList from "./components/FeedBackList";
import { Routes, Route } from "react-router-dom";
import PredictionHistory from "./components/PredictionHistory.jsx";


export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  function refreshAnalytics() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <Routes>
      {/* MAIN PAGE */}
      <Route
        path="/"
        element={
          <div className="container">
            <SpamForm onPredict={refreshAnalytics} />
            <Analytics refreshKey={refreshKey} />
            <SpamWordsTable refreshKey={refreshKey} />
          </div>
        }
      />

      {/* HISTORY PAGE */}
      <Route
        path="/history"
        element={<PredictionHistory refreshKey={refreshKey} />}
      />
    </Routes>
  );
}
