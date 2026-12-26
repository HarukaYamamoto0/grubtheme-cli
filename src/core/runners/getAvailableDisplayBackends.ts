import { shell } from '../shell';
import type { DisplayBackends } from '../../types';

/**
 * Retrieves the display backends supported by the installed QEMU system emulator.
 *
 * @return A promise that resolves to an array of available display backend names.
 */
export async function getAvailableDisplayBackends(): Promise<DisplayBackends[]> {
	const response = await shell(['qemu-system-x86_64', '-display', 'help']);

	return response.trim().split(/\r?\n/).slice(1) as DisplayBackends[];
}
