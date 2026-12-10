import { useEffect, useId, useRef, useState } from "react";
import { getApiErrorMessage } from "../api/api.js";
import "./ActionDialog.scss";
import "./ConfirmActionModal.scss";

export default function ConfirmActionModal({ title, children, confirmLabel, pendingLabel, errorMessage, onConfirm, onClose }) {
    const dialogRef = useRef(null);
    const id = useId();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    const submit = async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError("");
        try {
            await onConfirm();
            onClose();
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, errorMessage));
        } finally {
            setPending(false);
        }
    };

    return (
        <dialog className="add-options confirm-action" ref={dialogRef} role="alertdialog"
            aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
            onCancel={(event) => {
                event.preventDefault();
                if (!pending) onClose();
            }}>
            <h2 id={`${id}-title`}>{title}</h2>
            <p id={`${id}-description`}>{children}</p>
            <form onSubmit={submit}>
                {error && <p className="confirm-action__error" role="alert">{error}</p>}
                <footer className="add-options__actions">
                    <button className="add-options__cancel" type="button" disabled={pending} onClick={onClose}>Cancel</button>
                    <button className="confirm-action__confirm" type="submit" disabled={pending}>
                        {pending ? pendingLabel : confirmLabel}
                    </button>
                </footer>
            </form>
        </dialog>
    );
}
