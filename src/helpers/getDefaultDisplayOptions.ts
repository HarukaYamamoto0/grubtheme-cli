import type { DisplayBackend, InteractiveDisplayBackend } from '../types';

const DISPLAY_OPTIONS: Record<InteractiveDisplayBackend, string> = {
	default: 'default,full-screen=on',
	gtk: 'gtk,full-screen=on,zoom-to-fit=on,show-menubar=on,grab-on-hover=on',
	sdl: 'sdl,full-screen=on',
	cocoa: 'cocoa,full-screen=on,zoom-to-fit=on',
};

export function getDefaultDisplayOptions(
	availableDisplays?: readonly DisplayBackend[],
	platform = process.platform,
): string {
	let preferred: InteractiveDisplayBackend[];

	switch (platform) {
		case 'linux':
			preferred = ['gtk', 'sdl'];
			break;

		case 'win32':
			preferred = ['sdl', 'gtk']; // In local tests, SDL tends to perform better on Windows.
			break;

		case 'darwin':
			preferred = ['cocoa', 'sdl'];
			break;

		default:
			preferred = ['gtk', 'sdl', 'cocoa'];
	}

	const display = preferred.find((backend) => availableDisplays?.includes(backend));

	return display ? DISPLAY_OPTIONS[display] : 'default,full-screen=on';
}
