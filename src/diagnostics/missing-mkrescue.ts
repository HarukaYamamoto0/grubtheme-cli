import { stripIndent } from 'common-tags';
import { PREBUILT_ISO_SETUP_WIKI_URL } from '../constants';

export function formatMissingMkRescue(platform = process.platform): string {
	switch (platform) {
		case 'darwin':
			return stripIndent`
                i686-elf-grub-mkrescue not found in PATH.

                help: Install the required dependencies using Homebrew:
                      brew install i686-elf-grub xorriso
            `;

		case 'win32':
			return stripIndent`
                grub-mkrescue is not available on Windows.

                help: Download a prebuilt ISO image instead.
                Setup guide: ${PREBUILT_ISO_SETUP_WIKI_URL}
            `;

		default:
			return stripIndent`
                grub-mkrescue not found in PATH.

                help: Install the GRUB utilities using your package manager.

                On Debian-based distributions:
                  sudo apt install grub-common grub-pc-bin xorriso
            `;
	}
}
