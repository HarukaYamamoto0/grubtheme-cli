import { shell } from '../shell';
import { buildQemuCommand, type QEMUOptions } from '../buildQemuCommand';
import { getAvailableDisplayBackends } from './getAvailableDisplayBackends';
import { getAvailableAccelerators } from './getAvailableAccelerators';
import { Logger } from '../../structures/Logger';

export async function runQemu(options: QEMUOptions, verbose = false): Promise<void> {
	const log = new Logger(`runner:runQemu`, verbose);

	const qemuOptions: QEMUOptions = { ...options };

	// TODO: perhaps move the backend discovery to the preview command or to the buildQemuCommand function

	if (!options.displays) {
		const displays = await getAvailableDisplayBackends();
		log.debug('no display backend selected. Using available display backends: ' + displays.join(', '));
		qemuOptions.displays = displays;
	}

	if (!options.accelerators) {
		const accelerators = await getAvailableAccelerators();
		log.debug('no accelerator selected. Using available accelerator backends: ' + accelerators.join(', '));
		qemuOptions.accelerators = accelerators;
	}

	const args = buildQemuCommand(qemuOptions);

	log.debug(`launching QEMU with the following command: ${args.join(' ')}`);
	await shell(args);
}
