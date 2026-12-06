import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowRight, Eye, Globe, List, Lock, Users } from "lucide-react";
import { Link } from "react-router";
import BlockedUsersSettings from "@/features/social/components/BlockedUsersSettings.jsx";
import SettingsChoices from "../components/SettingsChoices.jsx";
import SettingsSaveBar from "../components/SettingsSaveBar.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { getPrivacySettings, updatePrivacySettings } from "@/features/social/api/socialApi.js";

const LIBRARIES = [
    { key: "movies", label: "Movies" },
    { key: "series", label: "TV series" },
    { key: "games", label: "Games" },
];

const VISIBILITY_OPTIONS = [
    { value: "PRIVATE", label: "Only me", Icon: Lock },
    { value: "FRIENDS", label: "Friends", Icon: Users },
    { value: "PUBLIC", label: "Everyone", Icon: Globe },
];

function SocialSettings() {
    const [savedPrivacy, setSavedPrivacy] = useState(null);
    const [draft, setDraft] = useState({});
    const dirty = savedPrivacy && LIBRARIES.some(({ key }) => draft[key] != null && draft[key] !== savedPrivacy[key]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getPrivacySettings({ signal: controller.signal })
            .then((settings) => {
                if (!controller.signal.aborted) {
                    setSavedPrivacy({
                        movies: settings.movies ?? "PRIVATE",
                        games: settings.games ?? "PRIVATE",
                        series: settings.series ?? "PRIVATE",
                    });
                }
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load your privacy settings."));
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });
        return () => controller.abort();
    }, []);

    const saveSettings = async (event) => {
        event.preventDefault();
        if (!dirty || isSaving) return;
        setIsSaving(true);
        setError("");
        setMessage("");
        try {
            const saved = await updatePrivacySettings({ ...savedPrivacy, ...draft });
            setSavedPrivacy({ movies: saved.movies, games: saved.games, series: saved.series });
            setDraft({});
            setMessage("Your privacy settings have been saved.");
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not save your privacy settings."));
        } finally {
            setIsSaving(false);
        }
    };

    return <div className="settings__social-page">
        <section className="settings__panel" aria-labelledby="settings-social-title">
            <header className="settings__panel-header">
                <h2 id="settings-social-title">Social privacy</h2>
                <p>Choose who can see your libraries when they visit your profile.</p>
            </header>
            <form id="privacy-settings-form" className="settings__privacy-form" onSubmit={saveSettings}>
                {isLoading && <LogoLoader variant="inline">Loading visibility settings…</LogoLoader>}
                {savedPrivacy && LIBRARIES.map(({ key, label }) => (
                    <div className="settings__preference-row" key={key}>
                        <SettingsChoices label={label} options={VISIBILITY_OPTIONS}
                            value={draft[key] ?? savedPrivacy[key]} disabled={isSaving}
                            onChange={(value) => {
                                setDraft((current) => ({ ...current, [key]: value }));
                                setError("");
                                setMessage("");
                            }} />
                    </div>
                ))}
                <p className="settings__privacy-note"><Eye size={15} aria-hidden="true" />Visibility covers library entries, ratings, and reviews on your profile.</p>
                {error && <p className="settings__form-error" role="alert">{error}</p>}
                {message && <p className="settings__form-success" role="status">{message}</p>}
                {dirty && <SettingsSaveBar formId="privacy-settings-form" saving={isSaving}
                    onReset={() => { setDraft({}); setError(""); setMessage(""); }} />}
            </form>
        </section>

        <section className="settings__panel settings__social-lists" aria-labelledby="settings-list-privacy-title">
            <div className="settings__social-list-icon"><List size={19} aria-hidden="true" /></div>
            <div>
                <h2 id="settings-list-privacy-title">Personal lists</h2>
                <p>Each list has its own visibility setting. You can change it when creating or editing a list.</p>
            </div>
            <Link to="/library/lists">Manage lists <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>

        <BlockedUsersSettings />
    </div>;
}

export default SocialSettings;
