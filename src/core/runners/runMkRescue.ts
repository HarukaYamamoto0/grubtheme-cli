import { shell } from '../shell';
import { formatMissingMkRescue } from '../../diagnostics/missing-mkrescue';

/**
 * Path to the available GRUB rescue image creation command.
 *
 * Resolves to the system `grub-mkrescue` executable when available, otherwise
 * falls back to `i686-elf-grub-mkrescue`. If neither command is found, the value
 * is `null`.
 */
export const grubMkrescueCommand = Bun.which('grub-mkrescue') ?? Bun.which('i686-elf-grub-mkrescue');

/**
 * Creates a rescue ISO image from the specified source directory using the configured GRUB mkrescue command.
 *
 * @param sourceDir - Path to the directory containing the ISO source files.
 * @param tmpIsoFilePath - Path where the temporary ISO file should be written.
 * @param modules - GRUB modules to preload in the generated rescue image.
 * @return A promise that resolves when the ISO image has been created.
 */
export async function runMkRescue(sourceDir: string, tmpIsoFilePath: string, modules: string[]): Promise<void> {
	if (!grubMkrescueCommand) throw new Error(formatMissingMkRescue());
	await shell([grubMkrescueCommand, '--modules', modules.join(' '), '-o', tmpIsoFilePath, sourceDir]);
}
