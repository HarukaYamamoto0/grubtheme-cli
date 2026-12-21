import { shell } from '../shell';

/**
 * Runs grub-mkrescue to create a rescue ISO image from the specified source directory.
 *
 * @param sourceDir The directory containing the files to include in the rescue ISO.
 * @param tmpIsoFilePath The output path for the generated temporary ISO file.
 * @param modules The GRUB modules to include in the rescue image.
 * @return A promise that resolves when the ISO creation command completes.
 */
export async function runMkRescue(sourceDir: string, tmpIsoFilePath: string, modules: string[]): Promise<void> {
	await shell(['grub-mkrescue', '--modules', modules.join(' '), '-o', tmpIsoFilePath, sourceDir]);
}
