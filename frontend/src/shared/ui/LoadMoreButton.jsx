import "./LoadMoreButton.scss";

export default function LoadMoreButton({ remaining, onClick, label }) {
    if (remaining <= 0) return null;

    return <div className="load-more">
        <button type="button" aria-label={label} onClick={onClick}>Load more</button>
    </div>;
}
