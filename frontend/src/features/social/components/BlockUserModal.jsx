import ConfirmActionModal from "@/shared/ui/ConfirmActionModal.jsx";

export default function BlockUserModal({ username, onConfirm, onClose }) {
    return (
        <ConfirmActionModal title={`Block @${username}?`} confirmLabel="Block" pendingLabel="Blocking…"
            errorMessage="Could not block this user." onConfirm={onConfirm} onClose={onClose}>
            This removes any friendship or pending requests between you.
        </ConfirmActionModal>
    );
}
