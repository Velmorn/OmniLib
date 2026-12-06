import { useEffect, useId, useRef, useState } from "react";
import { Triangle } from "lucide-react";
import "./BackdropGallery.scss";

function BackdropGallery({ paths, screenshotUrls, title, horizontal = false, emptyText }) {
    const galleryRef = useRef(null);
    const galleryId = useId();
    const [edges, setEdges] = useState({ atStart: true, atEnd: true });
    const isScreenshotGallery = screenshotUrls !== undefined;
    const entries = isScreenshotGallery ? screenshotUrls : paths;
    const urls = Array.isArray(entries) ? entries.flatMap((entry) => {
        if (typeof entry !== "string") return [];
        if (isScreenshotGallery) {
            if (entry.startsWith("//")) return [`https:${entry}`];
            return /^https?:\/\//i.test(entry) ? [entry] : [];
        }
        return entry.startsWith("/") && entry.length > 1
            ? [`https://image.tmdb.org/t/p/w780${entry}`]
            : [];
    }) : [];
    const images = [...new Set(urls)];
    const imageLabel = isScreenshotGallery ? "screenshot" : "still";

    const updateEdges = () => {
        if (!galleryRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = galleryRef.current;
        const atStart = scrollLeft <= 1;
        const atEnd = scrollLeft + clientWidth >= scrollWidth - 1;
        setEdges((current) => current.atStart === atStart && current.atEnd === atEnd ? current : { atStart, atEnd });
    };

    useEffect(() => {
        if (!horizontal || !galleryRef.current) return;
        const observer = new ResizeObserver(updateEdges);
        observer.observe(galleryRef.current);
        return () => observer.disconnect();
    }, [horizontal, images.length]);

    const scroll = (direction) => {
        const gallery = galleryRef.current;
        const first = gallery.children[0];
        const next = gallery.children[1];
        if (next) gallery.scrollBy({ left: direction * (next.offsetLeft - first.offsetLeft) });
    };

    if (images.length === 0) return emptyText ? <p className="backdrop-gallery__empty">{emptyText}</p> : null;

    const gallery = (
        <ul className={`backdrop-gallery${horizontal ? " backdrop-gallery--horizontal" : ""}`}
            ref={galleryRef} id={galleryId} onScroll={horizontal ? updateEdges : undefined}
            tabIndex={horizontal ? 0 : undefined} aria-label={isScreenshotGallery ? "Screenshots" : "Stills"}>
            {images.map((url, index) => {
                const description = `${title} ${imageLabel} ${index + 1}`;
                return (
                    <li key={url}>
                        <a href={url} target="_blank" rel="noopener noreferrer"
                            aria-label={`Open ${description} in a new tab`}>
                            <img src={url} alt={description} loading="lazy" decoding="async" />
                        </a>
                    </li>
                );
            })}
        </ul>
    );
    if (!horizontal) return gallery;

    return (
        <div className="backdrop-gallery-controls">
            {gallery}
            <button className="backdrop-gallery-controls__arrow backdrop-gallery-controls__arrow--previous"
                type="button" aria-label="Previous still" aria-controls={galleryId} disabled={edges.atStart}
                onClick={() => scroll(-1)}>
                <Triangle size={14} fill="currentColor" aria-hidden="true" />
            </button>
            <button className="backdrop-gallery-controls__arrow backdrop-gallery-controls__arrow--next"
                type="button" aria-label="Next still" aria-controls={galleryId} disabled={edges.atEnd}
                onClick={() => scroll(1)}>
                <Triangle size={14} fill="currentColor" aria-hidden="true" />
            </button>
        </div>
    );
}

export default BackdropGallery;
