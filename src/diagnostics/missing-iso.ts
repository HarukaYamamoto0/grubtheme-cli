import { PREBUILT_ISO_SETUP_WIKI_URL, RELEASES_URL } from '../constants';

export function formatMissingIsoError(imagePath: string, platform = process.platform): string {
	const isWindows = platform === 'win32';

	const lines = [`ISO image not found at "${imagePath}".`, ''];

	if (!isWindows) {
		lines.push('hint: Generate an ISO image using the `grubtheme prepare` command.');
	}

	lines.push(
		'help: Download a prebuilt ISO image and specify its path using the --iso option.',
		isWindows ? `      Setup guide: ${PREBUILT_ISO_SETUP_WIKI_URL}` : `      Download from: ${RELEASES_URL}`,
	);

	return lines.join('\n');
}
