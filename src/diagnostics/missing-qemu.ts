import { QEMU_DOWNLOAD_URL, QEMU_PATH_SETUP_WIKI_URL } from '../constants';
import { stripIndents } from 'common-tags';

export function formatMissingQemu(platform = process.platform): string {
	return stripIndents`
	QEMU executable not found.
	
	help: Make sure QEMU is installed and added to PATH.
	Download QEMU: ${QEMU_DOWNLOAD_URL}
	${platform === 'win32' ? `Adding QEMU to PATH on Windows: ${QEMU_PATH_SETUP_WIKI_URL}` : ''}
	`;
}
