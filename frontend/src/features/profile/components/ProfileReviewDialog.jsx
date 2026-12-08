import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import MovieReviewCard from "@/features/reviews/components/MovieReviewCard.jsx";

function ProfileReviewDialog({ author, item, viewerStatus, onClose }) {
    const dialogRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog ref={dialogRef} className="user-profile__review-dialog" aria-labelledby={titleId}
            onCancel={(event) => { event.preventDefault(); onClose(); }}>
            <header>
                <h2 id={titleId}>{item.title}</h2>
                <button type="button" aria-label="Close review" onClick={onClose}><X size={18} aria-hidden="true" /></button>
            </header>
            <MovieReviewCard author={author} entry={item} viewerStatus={viewerStatus} fullText />
        </dialog>
    );
}

export default ProfileReviewDialog;
