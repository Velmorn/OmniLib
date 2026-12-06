import { Check, Lock } from "lucide-react";
import "./LanguageSettings.scss";

export default function LanguageSettings() {
    return (
        <section className="settings__panel" aria-labelledby="language-settings-title">
            <header className="settings__panel-header">
                <h2 id="language-settings-title">Language</h2>
            </header>
            <fieldset className="language-settings">
                <legend>Interface language</legend>
                <label className="language-settings__option">
                    <input type="radio" name="interface-language" value="en" defaultChecked />
                    <span aria-hidden="true">🇺🇸</span>
                    <span className="language-settings__name">English</span>
                    <span className="language-settings__selected" aria-hidden="true"><Check size={14} /></span>
                </label>
                <label className="language-settings__option">
                    <input type="radio" name="interface-language" value="uk" disabled />
                    <span aria-hidden="true">🇺🇦</span>
                    <span className="language-settings__name" lang="uk">Українська</span>
                    <span className="language-settings__availability"><Lock size={14} aria-hidden="true" />Unavailable</span>
                </label>
            </fieldset>
        </section>
    );
}
