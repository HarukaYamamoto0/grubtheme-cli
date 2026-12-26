import type { Accelerators } from '../../types';
import { shell } from '../shell';

/**
 * Retrieves the list of accelerator backends available for QEMU.
 *
 * @return A promise that resolves to an array of available accelerator names.
 */
export async function getAvailableAccelerators(): Promise<Accelerators[]> {
	const response = await shell(['qemu-system-x86_64', '-accel', 'help']);

	return response.trim().split(/\r?\n/).slice(1) as Accelerators[];
}
