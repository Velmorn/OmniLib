import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CircleAlert } from "lucide-react";
import "./FormValidationNotice.scss";

export default function FormValidationNotice() {
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        let firstInvalidField = null;
        let mounted = true;

        const handleInvalid = (event) => {
            const field = event.target;
            if (!field.form) return;
            event.preventDefault();
            if (firstInvalidField) return;

            firstInvalidField = field;
            queueMicrotask(() => {
                firstInvalidField = null;
                if (!mounted || !field.isConnected) return;
                field.focus();
                setNotice({ field, message: field.validationMessage });
            });
        };

        const clearOnEdit = (event) => {
            setNotice((current) => current?.field === event.target ? null : current);
        };
        const clearOnSubmit = (event) => {
            setNotice((current) => current?.field.form === event.target ? null : current);
        };

        document.addEventListener("invalid", handleInvalid, true);
        document.addEventListener("input", clearOnEdit, true);
        document.addEventListener("change", clearOnEdit, true);
        document.addEventListener("submit", clearOnSubmit, true);
        return () => {
            mounted = false;
            document.removeEventListener("invalid", handleInvalid, true);
            document.removeEventListener("input", clearOnEdit, true);
            document.removeEventListener("change", clearOnEdit, true);
            document.removeEventListener("submit", clearOnSubmit, true);
        };
    }, []);

    if (!notice?.field.form) return null;

    return createPortal(
        <p className="form-validation-notice" role="alert">
            <CircleAlert size={20} aria-hidden="true" />
            <span>{notice.message}</span>
        </p>,
        notice.field.form,
    );
}
