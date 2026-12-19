import { describe, test, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/svelte';
import Page from './+page.svelte';
import type { ChecklistData } from '#lib/types.ts';

const data: ChecklistData = {
	content: null,
	pages: [
		{ type: 'aircraft', name: 'F-45A Ghost', aircraft: 'f45a' },
		{ type: 'global', name: 'Global', aircraft: 'global' },
		{ type: 'moddedac', name: 'F-22A Raptor', aircraft: 'f22a' }
	],
	aircraftNames: [
		{ aircraft: 'f45a', name: 'F-45A Ghost' },
		{ aircraft: 'global', name: 'Global' },
		{ aircraft: 'f22a', name: 'F-22A Raptor' }
	],
	sitePages: [],
	curac: { aircraft: undefined, name: undefined }
};

describe('/+page.svelte', () => {
	test('should render a button for every aircraft', () => {
		render(Page, { props: { data } });

		expect(screen.getByRole('button', { name: 'F-45A Ghost' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Global' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'F-22A Raptor' })).toBeInTheDocument();
	});
});
