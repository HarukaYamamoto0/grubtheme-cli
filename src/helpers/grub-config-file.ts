import type { VideoResolution } from '../types';
import grubCfgRaw from '../assets/grub.cfg' with { type: 'text' };

export async function createGrubConfigFile(params: {
	output: string;
	content?: string;
	resolution?: VideoResolution;
}): Promise<string> {
	let newContent = grubCfgRaw;

	if (params?.content) newContent = params.content;
	if (params?.resolution) newContent = changeResolution(grubCfgRaw, params.resolution);

	await Bun.write(params.output, newContent, { createPath: true });

	return params.output;
}

export function changeResolution(content: string, resolution: VideoResolution): string {
	const pattern = /^([ \t]*set[ \t]+gfxmode[ \t]*=[ \t]*)[^\r\n]*$/gm;
	const matches = [...content.matchAll(pattern)];

	if (matches.length !== 1) {
		throw new Error(`Expected exactly one gfxmode declaration, found ${matches.length}`);
	}

	return content.replace(pattern, (_, prefix: string) => `${prefix}${resolution}`);
}
