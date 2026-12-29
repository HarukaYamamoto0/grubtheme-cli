import { dlopen, FFIType, ptr } from 'bun:ffi';

export function readSysctlInt32(name: string): number | null {
	if (process.platform !== 'darwin') {
		return null;
	}

	try {
		const library = dlopen('/usr/lib/libSystem.B.dylib', {
			sysctlbyname: {
				args: [FFIType.ptr, FFIType.ptr, FFIType.ptr, FFIType.ptr, FFIType.u64],
				returns: FFIType.i32,
			},
		});

		try {
			const key = Buffer.from(`${name}\0`);
			const value = new Int32Array(1);
			const size = new BigUint64Array([4n]);

			const result = library.symbols.sysctlbyname(ptr(key), ptr(value), ptr(size), null, 0n);

			if (result !== 0 || size[0] !== 4n) {
				return null;
			}

			return value[0] ?? null;
		} finally {
			library.close();
		}
	} catch {
		return null;
	}
}
