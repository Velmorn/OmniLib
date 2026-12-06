import { useState } from "react";
import SettingsSaveBar from "../components/SettingsSaveBar.jsx";
import { Check, LayoutGrid, List, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/shared/preferences/ThemeContextProvider.jsx";
import useContentLayout, { setContentLayout } from "@/shared/preferences/useContentLayout.js";

const THEMES = [
    { value: "system", label: "System", description: "Follow your device appearance.", Icon: Monitor },
    { value: "light", label: "Light", description: "A bright appearance for daytime.", Icon: Sun },
    { value: "dark", label: "Dark", description: "A comfortable dark appearance.", Icon: Moon },
];

const CONTENT_PAGES = [
    { key: "movies", label: "Movies page" },
    { key: "tv-series", label: "TV series page" },
    { key: "games", label: "Games page" },
];

const LAYOUTS = [
    { value: "list", label: "List", Icon: List },
    { value: "grid", label: "Grid", Icon: LayoutGrid },
];

function ContentLayoutSetting({ page, label, layout, setLayout }) {
    return <section className="settings__layout-setting" aria-labelledby={`layout-${page}-title`}>
        <h3 id={`layout-${page}-title`}>{label}</h3>
        <div className="settings__layout-options" role="radiogroup" aria-label={`${label} content layout`}>
            {LAYOUTS.map(({ value, label: layoutLabel, Icon }) => {
                const selected = layout === value;
                return <button
                    key={value}
                    className={`settings__layout-option${selected ? " settings__layout-option--selected" : ""}`}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setLayout(value)}
                >
                    <span className={`settings__layout-preview settings__layout-preview--${value}`} aria-hidden="true">
                        {value === "list"
                            ? <span className="settings__layout-preview-rows"><i /><i /><i /><i /></span>
                            : <span className="settings__layout-preview-grid"><i /><i /><i /><i /></span>}
                    </span>
                    <span className="settings__layout-caption">
                        <span className="settings__layout-label"><Icon size={15} aria-hidden="true" />{layoutLabel}</span>
                        {selected && <Check size={16} className="settings__theme-check" aria-label="Selected" />}
                    </span>
                </button>;
            })}
        </div>
    </section>;
}

function AppearanceSettings() {
    const { theme, setTheme } = useTheme();
    const [movies] = useContentLayout("movies");
    const [series] = useContentLayout("tv-series");
    const [games] = useContentLayout("games");
    const [draft, setDraft] = useState({});
    const layouts = { movies, "tv-series": series, games };
    const pendingTheme = draft.theme ?? theme;
    const dirty = pendingTheme !== theme
        || CONTENT_PAGES.some(({ key }) => draft[key] != null && draft[key] !== layouts[key]);

    const save = () => {
        if (pendingTheme !== theme) setTheme(pendingTheme);
        for (const { key } of CONTENT_PAGES) {
            if (draft[key] != null && draft[key] !== layouts[key]) setContentLayout(key, draft[key]);
        }
        setDraft({});
    };

    return <div className="settings__appearance">
        <section className="settings__panel" aria-labelledby="settings-appearance-title">
            <header className="settings__panel-header">
                <h2 id="settings-appearance-title">Color theme</h2>
                <p>Choose how OmniLib looks. System follows your device preference.</p>
            </header>
            <div className="settings__themes" role="radiogroup" aria-label="Color theme">
                {THEMES.map(({ value, label, description, Icon }) => {
                    const selected = pendingTheme === value;
                    return <button
                        key={value}
                        className={`settings__theme-card${selected ? " settings__theme-card--selected" : ""}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setDraft((current) => ({ ...current, theme: value }))}
                    >
                        <span className={`settings__theme-preview settings__theme-preview--${value}`} aria-hidden="true">
                            <span className="settings__preview-sidebar" />
                            <span className="settings__preview-content">
                                <span className="settings__preview-heading" />
                                <span className="settings__preview-line" />
                                <span className="settings__preview-card" />
                            </span>
                        </span>
                        <span className="settings__theme-caption">
                            <span className="settings__theme-label"><Icon size={16} aria-hidden="true" />{label}</span>
                            {selected && <Check className="settings__theme-check" size={17} aria-label="Selected" />}
                        </span>
                        <span className="settings__theme-description">{description}</span>
                    </button>;
                })}
            </div>
        </section>

        <section className="settings__panel" aria-labelledby="settings-content-layout-title">
            <header className="settings__panel-header">
                <h2 id="settings-content-layout-title">Content layout</h2>
                <p>Choose how content is displayed on each library page.</p>
            </header>
            <div className="settings__layout-settings">
                {CONTENT_PAGES.map(({ key, label }) => (
                    <ContentLayoutSetting key={key} page={key} label={label}
                        layout={draft[key] ?? layouts[key]}
                        setLayout={(layout) => setDraft((current) => ({ ...current, [key]: layout }))} />
                ))}
            </div>
        </section>
        {dirty && <SettingsSaveBar onReset={() => setDraft({})} onSave={save} />}
    </div>;
}

export default AppearanceSettings;
