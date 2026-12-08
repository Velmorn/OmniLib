import { createContext, useContext } from "react";

export const LibraryToastContext = createContext(null);

export function useLibraryToast() {
    return useContext(LibraryToastContext);
}
