import { describe, expect, test } from 'vitest';
import { checklistStruct, siteChecklistStruct, emergencyChecklistsStruct } from './checklists.ts';

/**
 * Data-integrity tests for src/lib/checklists.ts.
 *
 * The checklist structures are hand-written and link to each other by
 * string ids (aircraft slug + checklist file). A typo in any of those
 * strings silently removes buttons or 404s a prerendered page, so every
 * reference is validated here against the structs themselves and against
 * the markdown files on disk.
 *
 * Markdown layout:
 * - src/checklists/<aircraft>/<file>.md              regular pages
 * - src/checklists/<aircraft>/emergency/<file>.md    emergency pages
 * - src/checklists/carrier/case-1|case-3/<file>.md   carrier case pages
 * - src/checklists/site/<file>.md                    site pages
 */

function globIds(glob: Record<string, unknown>, pattern: RegExp, label: string): Set<string> {
	const ids = new Set<string>();
	for (const p of Object.keys(glob)) {
		const m = p.match(pattern);
		if (!m) throw new Error(`Unexpected ${label} path: ${p}`);
		ids.add(m[1]);
	}
	return ids;
}

const mdFiles = globIds(
	import.meta.glob('../checklists/**/*.md', { query: '?raw', import: 'default', eager: true }),
	/checklists\/(.+?)\.md$/,
	'markdown'
);

const aircraftSlugs = new Set(checklistStruct.map((entry) => entry.aircraft));

/** Every checklist file id known to checklistStruct for an aircraft. */
function filesForAircraft(aircraft: string): Set<string> {
	return new Set(
		checklistStruct.find((entry) => entry.aircraft === aircraft)?.checklists.map((c) => c.file)
	);
}

/** Markdown path id a checklistStruct entry is expected to resolve to. */
function expectedMdId(aircraft: string, file: string, type: string): string {
	if (type === 'case-1') return `${aircraft}/case-1/${file}`;
	if (type === 'case-3') return `${aircraft}/case-3/${file}`;
	return `${aircraft}/${file}`;
}

describe('checklistStruct', () => {
	test('every checklist has its markdown file on disk', () => {
		for (const entry of checklistStruct) {
			for (const checklist of entry.checklists) {
				const id = expectedMdId(entry.aircraft, checklist.file, checklist.type);
				expect(mdFiles.has(id), `missing markdown: src/checklists/${id}.md`).toBe(true);
			}
		}
	});

	test('every markdown file is referenced by a struct entry', () => {
		const referenced = new Set<string>();
		for (const entry of checklistStruct) {
			for (const checklist of entry.checklists) {
				referenced.add(expectedMdId(entry.aircraft, checklist.file, checklist.type));
			}
		}
		for (const entry of emergencyChecklistsStruct) {
			for (const checklist of entry.checklists) {
				referenced.add(`${entry.aircraft}/emergency/${checklist.file}`);
			}
		}
		for (const item of siteChecklistStruct) {
			referenced.add(`site/${item.file}`);
		}
		for (const id of mdFiles) {
			expect(referenced.has(id), `orphaned markdown: src/checklists/${id}.md`).toBe(true);
		}
	});

	test('no duplicate checklist files within an aircraft', () => {
		for (const entry of checklistStruct) {
			const files = entry.checklists.map((c) => c.file);
			expect(new Set(files).size, `duplicate file ids for aircraft "${entry.aircraft}"`).toBe(
				files.length
			);
		}
	});

	test('every related reference points at a real aircraft and checklist', () => {
		for (const entry of checklistStruct) {
			for (const checklist of entry.checklists) {
				for (const [refAircraft, refFiles] of Object.entries(checklist.related ?? {})) {
					expect(
						aircraftSlugs.has(refAircraft),
						`${entry.aircraft}/${checklist.file} references unknown aircraft "${refAircraft}"`
					).toBe(true);
					const refFileSet = filesForAircraft(refAircraft);
					for (const file of refFiles ?? []) {
						expect(
							refFileSet.has(file),
							`${entry.aircraft}/${checklist.file} references unknown checklist "${refAircraft}/${file}"`
						).toBe(true);
					}
				}
			}
		}
	});
});

describe('emergencyChecklistsStruct', () => {
	test('aircraft slugs match a checklistStruct entry', () => {
		for (const entry of emergencyChecklistsStruct) {
			expect(aircraftSlugs.has(entry.aircraft), `unknown aircraft "${entry.aircraft}"`).toBe(true);
		}
	});

	test('every emergency checklist has its markdown file on disk', () => {
		for (const entry of emergencyChecklistsStruct) {
			for (const checklist of entry.checklists) {
				const id = `${entry.aircraft}/emergency/${checklist.file}`;
				expect(mdFiles.has(id), `missing markdown: src/checklists/${id}.md`).toBe(true);
			}
		}
	});

	test('emergency related files exist in the same aircraft checklist set', () => {
		for (const entry of emergencyChecklistsStruct) {
			const validFiles = filesForAircraft(entry.aircraft);
			for (const checklist of entry.checklists) {
				for (const file of checklist.related ?? []) {
					expect(
						validFiles.has(file),
						`emergency ${entry.aircraft}/${checklist.file} references unknown checklist "${entry.aircraft}/${file}"`
					).toBe(true);
				}
			}
		}
	});
});

describe('siteChecklistStruct', () => {
	test('every site page has a markdown file in src/checklists/site/', () => {
		for (const item of siteChecklistStruct) {
			expect(
				mdFiles.has(`site/${item.file}`),
				`missing markdown: src/checklists/site/${item.file}.md`
			).toBe(true);
		}
	});

	test('every site related reference points at another site page', () => {
		const siteFiles = new Set(siteChecklistStruct.map((item) => item.file));
		for (const item of siteChecklistStruct) {
			for (const file of item.related ?? []) {
				expect(
					siteFiles.has(file),
					`site page ${item.file} references unknown site page "${file}"`
				).toBe(true);
			}
		}
	});
});
