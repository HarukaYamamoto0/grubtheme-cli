import { shell } from '../shell';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export type BlockDeviceDriver = 'vvfat';

export interface BlockDevice {
	driver: BlockDeviceDriver;
	nodeName: string;
	directory: string;
	readOnly: boolean;
}

export type QEMUAccelerator = 'kvm' | 'tcg';

export interface QEMUOptions {
	image: string;
	memory?: string;
	display?: string;
	devices?: BlockDevice[];
	serialOutputPath?: string;
	accelerators?: QEMUAccelerator[];
}

export async function runQemu(options: QEMUOptions): Promise<void> {
	const args: string[] = ['qemu-system-x86_64'];

	// CPU acceleration
	for (const accelerator of options.accelerators ?? ['kvm', 'tcg']) {
		args.push('-accel', accelerator);
	}

	// Hardware configuration
	args.push('-smp', '1'); // GRUB does not benefit from multiple cores
	args.push('-m', options.memory ?? '256M'); // he doesn't need more than that
	args.push('-nic', 'none'); // removes the virtual network interface
	args.push('-parallel', 'none'); // disables the parallel port
	args.push('-monitor', 'none'); // disables the QEMU HMP monitor

	// Display configuration
	args.push('-display', options.display ?? getDefaultDisplay());

	// Boot configuration
	args.push('-cdrom', options.image);
	args.push('-boot', 'order=d');

	// Serial output
	if (options.serialOutputPath) {
		mkdirSync(dirname(options.serialOutputPath), { recursive: true });
		args.push('-serial', `file:${options.serialOutputPath}`);
	}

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

	await shell(args);
}

/**
 * Gets the default display configuration for the current platform.
 *
 * @return The default display configuration string.
 */
export function getDefaultDisplay(): string {
	switch (process.platform) {
		case 'linux':
			return 'gtk,full-screen=on,zoom-to-fit=on,show-menubar=on,grab-on-hover=on';
		case 'win32':
			return 'sdl,full-screen=on';
		default:
			return 'default,full-screen=on';
	}
}
