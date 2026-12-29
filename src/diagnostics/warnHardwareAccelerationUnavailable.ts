import { stripIndent } from 'common-tags';
import { ENABLE_KVM_WIKI_URL, ENABLE_WHPX_WIKI_URL, HARDWARE_ACCELERATION_ON_MACOS_WIKI_URL } from '../constants';
import { isAppleSilicon } from '../helpers/isHardwareAccelerationAvailable';

export function warnHardwareAccelerationUnavailable(platform = process.platform): string {
	const message = 'Hardware acceleration is unavailable. This may impact preview performance.';

	switch (platform) {
		case 'darwin':
			if (process.arch === 'arm64' || isAppleSilicon()) {
				return 'Software emulation (TCG) is required for x86 guests on Apple Silicon.';
			}

			return stripIndent`
                ${message}

                help: Ensure that your Mac and QEMU installation support Hypervisor Framework (HVF).
                      ${HARDWARE_ACCELERATION_ON_MACOS_WIKI_URL}
            `;

		case 'win32':
			return stripIndent`
                ${message}

                help: Enable Windows Hypervisor Platform (WHP) for better performance.
                      ${ENABLE_WHPX_WIKI_URL}
            `;

		case 'linux':
			return stripIndent`
                ${message}

                help: Ensure that KVM is enabled and accessible to your user.
                      ${ENABLE_KVM_WIKI_URL}
            `;

		default:
			return message;
	}
}
