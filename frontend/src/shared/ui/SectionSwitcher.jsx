import { Link, useLocation, useNavigationType } from "react-router";
import "./SectionSwitcher.scss";

function SectionSwitcher({ links, activeIndex, label, className = "" }) {
    const { state } = useLocation();
    const navigationType = useNavigationType();
    const previousIndex = state?.sectionSwitcher?.label === label ? state.sectionSwitcher.index : undefined;
    const swipe = navigationType === "PUSH" && Number.isInteger(previousIndex)
        && previousIndex >= 0 && previousIndex < links.length && activeIndex >= 0
        ? previousIndex - activeIndex : 0;

    return (
        <nav className={`section-switcher ${className}`.trim()} aria-label={label}
            style={swipe ? { "--section-swipe": swipe } : undefined}>
            {links.map(({ to, label: text, state: linkState }, index) => (
                <Link key={to} to={to}
                    state={activeIndex !== index ? { ...linkState, sectionSwitcher: { label, index: activeIndex } } : linkState}
                    aria-current={index === activeIndex ? "page" : undefined}>
                    <span>{text}</span>
                </Link>
            ))}
        </nav>
    );
}

export default SectionSwitcher;
