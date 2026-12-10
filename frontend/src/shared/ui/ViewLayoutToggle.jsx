import { LayoutGrid, List } from "lucide-react";
import "./ViewLayoutToggle.scss";

function ViewLayoutToggle({ value, onChange, className = "", label = "Content layout" }) {
    return (
        <div className={`view-layout-toggle ${className}`.trim()} role="group" aria-label={label}>
            <button
                className="view-layout-toggle__button"
                type="button"
                aria-label="Grid view"
                aria-pressed={value === "grid"}
                title="Grid view"
                onClick={() => onChange?.("grid")}
            >
                <LayoutGrid className="view-layout-toggle__icon" size={18} aria-hidden="true" />
            </button>
            <button
                className="view-layout-toggle__button"
                type="button"
                aria-label="List view"
                aria-pressed={value === "list"}
                title="List view"
                onClick={() => onChange?.("list")}
            >
                <List className="view-layout-toggle__icon" size={18} aria-hidden="true" />
            </button>
        </div>
    );
}

export default ViewLayoutToggle;
