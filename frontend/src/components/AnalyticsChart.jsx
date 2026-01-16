    import { Pie } from "react-chartjs-2";
    import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    } from "chart.js";

    ChartJS.register(ArcElement, Tooltip, Legend);

    export default function AnalyticsChart({ spam, ham }) {
    const data = {
        labels: ["Spam", "Ham"],
        datasets: [
        {
            label: "Predictions",
            data: [spam, ham],
            backgroundColor: ["#ff4d4f", "#52c41a"],
            borderWidth: 1,
        },
        ],
    };

    return (
        <div
            style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "16px",
            }}
        >
            <div style={{ width: "240px", height: "240px" }}>
            <Pie data={data} />
            </div>
        </div>
    );

    }
