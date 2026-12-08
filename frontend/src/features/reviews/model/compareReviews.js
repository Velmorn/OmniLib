export function compareReviews(a, b) {
    const dateA = Date.parse(a.reviewDetails?.createdAt ?? a.reviewDetails?.editedAt) || 0;
    const dateB = Date.parse(b.reviewDetails?.createdAt ?? b.reviewDetails?.editedAt) || 0;
    return dateB - dateA || a.title.localeCompare(b.title);
}
