import { expandPath } from './expandPath';

export function normalizeOptionPath(defaultValue: string, value?: string): string {
	return value === defaultValue ? defaultValue : value ? expandPath(value) : defaultValue;
}
