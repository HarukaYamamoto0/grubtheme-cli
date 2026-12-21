import { shell } from '../shell';

export interface QEMUOptions {
	image: string;
	memory?: string;
	display?: string;
	devices?: BlockDevice[];
	serialOutputPath?: string;
}

export type BlockDeviceDriver = 'vvfat';

export interface BlockDevice {
	driver: BlockDeviceDriver;
	nodeName: string;
	directory: string;
	readOnly: boolean;
}

export async function runQemu(options: QEMUOptions): Promise<void> {
	const args: string[] = ['qemu-system-x86_64'];

	args.push('-display', options.display ?? 'gtk,full-screen=on,zoom-to-fit=on,show-menubar=on,grab-on-hover=on');
	args.push('-m', options.memory ?? '128M');
	args.push('-cdrom', options.image);
	args.push('-boot', 'order=d');

	if (options.serialOutputPath) args.push('-serial', `file:${options.serialOutputPath}`);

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
