import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import "./RangeFilter.scss";

const RANGE_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

function RangeValueInput({ label, value, step, onCommit }) {
    const [draft, setDraft] = useState(null);

    return (
        <input className="range-filter__value-input" type="text"
            inputMode={step < 1 ? "decimal" : "numeric"} aria-label={label}
            value={draft ?? value}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
                const text = draft?.trim().replace(",", ".");
                if (text && /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) && Number.isFinite(Number(text))) {
                    onCommit(Number(text));
                }
                setDraft(null);
            }}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    event.currentTarget.blur();
                }
            }}
        />
    );
}

function RangeFilter({ title, min, max, step = 1, value, onChange, formatValue = (number) => number, embedded = false }) {
    const id = useId();
    const sliderRef = useRef(null);
    const keyboardInput = useRef(null);
    const [draft, setDraft] = useState(null);
    const rangeMin = Number(min);
    const rangeMax = Number(max);
    const appliedLower = Math.min(rangeMax, Math.max(rangeMin, Number(value?.[0] ?? rangeMin)));
    const appliedUpper = Math.max(appliedLower, Math.min(rangeMax, Number(value?.[1] ?? rangeMax)));
    const appliedKey = `${rangeMin}:${rangeMax}:${step}:${appliedLower}:${appliedUpper}`;
    const [lower, upper] = draft?.appliedKey === appliedKey ? draft.range : [appliedLower, appliedUpper];
    const span = rangeMax - rangeMin;
    const startPercent = span === 0 ? 0 : ((lower - rangeMin) / span) * 100;
    const endPercent = span === 0 ? 100 : ((upper - rangeMin) / span) * 100;
    const cssVars = {
        "--range-start": `${startPercent}%`,
        "--range-end": `${endPercent}%`,
    };

    const snapToStep = (nextValue) => {
        const bounded = Math.max(rangeMin, Math.min(rangeMax, nextValue));
        return Number((rangeMin + Math.round((bounded - rangeMin) / step) * step).toPrecision(12));
    };
    const getRange = (bound, nextValue) => {
        const snapped = snapToStep(nextValue);
        return bound === "lower"
            ? [Math.min(snapped, appliedUpper), appliedUpper]
            : [appliedLower, Math.min(rangeMax, Math.max(snapped, appliedLower))];
    };

    const commitRange = (bound, nextValue) => {
        const range = getRange(bound, nextValue);
        setDraft(null);
        if (range[0] !== appliedLower || range[1] !== appliedUpper) onChange(range);
    };

    const commitNativeChange = useEffectEvent((event) => {
        const input = event.target;
        if (input === keyboardInput.current) return;
        commitRange(input.id === `${id}-min` ? "lower" : "upper", input.valueAsNumber);
    });

    useEffect(() => {
        const slider = sliderRef.current;
        // React's range onChange fires as the thumb moves. The native change
        // event commits the adjustment once the pointer drag is finished.
        const onNativeChange = (event) => commitNativeChange(event);
        slider.addEventListener("change", onNativeChange);
        return () => slider.removeEventListener("change", onNativeChange);
    }, []);

    const sliderHandlers = (bound) => {
        const finishKeyboardChange = (input) => {
            if (input !== keyboardInput.current) return;
            keyboardInput.current = null;
            commitRange(bound, input.valueAsNumber);
        };

        return {
            onInput: (event) => setDraft({ appliedKey, range: getRange(bound, event.currentTarget.valueAsNumber) }),
            onKeyDown: (event) => {
                if (RANGE_KEYS.has(event.key)) keyboardInput.current = event.currentTarget;
            },
            onKeyUp: (event) => {
                if (RANGE_KEYS.has(event.key)) finishKeyboardChange(event.currentTarget);
            },
            onBlur: (event) => finishKeyboardChange(event.currentTarget),
            onPointerCancel: () => setDraft(null),
        };
    };

    return (
        <section className={`range-filter${embedded ? " range-filter--embedded" : ""}`}
            aria-label={embedded ? title : undefined} aria-labelledby={embedded ? undefined : `${id}-title`}>
            {!embedded && <h2 className="range-filter__title" id={`${id}-title`}>{title}</h2>}
            <div className="range-filter__values">
                <RangeValueInput label={`Enter minimum ${title.toLowerCase()}`} value={formatValue(lower)}
                    step={step} onCommit={(nextValue) => commitRange("lower", nextValue)} />
                <span aria-hidden="true">–</span>
                <RangeValueInput label={`Enter maximum ${title.toLowerCase()}`} value={formatValue(upper)}
                    step={step} onCommit={(nextValue) => commitRange("upper", nextValue)} />
            </div>
            <div ref={sliderRef} className="range-filter__slider" style={cssVars}>
                <div className="range-filter__track" aria-hidden="true" />
                <div className="range-filter__selected-track" aria-hidden="true" />
                <input
                    className="range-filter__input range-filter__input--lower"
                    id={`${id}-min`}
                    type="range"
                    min={rangeMin}
                    max={rangeMax}
                    step={step}
                    value={lower}
                    aria-label={`Minimum ${title.toLowerCase()}`}
                    aria-valuetext={formatValue(lower)}
                    {...sliderHandlers("lower")}
                />
                <input
                    className="range-filter__input range-filter__input--upper"
                    id={`${id}-max`}
                    type="range"
                    min={rangeMin}
                    max={rangeMax}
                    step={step}
                    value={upper}
                    aria-label={`Maximum ${title.toLowerCase()}`}
                    aria-valuetext={formatValue(upper)}
                    {...sliderHandlers("upper")}
                />
            </div>
            <div className="range-filter__limits" aria-hidden="true">
                <span>{formatValue(rangeMin)}</span>
                <span>{formatValue(rangeMax)}</span>
            </div>
        </section>
    );
}

export default RangeFilter;
