import { useState } from "react";
import "./ReviewSpoilerGate.scss";

function ReviewSpoilerGate({ containsSpoilers, viewerStatus, children }) {
    const [revealed, setRevealed] = useState(false);

    if (!containsSpoilers || viewerStatus === "COMPLETED" || revealed) return children;

    return (
        <div className="review-spoiler">
            <span>This review contains spoilers.</span>
            <button type="button" onClick={() => setRevealed(true)}>Show review</button>
        </div>
    );
}

export default ReviewSpoilerGate;
