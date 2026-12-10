import { useEffect, useId, useRef, useState } from "react";
import { ArrowDownWideNarrow, Check, ChevronDown } from "lucide-react";
import "./SortDropdown.scss";

function SortDropdown({ value, onChange, className = "", ratingSource = "TMDB", mediaType = "movies", options }) {
    const [field, direction] = value.split("-");
    const isDescending = direction === "desc";
    const sortOptions = options ?? [
        { value: "title", label: "Title" },
        { value: "year", label: "Release year" },
        { value: "rating", label: `${ratingSource} rating` },
    ];
    return <LibraryDropdown
        value={field}
        onChange={(nextField) => onChange?.(`${nextField}-${direction}`)}
        className={className}
        options={sortOptions}
        menuLabel={`Sort ${mediaType}`}
        label={<>
            <button className="sort-dropdown__direction" type="button" aria-label="Descending sort order"
                aria-pressed={isDescending} title={isDescending ? "Sort ascending" : "Sort descending"}
                onClick={() => onChange?.(`${field}-${isDescending ? "asc" : "desc"}`)}>
                <ArrowDownWideNarrow size={18} aria-hidden="true" />
            </button>
            <span>Sort by</span>
        </>}
    />;
}

const PAGE_SIZE_OPTIONS = [12, 18, 24, 36, 48].map((size) => ({ value: size, label: String(size) }));

export function PageSizeDropdown({ value, onChange }) {
    return <LibraryDropdown value={value} onChange={onChange} options={PAGE_SIZE_OPTIONS}
        menuLabel="Items per page" prefix="View: " />;
}

function LibraryDropdown({ value, onChange, options, menuLabel, label, prefix = "", className = "" }) {
    const selectId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handlePointerDown = (event) => {
            if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const selectedOption = options.find((option) => option.value === value) ?? options[0];

    return (
        <div className={`sort-dropdown${isOpen ? " sort-dropdown--open" : ""} ${className}`.trim()} ref={dropdownRef}>
            {label && <div className="sort-dropdown__label">{label}</div>}
            <button
                id={selectId}
                className="sort-dropdown__trigger"
                type="button"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={`${selectId}-options`}
                onClick={() => setIsOpen((open) => !open)}
            >
                <span>{prefix && <span className="sort-dropdown__prefix">{prefix}</span>}{selectedOption.label}</span>
                <ChevronDown className="sort-dropdown__chevron" size={16} aria-hidden="true" />
            </button>
            {isOpen && (
                <div className="sort-dropdown__options" id={`${selectId}-options`} role="menu" aria-label={menuLabel}>
                    {options.map((option) => (
                        <button
                            key={option.value}
                            className="sort-dropdown__option"
                            type="button"
                            role="menuitemradio"
                            aria-checked={value === option.value}
                            onClick={() => {
                                onChange?.(option.value);
                                setIsOpen(false);
                            }}
                        >
                            <span>{option.label}</span>
                            {value === option.value && <Check size={16} aria-hidden="true" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default SortDropdown;
