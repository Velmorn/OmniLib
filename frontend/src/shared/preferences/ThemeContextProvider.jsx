import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = "omnilib-theme";

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used inside its provider.");
    return context;
}

function getInitialTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        return ["system", "light", "dark"].includes(savedTheme) ? savedTheme : "system";
    } catch {
        return "system";
    }
}

function ThemeContextProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const applyTheme = () => {
            const resolvedTheme = theme === "system" ? (mediaQuery.matches ? "dark" : "light") : theme;
            document.documentElement.dataset.theme = resolvedTheme;
        };
        applyTheme();
        if (theme === "system") mediaQuery.addEventListener("change", applyTheme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // The selected theme still applies for the current session.
        }
        return () => mediaQuery.removeEventListener("change", applyTheme);
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export default ThemeContextProvider;
