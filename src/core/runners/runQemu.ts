import { shell } from '../shell';
import { buildQemuCommand, type QEMUOptions } from '../buildQemuCommand';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getAvailableDisplayBackends } from './getAvailableDisplayBackends';
import { getAvailableAccelerators } from './getAvailableAccelerators';

export async function runQemu(options: QEMUOptions): Promise<void> {
	const qemuOptions: QEMUOptions = { ...options };

	if (qemuOptions.serialOutputPath) mkdirSync(dirname(qemuOptions.serialOutputPath), { recursive: true });

	// Display
	qemuOptions.displays = options.displays ?? (await getAvailableDisplayBackends());

	// Accelerators
	qemuOptions.accelerators = options.accelerators ?? (await getAvailableAccelerators());

	const args = buildQemuCommand(qemuOptions);

	console.log(args.join(' '));
	await shell(args);
}
