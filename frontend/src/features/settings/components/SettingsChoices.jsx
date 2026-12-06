import { useId } from "react";

function SettingsChoices({ label, options, value, onChange, disabled = false }) {
    const id = useId();

    return (
        <fieldset className="settings__choice-setting" disabled={disabled}>
            <legend>{label}</legend>
            <div className="settings__choices">
                {options.map(({ value: option, label: text, Icon }) => (
                    <label className="settings__choice" key={option}>
                        <input type="radio" name={id} value={option} checked={value === option}
                            onChange={() => onChange(option)} />
                        <span>{Icon && <Icon size={15} aria-hidden="true" />}{text}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

export default SettingsChoices;
