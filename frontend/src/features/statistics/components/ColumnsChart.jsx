import { Link } from "react-router";
import "./ColumnsChart.scss";

const numberFormat = new Intl.NumberFormat();

function ChartColumn({ dataset, group, value, peak, linkFor }) {
    const to = value > 0 ? linkFor?.(group.key, dataset.key) : null;
    const amount = numberFormat.format(value);
    const label = `${group.fullLabel ?? group.label} · ${dataset.label}: ${amount}`;
    const Column = to ? Link : "div";
    return (
        <Column className="columns-chart__column" title={label}
            {...(to ? { to, "aria-label": label } : { "aria-hidden": true })}
            style={{ "--bar-height": `${value / peak * 100}%`, "--bar-color": dataset.color }}>
            {value > 0 && <span aria-hidden="true">{amount}</span>}
        </Column>
    );
}

export default function ColumnsChart({ groups, series, empty, compact = false, linkFor }) {
    const peak = groups.reduce((highest, { values }) => Math.max(highest, ...values), 0);
    if (peak === 0) return empty;

    return <div className="columns-chart">
        {series.length > 1 && <ul className="columns-chart__key">
            {series.map(({ label, color }) => <li key={label}>
                <span className="columns-chart__swatch" style={{ backgroundColor: color }} aria-hidden="true" />{label}
            </li>)}
        </ul>}
        <div className="columns-chart__plot-scroll">
            <ul className={`columns-chart__plot${compact ? " columns-chart__plot--compact" : ""}`}
                style={{ "--column-count": groups.length }}>
                {groups.map((group) => {
                    const { key, label, fullLabel = label, values } = group;
                    const groupLink = linkFor?.(key);
                    const summary = values.map((value, index) => `${series[index].label} ${numberFormat.format(value)}`).join(", ");
                    return <li key={key} aria-label={linkFor ? undefined : `${fullLabel}: ${summary}`}>
                        <div className="columns-chart__plot-bars" aria-hidden={linkFor ? undefined : true}>
                            {values.map((value, index) => <ChartColumn key={series[index].label} dataset={series[index]}
                                group={group} value={value} peak={peak} linkFor={linkFor} />)}
                        </div>
                        {groupLink
                            ? <Link className="columns-chart__tick" to={groupLink} aria-label={`View ${fullLabel}`}>{label}</Link>
                            : <span className="columns-chart__tick" aria-hidden="true">{label}</span>}
                    </li>;
                })}
            </ul>
        </div>
    </div>;
}
