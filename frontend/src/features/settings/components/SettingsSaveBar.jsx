import { RotateCcw, Save } from "lucide-react";

export default function SettingsSaveBar({ onReset, onSave, formId, saving = false }) {
    return <aside className="settings-save-bar" aria-label="Pending changes">
        <p role="status">{saving ? "Saving your changes…" : "You have unsaved changes."}</p>
        <div className="settings-save-bar__actions">
            <button className="settings-save-bar__reset" type="button" onClick={onReset} disabled={saving}>
                <RotateCcw size={17} aria-hidden="true" />Reset
            </button>
            <button className="settings-save-bar__save" type={formId ? "submit" : "button"} form={formId}
                onClick={onSave} disabled={saving}>
                <Save size={17} aria-hidden="true" />{saving ? "Saving…" : "Save"}
            </button>
        </div>
    </aside>;
}
