import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "omnilib.contentLayouts";
const getChangeEvent = (page) => `omnilib:content-layout-change:${page}`;
const DEFAULT_LAYOUT = "grid";

const readLayouts = () => {
    try {
        const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
        return {};
    }
};

export const getContentLayout = (page) => {
    if (typeof window === "undefined") return DEFAULT_LAYOUT;
    const value = readLayouts()[page];
    return value === "list" || value === "grid" ? value : DEFAULT_LAYOUT;
};

export const setContentLayout = (page, layout) => {
    if (typeof window === "undefined" || !["grid", "list"].includes(layout)) return;
    const layouts = readLayouts();
    if (layouts[page] === layout) return;
    layouts[page] = layout;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layouts));
    } catch {
        // Keep the current session usable when browser storage is unavailable.
    }
    window.dispatchEvent(new Event(getChangeEvent(page)));
};

function useContentLayout(page) {
    const [layout, setLayout] = useState(() => getContentLayout(page));

    useEffect(() => {
        const update = () => setLayout(getContentLayout(page));
        const handleStorage = (event) => {
            if (event.key === STORAGE_KEY || event.key === null) update();
        };
        const changeEvent = getChangeEvent(page);
        window.addEventListener(changeEvent, update);
        window.addEventListener("storage", handleStorage);
        return () => {
            window.removeEventListener(changeEvent, update);
            window.removeEventListener("storage", handleStorage);
        };
    }, [page]);

    const updateLayout = useCallback((value) => setContentLayout(page, value), [page]);
    return [layout, updateLayout];
}

export default useContentLayout;
