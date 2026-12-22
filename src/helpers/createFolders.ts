import { mkdirSync } from 'node:fs';

/**
 * Creates the specified folders on the file system, including any missing parent directories.
 *
 * @param folders - The folder paths to create.
 * @return Nothing is returned.
 */
export function createFolders(folders: string[]): void {
	for (const folder of folders) {
		mkdirSync(folder, { recursive: true });
	}
}
