import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import MediaStatusBadge from "./MediaStatusBadge.jsx";
import "./FilterPanel.scss";

const DEFAULT_SEARCH_THRESHOLD = 8;

function FilterPanel({
    title,
    options = [],
    selectedValues = [],
    onSelectionChange,
    searchable = true,
    searchThreshold = DEFAULT_SEARCH_THRESHOLD,
    searchPlaceholder = "Search options...",
    maxHeight = 240,
    defaultOpen = true,
    emptyMessage = "No options found.",
    className = "",
    statusType,
    renderOption,
    toolbar,
    children,
}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const [query, setQuery] = useState("");
    const panelId = useId();
    const searchId = useId();

    const shouldShowSearch = searchable && !children && options.length > searchThreshold;
    const normalizedQuery = shouldShowSearch ? query.trim().toLocaleLowerCase() : "";
    const visibleOptions = normalizedQuery
        ? options.filter((option) =>
              option.label.toLocaleLowerCase().includes(normalizedQuery)
          )
        : options;

    const toggleOption = (value) => {
        if (!onSelectionChange) return;

        const isSelected = selectedValues.includes(value);
        onSelectionChange(
            isSelected
                ? selectedValues.filter((selectedValue) => selectedValue !== value)
                : [...selectedValues, value]
        );
    };

    const listMaxHeight =
        typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;

    return (
        <section className={`filter-panel ${className}`.trim()}>
            <h2 className="filter-panel__heading">
                <button
                    className="filter-panel__toggle"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setIsOpen((open) => !open)}
                >
                    <span className="filter-panel__title">{title}</span>
                    <ChevronDown
                        className="filter-panel__chevron"
                        size={18}
                        aria-hidden="true"
                    />
                </button>
            </h2>

            {isOpen && (
                <div className="filter-panel__content" id={panelId}>
                    {toolbar && <div className="filter-panel__tools">{toolbar}</div>}
                    {shouldShowSearch && (
                        <label className="filter-panel__search" htmlFor={searchId}>
                            <span className="filter-panel__sr-only">
                                Search {title.toLocaleLowerCase()}
                            </span>
                            <input
                                id={searchId}
                                type="search"
                                value={query}
                                placeholder={searchPlaceholder}
                                onChange={(event) => setQuery(event.target.value)}
                            />
                        </label>
                    )}

                    {children ?? <ul
                        className="filter-panel__options"
                        aria-label={`${title} options`}
                        style={{ "--filter-panel-max-height": listMaxHeight }}
                    >
                        {visibleOptions.length > 0 ? (
                            visibleOptions.map((option) => {
                                const isSelected = selectedValues.includes(option.value);

                                return (
                                    <li className="filter-panel__option" key={option.value}>
                                        <label className="filter-panel__option-label">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                disabled={option.disabled || !onSelectionChange}
                                                onChange={() => toggleOption(option.value)}
                                            />
                                            {statusType
                                                ? <MediaStatusBadge mediaType={statusType} status={option.value} className="media-status-badge--filter" />
                                                : renderOption ? renderOption(option) : <span>{option.label}</span>}
                                            {option.count != null && (
                                                <span className="filter-panel__count">
                                                    {option.count}
                                                </span>
                                            )}
                                        </label>
                                    </li>
                                );
                            })
                        ) : (
                            <li className="filter-panel__empty">{emptyMessage}</li>
                        )}
                    </ul>}
                </div>
            )}
        </section>
    );
}

export default FilterPanel;
