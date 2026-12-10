import { Children } from "react";
import "./MediaCollection.scss";

export default function MediaCollection({ layout, emptyMessage, children }) {
    return Children.count(children) > 0
        ? <div className={`media-collection media-collection--${layout}`}>{children}</div>
        : emptyMessage ? <p className="media-collection__empty">{emptyMessage}</p> : null;
}
