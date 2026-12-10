import "./LogoLoader.scss";

export function LoadingLogo() {
    return <span className="loading-logo" aria-hidden="true" />;
}

export default function LogoLoader({ children, variant = "block" }) {
    return (
        <span className={`logo-loader logo-loader--${variant}`} role="status">
            <LoadingLogo />
            <span>{children ?? "Loading…"}</span>
        </span>
    );
}
