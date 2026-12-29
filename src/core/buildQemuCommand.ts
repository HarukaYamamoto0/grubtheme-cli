import type { AcceleratorBackend, DisplayBackend } from '../types';
import { getDefaultDisplayOptions } from '../helpers/getDefaultDisplayOptions';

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
	displays: DisplayBackend[];
	devices?: BlockDevice[];
	serialOutputPath?: string;
	accelerators: AcceleratorBackend[];
}

/**
 * Builds the command-line arguments used to launch a QEMU x86_64 virtual machine.
 *
 * The generated command configures a minimal machine intended to boot from the
 * provided CD-ROM image, with default hardware, display, CPU acceleration,
 * optional serial output, and optional virtio block devices.
 *
 * If no accelerators are provided, the accelerator list is updated to use TCG.
 *
 * @param options QEMU launch options, including the boot image, memory size,
 * accelerators, display configuration, optional serial output path, and optional
 * block devices.
 * @return An array of command-line arguments beginning with the QEMU executable
 * name and followed by all generated options.
 */
export function buildQemuCommand(options: QEMUOptions): string[] {
	const args: string[] = ['qemu-system-x86_64'];

	// Hardware configuration
	args.push('-machine', 'pc,usb=off,vmport=off');
	args.push('-smp', '1'); // GRUB does not benefit from multiple cores
	args.push('-m', options.memory ?? '256M'); // he doesn't need more than that

	// Disable automatically created devices
	args.push('-nodefaults');
	args.push('-no-user-config');

	// Virtual graphics adapter
	args.push('-vga', 'std');

	// CPU configuration
	if (options.accelerators.length <= 0) options.accelerators = ['tcg'];
	for (const accelerator of options.accelerators) {
		args.push('-accel', accelerator);
	}

	// Display configuration
	args.push('-display', getDefaultDisplayOptions(options.displays));

	// Boot configuration
	args.push('-cdrom', options.image);
	args.push('-boot', 'order=d');

	// Serial output
	args.push('-serial', options.serialOutputPath ? `file:${options.serialOutputPath}` : 'null');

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
