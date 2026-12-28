import type { AcceleratorBackend } from '../../types';
import { shell } from '../shell';

const acceleratorBackends = new Set<AcceleratorBackend>(['hvf', 'mshv', 'kvm', 'nvmm', 'tcg', 'whpx', 'xen']);

/**
 * Retrieves the accelerator backends reported as available by QEMU.
 *
 * @return A promise that resolves to the list of recognized available accelerator backends.
 */
export async function getAvailableAccelerators(): Promise<AcceleratorBackend[]> {
	const response = await shell(['qemu-system-x86_64', '-accel', 'help']);

	return response
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line: string): line is AcceleratorBackend => acceleratorBackends.has(line as AcceleratorBackend));
}

/*
This script expects the command to list available backends one per line.
However, the output may contain additional text.

To account for this, the script processes each line individually and checks
whether it exactly matches a known backend. This allows backend detection
to remain reliable even if additional messages are introduced in the output.
 */
