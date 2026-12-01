// A link runs until whitespace or a character that usually closes it
// (`>`, `)`, `]`, `}`, quotes, backtick) or opens the next markup token.
const GOOGLE_DOCS_REGEXP =
    /https?:\/\/(?:docs|drive)\.google\.com\/[^\s<>()[\]{}"'`]*/gi;

// Sentence punctuation right after a link is not part of it.
const TRAILING_PUNCTUATION_REGEXP = /[.,;:!?]+$/;

export function find(text: string): string[] {
    if (typeof text !== 'string') {
        throw new Error('text is not a string (passed argument)');
    }
    const matches = text.match(GOOGLE_DOCS_REGEXP) || [];
    const links = matches.map((link) =>
        link.replace(TRAILING_PUNCTUATION_REGEXP, '')
    );
    return [...new Set(links)];
}
