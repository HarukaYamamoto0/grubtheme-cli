import { shell } from '../shell';
import type { DisplayBackend } from '../../types';

const displayBackends = new Set<DisplayBackend>(['none', 'gtk', 'sdl', 'egl-headless', 'curses', 'spice-app', 'dbus']);

/**
 * Retrieves the display backends supported by the installed QEMU system emulator.
 *
 * @return A promise that resolves to the available display backends.
 */
export async function getAvailableDisplayBackends(): Promise<DisplayBackend[]> {
	const response = await shell(['qemu-system-x86_64', '-display', 'help']);

	return response
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line: string): line is DisplayBackend => displayBackends.has(line as DisplayBackend));
}

/*
This script expects the command to list available backends one per line.
However, the output may contain additional text.

To account for this, the script processes each line individually and checks
whether it exactly matches a known backend. This allows backend detection
to remain reliable even if additional messages are introduced in the output.
 */
