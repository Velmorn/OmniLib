import { useId } from "react";
import { Search, X } from "lucide-react";
import "./SearchField.scss";

function SearchField({
    value = "",
    onChange,
    placeholder = "Search movies...",
    label = "Search movies",
    className = "",
    disabled = false,
}) {
    const inputId = useId();

    return (
        <div className={`search-field ${className}`.trim()}>
            <label className="search-field__label" htmlFor={inputId}>
                <Search size={18} aria-hidden="true" />
                <span className="search-field__sr-only">{label}</span>
                <input
                    id={inputId}
                    type="search"
                    value={value}
                    placeholder={placeholder}
                    disabled={disabled}
                    onChange={(event) => onChange?.(event.target.value)}
                />
            </label>

            {value && !disabled && (
                <button
                    className="search-field__clear"
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onChange?.("")}
                >
                    <X size={16} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export default SearchField;
