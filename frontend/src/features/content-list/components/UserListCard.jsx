import { useState } from "react";
import { Film, Gamepad2, Globe, List, Lock, Pencil, Plus, Share2, Tv, Users } from "lucide-react";
import { Link } from "react-router";
import { CONTENT_TYPE_LABELS, getListItemKey, getPreviewEntries } from "../model/contentListMedia.js";
import "./UserListCard.scss";

const CONTENT_ICONS = { MOVIE: Film, TV_SERIES: Tv, GAME: Gamepad2 };
const VISIBILITY = {
    PUBLIC: { Icon: Globe, label: "Public" },
    FRIENDS: { Icon: Users, label: "Friends" },
    PRIVATE: { Icon: Lock, label: "Private" },
};

function UserListCard({ list, posters, onShare, onEdit, linkTo = `/library/lists/${list.id}`, linkState, footerAction }) {
    const entries = getPreviewEntries(list);
    const itemCount = Array.isArray(list.items) ? list.items.length : 0;
    const categories = Array.isArray(list.allowedContentTypes) ? list.allowedContentTypes : [];
    const { Icon: VisibilityIcon, label: visibility } = VISIBILITY[list.visibility] ?? VISIBILITY.PRIVATE;
    const [failedPosters, setFailedPosters] = useState([]);
    const covers = entries.map((entry) => {
        const src = posters[getListItemKey(entry)];
        return failedPosters.includes(src) ? null : src;
    });
    const backdrop = covers.find(Boolean);
    const EmptyIcon = onEdit ? Plus : List;
    const Heading = linkTo ? "h2" : "h3";

    return (
        <article className="user-lists__card">
            <div className={`user-lists__banner${itemCount === 0 ? " user-lists__banner--empty" : ""}`}>
                {backdrop && <img className="user-lists__backdrop" src={backdrop} alt="" loading="lazy" />}
                {entries.length > 0 ? (
                    <div className="user-lists__collage" aria-hidden="true">
                        {entries.map((entry, index) => {
                            const src = covers[index];
                            const Icon = CONTENT_ICONS[entry.contentType] ?? Film;
                            return (
                                <span className="user-lists__collage-tile" key={getListItemKey(entry)}>
                                    {src ? <img src={src} alt="" loading="lazy" decoding="async"
                                        onError={() => setFailedPosters((current) => [...current, src])} /> : <Icon size={20} />}
                                </span>
                            );
                        })}
                    </div>
                ) : <EmptyIcon size={26} aria-hidden="true" />}
                <span className="user-lists__visibility"><VisibilityIcon size={13} aria-hidden="true" />{visibility}</span>
            </div>
            <div className="user-lists__card-content">
                <Heading className="user-lists__card-title" title={list.name}>
                    {linkTo ? <Link className="user-lists__card-link" to={linkTo} state={linkState}>{list.name}</Link> : list.name}
                </Heading>
                <div className="user-lists__description">
                    {list.description && <p>{list.description}</p>}
                </div>
                <footer className="user-lists__card-footer">
                    <span>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                    <div className="user-lists__content-types">
                        {categories.map((type) => {
                            const Icon = CONTENT_ICONS[type];
                            return Icon && <span key={type} title={CONTENT_TYPE_LABELS[type]}>
                                <Icon size={15} role="img" aria-label={CONTENT_TYPE_LABELS[type]} />
                            </span>;
                        })}
                    </div>
                    {(onShare || onEdit || footerAction) && <div className="user-lists__card-actions">
                        {onShare && <button className="user-lists__card-action" type="button" aria-label={`Share ${list.name}`}
                            title="Share list" onClick={onShare}><Share2 size={16} aria-hidden="true" /></button>}
                        {onEdit && <button className="user-lists__card-action" type="button" aria-label={`Edit ${list.name}`}
                            title="Edit list" onClick={onEdit}><Pencil size={16} aria-hidden="true" /></button>}
                        {footerAction}
                    </div>}
                </footer>
            </div>
        </article>
    );
}

export default UserListCard;
