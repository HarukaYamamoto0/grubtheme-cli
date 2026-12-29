import { access, constants } from 'node:fs/promises';
import { dlopen, FFIType, ptr } from 'bun:ffi';
import { join } from 'node:path';

/**
 * Determines whether hardware acceleration is available for the specified platform.
 *
 * @param platform The target platform identifier to check. Defaults to the current Node.js process platform.
 * @return A promise that resolves to true when hardware acceleration is available for the platform; otherwise, false.
 */
// eslint-disable-next-line require-await
export async function isHardwareAccelerationAvailable(platform = process.platform): Promise<boolean> {
	switch (platform) {
		case 'win32':
			return isWHPXAvailable() === true;

		case 'linux':
			return isKVMAvailable();

		case 'darwin':
			if (process.arch === 'arm64' || isAppleSilicon()) {
				return false;
			}

			return isHVFSupported() === true;

		default:
			return false;
	}
}

/**
 * Determines whether Kernel-based Virtual Machine support is available by checking
 * read and write access to the `/dev/kvm` device.
 *
 * @return A promise that resolves to `true` when `/dev/kvm` is accessible for reading and writing, otherwise `false`.
 */
export async function isKVMAvailable(): Promise<boolean> {
	try {
		await access('/dev/kvm', constants.R_OK | constants.W_OK);
		return true;
	} catch {
		return false;
	}
}

/**
 * Checks whether Apple's Hypervisor Framework is supported on the current system.
 *
 * @return `true` if Hypervisor Framework support is available, `false` if it is not available, or `null` when the support
 * status cannot be determined or the current platform is not macOS.
 */
import { readSysctlInt32 } from './read-sysctl-int32';

/**
 * Determines whether the system reports support for the Hypervisor Framework.
 *
 * @return `true` if Hypervisor Framework support is available, `false` if it is not available, or `null` if the support status cannot be determined.
 */
export function isHVFSupported(): boolean | null {
	if (process.platform !== 'darwin') {
		return null;
	}
	const value = readSysctlInt32('kern.hv_support');

	return value === null ? null : value === 1;
}

/**
 * Determines whether the current system is running on Apple Silicon by checking
 * the macOS ARM64 hardware capability flag.
 *
 * @return `true` if the system reports Apple Silicon support, `false` if it does not, or `null` if the value cannot be read.
 */
export function isAppleSilicon(): boolean | null {
	if (process.platform !== 'darwin') {
		return null;
	}
	const value = readSysctlInt32('hw.optional.arm64');

	return value === null ? null : value === 1;
}

/**
 * Determines whether the Windows Hypervisor Platform hypervisor is available on the current system.
 *
 * @return `true` if WHPX is available, `false` if it is not available, or `null` if the availability cannot be determined or the current platform is not Windows.
 */
export function isWHPXAvailable(): boolean | null {
	if (process.platform !== 'win32') {
		return null;
	}

	const libraryPath = join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'WinHvPlatform.dll');

	try {
		const library = dlopen(libraryPath, {
			WHvGetCapability: {
				args: [FFIType.u32, FFIType.ptr, FFIType.u32, FFIType.ptr],
				returns: FFIType.i32,
			},
		});

		try {
			const buffer = new Uint32Array(2);
			const writtenSize = new Uint32Array(1);

			const result = library.symbols.WHvGetCapability(
				0, // WHvCapabilityCodeHypervisorPresent
				ptr(buffer),
				buffer.byteLength,
				ptr(writtenSize),
			);

			return result === 0 ? buffer[0] !== 0 : null;
		} finally {
			library.close();
		}
	} catch {
		return null;
	}
}
