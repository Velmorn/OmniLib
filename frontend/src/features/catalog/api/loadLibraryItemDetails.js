export default async function loadLibraryItemDetails({
    id, idField, getLibrary, getCatalogDetails, preview, signal,
}) {
    const library = await getLibrary({ signal });
    if (!Array.isArray(library)) throw new Error("The server returned an invalid library.");
    signal.throwIfAborted();

    const saved = library.find((entry) => String(entry[idField]) === id);
    if (saved) return saved;

    try {
        return await getCatalogDetails(id, { signal });
    } catch (error) {
        signal.throwIfAborted();
        if (!preview || [401, 403].includes(error.response?.status)) throw error;
        return preview;
    }
}
