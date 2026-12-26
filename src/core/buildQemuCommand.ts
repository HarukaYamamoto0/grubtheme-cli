import type { Accelerators, DisplayBackends } from '../types';
import { sortByPriority } from '../helpers/sortByPriority';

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
	displays?: DisplayBackends[];
	devices?: BlockDevice[];
	serialOutputPath?: string;
	accelerators?: Accelerators[];
}

export function buildQemuCommand(options: QEMUOptions): string[] {
	const args: string[] = ['qemu-system-x86_64'];

	// CPU acceleration
	const acceleratorsPriority: Accelerators[] = ['kvm', 'whpx', 'hvf', 'tcg'];
	options.accelerators = options.accelerators ?? ['tcg'];

	for (const accelerator of sortByPriority(options.accelerators, acceleratorsPriority)) {
		args.push('-accel', accelerator);
	}

	// Hardware configuration
	args.push('-smp', '1'); // GRUB does not benefit from multiple cores
	args.push('-m', options.memory ?? '256M'); // he doesn't need more than that
	args.push('-nic', 'none'); // removes the virtual network interface
	args.push('-parallel', 'none'); // disables the parallel port
	args.push('-monitor', 'none'); // disables the QEMU HMP monitor

	// Display configuration
	args.push('-display', getDefaultDisplayOptions(options.displays));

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

/**
 * Returns the preferred QEMU display configuration based on
 * the host platform and available display backends.
 *
 * @param displays - Display backends supported by QEMU.
 * @returns The display options string.
 */
export function getDefaultDisplayOptions(displays: readonly DisplayBackends[] = []): string {
	if (process.platform === 'linux' && displays.includes('gtk'))
		return 'gtk,full-screen=on,zoom-to-fit=on,show-menubar=on,grab-on-hover=on';

	// SDL showed better startup performance on Windows in local tests.
	if (displays.includes('sdl')) return 'sdl,full-screen=on';

	return 'default,full-screen=on';
}
