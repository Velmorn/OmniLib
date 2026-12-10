import { useEffect, useId, useRef, useState } from "react";
import "./ExpandableDescription.scss";

function ExpandableDescription({ text, className, previewLimit = 350, previewLines, expandInDialog = false }) {
    const [expanded, setExpanded] = useState(false);
    const [overflows, setOverflows] = useState(false);
    const dialogRef = useRef(null);
    const textRef = useRef(null);
    const descriptionId = useId();
    const usesLinePreview = previewLines != null;
    const characters = usesLinePreview ? [] : Array.from(text);
    const canExpand = usesLinePreview ? expanded || overflows : characters.length > previewLimit;
    const showLinePreview = usesLinePreview && !expanded;
    const displayText = !usesLinePreview && canExpand && !expanded
        ? `${characters.slice(0, previewLimit - 1).join("").trimEnd()}…`
        : text;

    useEffect(() => {
        if (!showLinePreview) return undefined;

        const paragraph = textRef.current;
        const measure = () => setOverflows(paragraph.scrollHeight > paragraph.clientHeight);
        const observer = new ResizeObserver(measure);
        observer.observe(paragraph);
        return () => observer.disconnect();
    }, [showLinePreview, previewLines, text]);

    return (
        <div className={className}>
            <p className={showLinePreview
                ? "expandable-description__text expandable-description__text--clamped"
                : "expandable-description__text"} id={descriptionId} ref={textRef}
                style={showLinePreview ? { "--description-preview-lines": previewLines } : undefined}>
                {displayText}
            </p>
            {canExpand && (
                <button
                    className="expandable-description__toggle"
                    type="button"
                    aria-expanded={expandInDialog ? undefined : expanded}
                    aria-controls={expandInDialog ? `${descriptionId}-dialog` : descriptionId}
                    aria-haspopup={expandInDialog ? "dialog" : undefined}
                    onClick={() => {
                        if (expandInDialog) dialogRef.current.showModal();
                        else setExpanded((current) => !current);
                    }}
                >
                    {expanded ? "Show less" : "Show more"}
                </button>
            )}
            {canExpand && expandInDialog && (
                <dialog ref={dialogRef} id={`${descriptionId}-dialog`} className="expandable-description__dialog"
                    aria-labelledby={`${descriptionId}-heading`}>
                    <header>
                        <h2 id={`${descriptionId}-heading`}>Overview</h2>
                        <form method="dialog">
                            <button type="submit" className="expandable-description__toggle">Close</button>
                        </form>
                    </header>
                    <p className="expandable-description__text">{text}</p>
                </dialog>
            )}
        </div>
    );
}

export default ExpandableDescription;
