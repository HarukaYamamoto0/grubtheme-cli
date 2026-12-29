import type { AcceleratorBackend, DisplayBackend } from '../types';
import { QEMU_CAPABILITIES_PATH } from '../constants';

export interface QEMUCapabilitiesCache {
	schemaVersion: number;
	accelerators: AcceleratorBackend[];
	displayBackends: DisplayBackend[];
}

const file = Bun.file(QEMU_CAPABILITIES_PATH);

export async function readQEMUCapabilitiesCache(): Promise<QEMUCapabilitiesCache | null> {
	try {
		const contents: QEMUCapabilitiesCache = await file.json();

		return {
			schemaVersion: contents.schemaVersion,
			accelerators: contents.accelerators,
			displayBackends: contents.displayBackends,
		};
	} catch {
		return null;
	}
}

export function writeQEMUCapabilitiesCache(capabilities: QEMUCapabilitiesCache): Promise<number> {
	return file.write(JSON.stringify(capabilities));
}
