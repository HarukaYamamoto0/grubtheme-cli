/**
 * Extracts unique GRUB module names referenced by insmod directives in the provided content.
 *
 * @param content The GRUB configuration or script content to scan.
 * @return An array of unique module names in the order they are first encountered.
 */
export function extractGrubModules(content: string): string[] {
	const modules = new Set<string>();
	const pattern = /^[ \t]*insmod[ \t]+([a-zA-Z0-9_-]+)(?=\s|;|$)/gm;

	for (const match of content.matchAll(pattern)) {
		if (match[1]) modules.add(match[1]);
	}

	return [...modules];
}
