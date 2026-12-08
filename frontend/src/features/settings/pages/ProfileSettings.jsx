import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ImagePlus, Trash2, UserRound } from "lucide-react";
import { Link } from "react-router";
import SettingsSaveBar from "../components/SettingsSaveBar.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";

function ProfileSettings() {
    const { user, updateProfile, uploadAvatar, deleteAvatar } = useAuthentication();
    const [draft, setDraft] = useState({});
    const [avatarChange, setAvatarChange] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [avatarError, setAvatarError] = useState("");
    const avatarInputRef = useRef(null);
    const username = draft.username ?? user?.username ?? "";
    const bio = draft.bio ?? user?.bio ?? "";
    const profileDirty = username !== (user?.username ?? "") || bio !== (user?.bio ?? "");
    const dirty = profileDirty || avatarChange !== null;
    const preview = avatarChange?.preview;
    const avatarUrl = avatarChange?.remove ? null : preview ?? user?.avatarUrl;

    useEffect(() => {
        if (preview) return () => URL.revokeObjectURL(preview);
    }, [preview]);

    const updateDraft = (field, value) => {
        setDraft((current) => ({ ...current, [field]: value }));
        setError("");
        setMessage("");
    };

    const reset = () => {
        setDraft({});
        setAvatarChange(null);
        setError("");
        setAvatarError("");
        setMessage("");
    };

    const submit = async (event) => {
        event.preventDefault();
        if (!dirty || busy) return;
        setBusy(true);
        setError("");
        setAvatarError("");
        setMessage("");

        try {
            if (profileDirty) {
                await updateProfile({ username: username.trim(), bio: bio.trim() || null });
                setDraft({});
            }
            if (avatarChange) {
                try {
                    if (avatarChange.remove) await deleteAvatar();
                    else await uploadAvatar(avatarChange.file);
                    setAvatarChange(null);
                } catch (requestError) {
                    if (profileDirty) setMessage("Username and bio saved.");
                    setAvatarError(getApiErrorMessage(requestError, "Could not save the profile picture."));
                    return;
                }
            }
            setMessage("Profile updated.");
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not update your profile."));
        } finally {
            setBusy(false);
        }
    };

    const handleAvatarSelect = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setAvatarError("");
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setAvatarError("Choose a JPEG, PNG, or WebP image.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setAvatarError("The image must be 5 MB or smaller.");
            return;
        }

        setMessage("");
        setAvatarChange({ file, preview: URL.createObjectURL(file) });
    };

    const handleAvatarDelete = () => {
        setAvatarError("");
        setMessage("");
        setAvatarChange(user?.avatarUrl ? { remove: true } : null);
    };

    return <section className="settings__panel" aria-labelledby="settings-profile-title">
        <header className="settings__panel-header">
            <div>
                <h2 id="settings-profile-title">Profile</h2>
                <p>Update your picture, username, and bio.</p>
            </div>
            <Link className="settings__secondary-action" to="/profile">View profile <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </header>
        <section className="settings__avatar-section" aria-labelledby="profile-avatar-title">
            <div className="settings__avatar-preview" aria-hidden="true">
                {avatarUrl
                    ? <img src={avatarUrl} alt="" />
                    : <UserRound size={30} />}
            </div>
            <div className="settings__avatar-content">
                <h3 id="profile-avatar-title">Profile picture</h3>
                <p>Use a JPEG, PNG, or WebP image up to 5 MB.</p>
                <div className="settings__avatar-actions">
                    <input ref={avatarInputRef} className="settings__avatar-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarSelect} />
                    <button className="settings__avatar-upload" type="button" disabled={busy} onClick={() => avatarInputRef.current?.click()}>
                        <ImagePlus size={16} aria-hidden="true" />{avatarUrl ? "Change picture" : "Upload picture"}
                    </button>
                    {avatarUrl && <button className="settings__avatar-delete" type="button" disabled={busy} onClick={handleAvatarDelete}>
                        <Trash2 size={15} aria-hidden="true" />Remove
                    </button>}
                </div>
                {avatarError && <p className="settings__form-error" role="alert">{avatarError}</p>}
            </div>
        </section>
        <form id="profile-settings-form" className="settings__profile-form" onSubmit={submit}>
            <label className="settings__field" htmlFor="profile-username">Username
                <span className="settings__username-input"><span>@</span><input id="profile-username" type="text" minLength={3} maxLength={30} pattern="[a-z0-9_]{3,30}" autoComplete="username" required value={username} onChange={(event) => updateDraft("username", event.target.value.toLowerCase())} disabled={busy} /></span>
                <small>3–30 characters: lowercase letters, numbers, and underscores.</small>
            </label>
            <label className="settings__field" htmlFor="profile-bio">Bio
                <textarea id="profile-bio" maxLength={500} rows={5} value={bio} onChange={(event) => updateDraft("bio", event.target.value)} disabled={busy} placeholder="Tell people a little about yourself." />
                <small>{bio.length}/500 characters</small>
            </label>
            {error && <p className="settings__form-error" role="alert">{error}</p>}
            {message && <p className="settings__form-success" role="status">{message}</p>}
            {dirty && <SettingsSaveBar formId="profile-settings-form" saving={busy} onReset={reset} />}
        </form>
    </section>;
}

export default ProfileSettings;
