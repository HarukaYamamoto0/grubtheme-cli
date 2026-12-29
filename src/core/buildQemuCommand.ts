import type { AcceleratorBackend, DisplayBackend } from '../types';
import { sortByPriority } from '../helpers/sortByPriority';
import { getDefaultDisplayOptions } from '../helpers/getDefaultDisplayOptions';
import { getAvailableDisplayBackends } from './runners/getAvailableDisplayBackends';
import { getAvailableAccelerators } from './runners/getAvailableAccelerators';

export type BlockDeviceDriver = 'vvfat';

export interface BlockDevice {
	driver: BlockDeviceDriver;
	nodeName: string;
	directory: string;
	readOnly: boolean;
}

export interface QEMUOptions {
	image: string;
	memory?: string;
	displays?: DisplayBackend[];
	devices?: BlockDevice[];
	serialOutputPath?: string;
	accelerators?: AcceleratorBackend[];
}

/**
 * Builds the command-line arguments used to launch a QEMU x86_64 virtual machine.
 *
 * Detects and applies available accelerator and display backends when they are not
 * provided in the options, configures minimal hardware suitable for booting the
 * supplied image, disables unused interfaces, attaches optional serial output, and
 * adds any configured virtio block devices.
 *
 * @param options QEMU configuration options used to construct the command.
 * @return A promise that resolves to the QEMU executable name followed by its command-line arguments.
 */
export async function buildQemuCommand(options: QEMUOptions): Promise<string[]> {
	const args: string[] = ['qemu-system-x86_64'];

	// CPU acceleration
	const acceleratorsPriority: AcceleratorBackend[] = ['kvm', 'whpx', 'hvf', 'tcg'];

	// eslint-disable-next-line require-atomic-updates
	options.accelerators = options.accelerators ?? (await getAvailableAccelerators());

	for (const accelerator of sortByPriority(options.accelerators, acceleratorsPriority)) {
		args.push('-accel', accelerator);
	}

	// Hardware configuration
	args.push('-machine', 'pc,usb=off,vmport=off');
	args.push('-smp', '1'); // GRUB does not benefit from multiple cores
	args.push('-m', options.memory ?? '256M'); // he doesn't need more than that

	// Disable automatically created devices
	args.push('-nodefaults');
	args.push('-no-user-config');

	// Virtual graphics adapter
	args.push('-vga', 'std');

	// Display configuration
	if (!options.displays) {
		const displays = await getAvailableDisplayBackends();
		args.push('-display', getDefaultDisplayOptions(displays));
		// eslint-disable-next-line require-atomic-updates
		options.displays = displays;
	}

	// Boot configuration
	args.push('-cdrom', options.image);
	args.push('-boot', 'order=d');

	// Serial output
	if (options.serialOutputPath) args.push('-serial', `file:${options.serialOutputPath}`);

	// Block devices
	for (const device of options.devices ?? []) {
		const blockDevice = JSON.stringify({
			driver: device.driver,
			'node-name': device.nodeName,
			dir: device.directory,
			'read-only': device.readOnly,
		});

		args.push('-blockdev', blockDevice, '-device', `virtio-blk-pci,drive=${device.nodeName}`);
	}

	return args;
}
