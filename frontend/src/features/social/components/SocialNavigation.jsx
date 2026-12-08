import { useLocation } from "react-router";
import SectionSwitcher from "@/shared/ui/SectionSwitcher.jsx";

const links = [
    { to: "/friends", label: "Friends" },
    { to: "/friends/search", label: "Find friends" },
    { to: "/friends/recommendations", label: "Recommendations" },
];

export default function SocialNavigation() {
    const { pathname } = useLocation();
    const activeIndex = links.findIndex(({ to }) => to === pathname.replace(/\/$/, ""));
    return <SectionSwitcher label="Social" links={links} activeIndex={activeIndex} className="social-page__tabs" />;
}
