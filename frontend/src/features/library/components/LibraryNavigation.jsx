import { useEffect, useId, useRef, useState } from "react";
import { BarChart3, ChevronDown, Film, Gamepad2, List, MessageSquareText, Tv } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import SectionSwitcher from "@/shared/ui/SectionSwitcher.jsx";
import "./LibraryNavigation.scss";

const LIBRARY_LINKS = [
    { to: "/library/movies", label: "Movies", Icon: Film },
    { to: "/library/tv-series", label: "TV series", Icon: Tv },
    { to: "/library/games", label: "Games", Icon: Gamepad2 },
];
const COLLECTION_LINKS = [
    { to: "/library/lists", label: "Lists", Icon: List },
    { to: "/library/reviews", label: "Reviews", Icon: MessageSquareText },
    { to: "/statistics", label: "Statistics", Icon: BarChart3 },
];

export function LibraryTabs() {
    const { pathname } = useLocation();
    return <SectionSwitcher label="Libraries" links={LIBRARY_LINKS} className="library-tabs"
        activeIndex={LIBRARY_LINKS.findIndex(({ to }) => to === pathname)} />;
}

export function LibraryMenu() {
    return <NavigationMenu label="Library" links={LIBRARY_LINKS} />;
}

export function CollectionMenu() {
    return <NavigationMenu label="Collection" links={COLLECTION_LINKS} />;
}

function NavigationMenu({ label, links }) {
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const menuRef = useRef(null);
    const triggerRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const closeOutside = (event) => {
            if (!menuRef.current?.contains(event.target)) setOpen(false);
        };
        const closeOnEscape = (event) => {
            if (event.key !== "Escape") return;
            if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
            setOpen(false);
        };
        document.addEventListener("pointerdown", closeOutside);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [open]);

    return (
        <div className="library-menu" ref={menuRef}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setOpen(true); }}
            onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && !menuRef.current?.contains(document.activeElement)) setOpen(false);
            }}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
            <button className="library-menu__trigger" type="button" ref={triggerRef}
                aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((current) => !current)}>
                {label} <ChevronDown size={15} aria-hidden="true" />
            </button>
            <div className="library-menu__popover" id={menuId} hidden={!open}>
                <ul>
                    {links.map(({ to, label, Icon }) => (
                        <li key={to}>
                            <NavLink to={to} onClick={() => setOpen(false)}>
                                <Icon size={16} aria-hidden="true" />{label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
