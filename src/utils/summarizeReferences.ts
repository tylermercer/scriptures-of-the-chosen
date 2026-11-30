/**
 * Summarizes a list of passages (already standardized), e.g.
 * "12 references including John 3:16 and Psalm 23". The count is of
 * references; the examples are the first two distinct passages, since the
 * same passage can be referenced more than once.
 */
export default function summarizeReferences(passages: string[]): string {
    const distinct = [...new Set(passages)];
    if (passages.length === 0) return 'No scriptures found yet';
    if (passages.length === 1) return passages[0]!;
    if (passages.length === 2 && distinct.length === 2) return `${distinct[0]} and ${distinct[1]}`;
    const examples = distinct.length >= 2 ? `${distinct[0]} and ${distinct[1]}` : distinct[0];
    return `${passages.length} references including ${examples}`;
}
