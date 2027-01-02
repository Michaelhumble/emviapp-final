export const DEFAULTS: Readonly<Record<string, string>>;
export function studioMarkup(vi: boolean, imageUrl: string): string;
export function mountStudio(root: HTMLElement, vi: boolean, model: {input: Record<string,string>; example: boolean; submitted: boolean}): () => void;
