import ConfirmActionModal from "@/shared/ui/ConfirmActionModal.jsx";

export default function RemoveLibraryItemModal({ title, onConfirm, onClose }) {
    return (
        <ConfirmActionModal title="Remove from your library?" confirmLabel="Remove" pendingLabel="Removing…"
            errorMessage="Could not remove this item. Please try again." onConfirm={onConfirm} onClose={onClose}>
            Removing <strong>{title}</strong> will permanently delete your saved status, favorite, progress, dates,
            rating, and review for this item.
        </ConfirmActionModal>
    );
}
