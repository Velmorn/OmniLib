import { useCallback, useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import { LibraryToastContext } from "../context/LibraryToastContext.js";
import "./LibraryToast.scss";

const DISPLAY_TIME_MS = 4000;

export default function LibraryToastProvider({ children }) {
    const [toast, setToast] = useState(null);

    const showAdded = useCallback((title) => {
        setToast((current) => ({
            id: (current?.id ?? 0) + 1,
            message: title ? `“${title}” added to your library.` : "Added to your library.",
        }));
    }, []);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => {
            setToast((current) => current === toast ? null : current);
        }, DISPLAY_TIME_MS);
        return () => clearTimeout(timer);
    }, [toast]);

    return (
        <LibraryToastContext.Provider value={showAdded}>
            {children}
            <div className="library-toast-region" role="status" aria-atomic="true">
                {toast && (
                    <div className="library-toast" key={toast.id} style={{ "--library-toast-duration": `${DISPLAY_TIME_MS}ms` }}>
                        <CircleCheck size={20} aria-hidden="true" />
                        <span>{toast.message}</span>
                    </div>
                )}
            </div>
        </LibraryToastContext.Provider>
    );
}
