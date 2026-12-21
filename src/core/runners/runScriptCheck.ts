import { shell } from '../shell';

/**
 * Runs `grub-script-check` for the specified script path.
 *
 * @param path The path to the script file to validate.
 * @return A promise that resolves when the script check completes.
 */
export async function runScriptCheck(path: string): Promise<void> {
	await shell(['grub-script-check', path]);
}
