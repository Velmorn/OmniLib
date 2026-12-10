import { useState } from "react";

export default function useVisibleCount(pageSize = 12, resetKey) {
    const [page, setPage] = useState({ key: resetKey, count: pageSize });
    const count = page.key === resetKey ? page.count : pageSize;
    const showMore = () => setPage((current) => ({
        key: resetKey,
        count: (current.key === resetKey ? current.count : pageSize) + pageSize,
    }));
    return [count, showMore];
}
