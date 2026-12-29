import { shell } from '../shell';
import { buildQemuCommand, type QEMUOptions } from '../buildQemuCommand';
import { Logger } from '../../structures/Logger';

export async function runQemu(options: QEMUOptions, verbose = false): Promise<void> {
	const log = new Logger(`runner:runQemu`, verbose);

	const args = await buildQemuCommand(options);

	// This log is primarily for debugging, avoiding the need to add logging to the function that builds the command.
	log.debug(`launching QEMU with the following command: ${args.join(' ')}`);
	await shell(args);
}
