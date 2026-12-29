import { shell } from '../shell';
import { buildQemuCommand, type QEMUOptions } from '../buildQemuCommand';
import { Logger } from '../../structures/Logger';
import type { AcceleratorBackend } from '../../types';
import { sortByPriority } from '../../helpers/sortByPriority';

export async function runQemu(options: QEMUOptions, verbose = false): Promise<void> {
	const log = new Logger(`runner:runQemu`, verbose);

	const acceleratorsPriority: AcceleratorBackend[] = ['kvm', 'whpx', 'hvf', 'tcg'];
	options.accelerators = sortByPriority(options.accelerators, acceleratorsPriority);

	const args = buildQemuCommand(options);

	// This log is primarily for debugging, avoiding the need to add logging to the function that builds the command.
	log.debug(`launching QEMU with the following command: ${args.join(' ')}`);
	await shell(args);
}
