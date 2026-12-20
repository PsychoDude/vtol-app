import type {
	AircraftChecklists,
	ChecklistItem,
	EmergencyChecklist,
	EmergencyChecklists,
	SiteItem
} from './types.ts';

/**
 * Shared checklist builders.
 *
 * Most aircraft share identical checklist groups (carrier landings, weapons,
 * simple runway ops) and identical emergency sets. These were previously
 * copy-pasted per aircraft, which is how drifted entries like
 * `carrier/departure` vs `1-departure` and the f16c/a10d related keys crept
 * in. The builders keep the shared groups in one place; the data-integrity
 * tests in checklists.test.ts guard the result.
 */

/** Carrier checklists shown next to carrier takeoffs. */
const CARRIER_DEPARTURE_REFS = [
	'reference-card',
	'1-departure',
	'flightdeck-overview',
	'case-1',
	'case-3'
];
/** Carrier checklists shown next to carrier landings. */
const CARRIER_LAUNCH_REFS = [
	'reference-card',
	'waveoff',
	'lso-guidance',
	'symbology',
	'case-1',
	'case-3'
];

function catobarStartup(ac: string, forName: string): ChecklistItem {
	return {
		type: 'aircraft',
		name: 'Startup',
		file: 'startup',
		for: forName,
		related: { [ac]: ['takeoff-runway', 'takeoff-CATOBAR'] },
		showGlobal: true,
		showEmergencies: false
	};
}

/** Takeoff/landing group for aircraft that operate from carriers. */
function catobarChecklists(ac: string, forName: string): ChecklistItem[] {
	return [
		{
			type: 'aircraft',
			name: 'Takeoff (RWY)',
			file: 'takeoff-runway',
			for: forName,
			related: { [ac]: ['landing-runway', 'landing-CATOBAR-preface'] },
			showGlobal: true,
			showEmergencies: true
		},
		{
			type: 'aircraft',
			name: 'Landing (RWY)',
			file: 'landing-runway',
			for: forName,
			showGlobal: true,
			showEmergencies: true
		},
		{
			type: 'aircraft',
			name: 'Takeoff (CARRIER)',
			file: 'takeoff-CATOBAR',
			for: forName,
			related: {
				carrier: CARRIER_DEPARTURE_REFS,
				[ac]: ['landing-runway', 'landing-CATOBAR-preface']
			},
			showGlobal: true,
			showEmergencies: true
		},
		{
			type: 'page',
			name: 'Landing (CARRIER)',
			file: 'landing-CATOBAR-preface',
			for: forName,
			related: {
				[ac]: ['landing-CATOBAR'],
				carrier: CARRIER_LAUNCH_REFS
			},
			showGlobal: true,
			showEmergencies: false
		},
		{
			type: 'aircraft',
			name: 'Carrier Landing',
			file: 'landing-CATOBAR',
			for: forName,
			related: { carrier: CARRIER_LAUNCH_REFS },
			showGlobal: false,
			showEmergencies: true
		}
	];
}

function weaponChecklists(
	ac: string,
	forName: string,
	weaponsType: 'aircraft' | 'page',
	weaponsExtra: string[] = []
): ChecklistItem[] {
	return [
		{
			type: weaponsType,
			name: 'Weapons',
			file: 'weapons',
			for: forName,
			related: { [ac]: ['missiles', 'bombs', ...weaponsExtra] },
			showGlobal: true,
			showEmergencies: true
		},
		{
			type: 'aircraft',
			name: 'Missiles',
			file: 'missiles',
			for: forName,
			related: { [ac]: ['bombs', 'weapons'] },
			showGlobal: false,
			showEmergencies: true
		},
		{
			type: 'aircraft',
			name: 'Bombs',
			file: 'bombs',
			for: forName,
			related: { [ac]: ['missiles', 'weapons'], global: ['bombing'] },
			showGlobal: false,
			showEmergencies: true
		}
	];
}

/** Startup/takeoff/landing trio for runway-only aircraft. */
function runwayChecklists(ac: string, forName: string): ChecklistItem[] {
	return [
		{
			type: 'aircraft',
			name: 'Startup',
			file: 'startup',
			for: forName,
			related: { [ac]: ['takeoff-runway'] },
			showGlobal: true,
			showEmergencies: false
		},
		{
			type: 'aircraft',
			name: 'Takeoff (RWY)',
			file: 'takeoff-runway',
			for: forName,
			related: { [ac]: ['landing-runway'] },
			showGlobal: true,
			showEmergencies: true
		},
		{
			type: 'aircraft',
			name: 'Landing (RWY)',
			file: 'landing-runway',
			for: forName,
			showGlobal: true,
			showEmergencies: true
		}
	];
}

const STANDARD_EMERGENCIES: [string, string][] = [
	['Engine Failure', 'enginefailure'],
	['Missile Impact', 'missileimpact'],
	['Flight Controls Failure', 'flightcontrolfailure']
];

function emergencySet(
	ac: string,
	forName: string,
	related: string[],
	items: [string, string][] = STANDARD_EMERGENCIES
): EmergencyChecklists {
	return {
		aircraft: ac,
		checklists: items.map(([name, file]): EmergencyChecklist => ({
			type: 'emergency',
			name: name,
			file: file,
			for: forName,
			related: related
		}))
	};
}

export const checklistStruct = [
	{
		aircraft: 'f45a',
		name: 'F-45A Ghost',
		type: 'aircraft',
		checklists: [
			{
				type: 'aircraft',
				name: 'Startup',
				file: 'startup',
				for: 'F-45A',
				related: { f45a: ['takeoff-runway', 'takeoff-CATOBAR', 'takeoff-short', 'vcap'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Takeoff (RWY)',
				file: 'takeoff-runway',
				for: 'F-45A',
				related: { f45a: ['landing-runway', 'landing-CATOBAR-preface', 'landing-vtol', 'vcap'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (RWY)',
				file: 'landing-runway',
				for: 'F-45A',
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Takeoff (CARRIER)',
				file: 'takeoff-CATOBAR',
				for: 'F-45A',
				related: {
					carrier: CARRIER_DEPARTURE_REFS,
					f45a: ['landing-runway', 'landing-CATOBAR-preface', 'landing-vtol', 'vcap']
				},
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'page',
				name: 'Landing (CARRIER)',
				file: 'landing-CATOBAR-preface',
				for: 'F-45A',
				related: {
					f45a: ['landing-CATOBAR'],
					carrier: CARRIER_LAUNCH_REFS
				},
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Carrier Landing',
				file: 'landing-CATOBAR',
				for: 'F-45A',
				related: {
					carrier: CARRIER_LAUNCH_REFS
				},
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'page',
				name: 'V/STOL',
				file: 'svtol',
				for: 'F-45A',
				related: { f45a: ['takeoff-short', 'landing-vtol'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Short Takeoff',
				file: 'takeoff-short',
				for: 'F-45A',
				related: { f45a: ['landing-runway', 'landing-CATOBAR-preface', 'landing-vtol', 'vcap'] },
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Vertical Landing',
				file: 'landing-vtol',
				for: 'F-45A',
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'VCAP',
				file: 'vcap',
				for: 'F-45A',
				related: { f45a: ['landing-runway', 'landing-CATOBAR-preface', 'landing-vtol'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Weapons',
				file: 'weapons',
				for: 'F-45A',
				related: { f45a: ['missiles', 'bombs'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Missiles',
				file: 'missiles',
				for: 'F-45A',
				related: { f45a: ['bombs', 'weapons'] },
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Bombs',
				file: 'bombs',
				for: 'F-45A',
				related: { f45a: ['missiles', 'weapons'], global: ['bombing'] },
				showGlobal: false,
				showEmergencies: true
			}
		]
	},
	{
		aircraft: 'fa26b',
		name: 'F/A-26B Wasp',
		type: 'aircraft',
		checklists: [
			catobarStartup('fa26b', 'F/A-26B'),
			...catobarChecklists('fa26b', 'F/A-26B'),
			...weaponChecklists('fa26b', 'F/A-26B', 'page')
		]
	},
	{
		aircraft: 'ef24g',
		name: 'EF-24G Mischief',
		type: 'aircraft',
		checklists: [
			{
				type: 'aircraft',
				name: 'Startup',
				file: 'startup',
				for: 'EF-24G',
				related: { ef24g: ['wings', 'takeoff-runway', 'takeoff-CATOBAR'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Takeoff (RWY)',
				file: 'takeoff-runway',
				for: 'EF-24G',
				related: { ef24g: ['wings', 'landing-runway', 'landing-CATOBAR-preface'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (RWY)',
				file: 'landing-runway',
				for: 'EF-24G',
				related: { ef24g: ['wings'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Takeoff (CARRIER)',
				file: 'takeoff-CATOBAR',
				for: 'EF-24G',
				related: {
					carrier: CARRIER_DEPARTURE_REFS,
					ef24g: ['wings', 'landing-runway', 'landing-CATOBAR-preface']
				},
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'page',
				name: 'Landing (CARRIER)',
				file: 'landing-CATOBAR-preface',
				for: 'EF-24G',
				related: {
					ef24g: ['wings', 'landing-CATOBAR'],
					carrier: CARRIER_LAUNCH_REFS
				},
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Carrier Landing',
				file: 'landing-CATOBAR',
				for: 'EF-24G',
				related: {
					ef24g: ['wings'],
					carrier: CARRIER_LAUNCH_REFS
				},
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Swept Wings',
				file: 'wings',
				for: 'EF-24G',
				related: {
					ef24g: ['takeoff-runway', 'landing-runway', 'takeoff-CATOBAR', 'landing-CATOBAR']
				},
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Weapons',
				file: 'weapons',
				for: 'EF-24G',
				related: { ef24g: ['missiles', 'bombs'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Missiles',
				file: 'missiles',
				for: 'EF-24G',
				related: { ef24g: ['bombs', 'weapons'] },
				showGlobal: false,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Bombs',
				file: 'bombs',
				for: 'EF-24G',
				related: { ef24g: ['missiles', 'weapons'], global: ['bombing'] },
				showGlobal: false,
				showEmergencies: true
			}
		]
	},
	{
		aircraft: 'ah94',
		name: 'AH-94 Dragonfly',
		type: 'aircraft',
		checklists: [
			{
				type: 'aircraft',
				name: 'Startup (PIC)',
				file: 'startup-pic',
				for: 'AH-94',
				related: { ah94: ['startup-cpg', 'takeoff-vert', 'takeoff-rollhov'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Startup (CPG)',
				file: 'startup-cpg',
				for: 'AH-94',
				related: { ah94: ['startup-pic', 'takeoff-vert', 'takeoff-rollhov'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Takeoff (VERTICAL)',
				file: 'takeoff-vert',
				for: 'AH-94',
				related: { ah94: ['landing-vert', 'landing-rollhov'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (VERTICAL)',
				file: 'landing-vert',
				for: 'AH-94',
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Takeoff (ROLL/HOV)',
				file: 'takeoff-rollhov',
				for: 'AH-94',
				related: { ah94: ['landing-vert', 'landing-rollhov'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (ROLL/HOV)',
				file: 'landing-rollhov',
				for: 'AH-94',
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Weapons',
				file: 'weapons',
				for: 'AH-94',
				showGlobal: true,
				showEmergencies: true
			}
		]
	},
	{
		aircraft: 't55',
		name: 'T-55 Tyro',
		type: 'aircraft',
		checklists: [
			catobarStartup('t55', 'T-55'),
			...catobarChecklists('t55', 'T-55'),
			{
				type: 'page',
				name: 'Basic Ops',
				file: 'basic-page',
				for: 'T-55',
				related: { t55: ['basic-resp', 'basic-ops'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Responsibilities',
				file: 'basic-resp',
				for: 'T-55',
				related: { t55: ['basic-ops', 'basic-page'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Controls',
				file: 'basic-ops',
				for: 'T-55',
				related: { t55: ['basic-resp', 'basic-page'] },
				showGlobal: false,
				showEmergencies: false
			},
			...weaponChecklists('t55', 'T-55', 'aircraft', ['basic-resp'])
		]
	},
	{
		aircraft: 'carrier',
		name: 'Carrier Operations',
		type: 'global',
		checklists: [
			{
				type: 'global',
				name: 'Flight Deck Overview',
				file: 'flightdeck-overview',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-1', 'case-3'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'global',
				name: 'LSO Guidance',
				file: 'lso-guidance',
				for: 'carrier',
				related: { carrier: ['reference-card', 'waveoff', 'case-1', 'case-3'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'global',
				name: 'Carrier Landing Symbology',
				file: 'symbology',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-1', 'case-3'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'global',
				name: 'Wave Off',
				file: 'waveoff',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-1', 'case-3'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'global',
				name: 'Carrier Ops Reference Card',
				file: 'reference-card',
				for: 'carrier',
				related: { carrier: ['case-1', 'case-3'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'CASE 1 Ops',
				file: 'case-1',
				for: 'carrier',
				related: {
					carrier: ['1-departure', '1-marshal', '1-final', '1-waveoff', '1-touchdown']
				},
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'case-1',
				name: 'Departure',
				file: '1-departure',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-1'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-1',
				name: 'Marshal Stack Pattern',
				file: '1-marshal',
				for: 'carrier',
				related: { carrier: ['reference-card', '1-final', 'case-1'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-1',
				name: 'Final Approach',
				file: '1-final',
				for: 'carrier',
				related: { carrier: ['reference-card', '1-waveoff', '1-touchdown', 'case-1'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-1',
				name: 'Wave Off',
				file: '1-waveoff',
				for: 'carrier',
				related: { carrier: ['reference-card', 'waveoff', 'case-1'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-1',
				name: 'Touchdown',
				file: '1-touchdown',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-1'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'CASE 3 Ops',
				file: 'case-3',
				for: 'carrier',
				related: {
					carrier: [
						'3-kneeboard',
						'3-marshal',
						'3-final-standard',
						'3-final-bullseye',
						'3-final',
						'3-waveoff',
						'3-touchdown'
					]
				},
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Kneeboard',
				file: '3-kneeboard',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Marshal Stack Pattern',
				file: '3-marshal',
				for: 'carrier',
				related: {
					carrier: [
						'reference-card',
						'3-final-standard',
						'3-final-bullseye',
						'3-final',
						'3-waveoff',
						'3-touchdown',
						'case-3'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Needles/ICLS Approach',
				file: '3-final-standard',
				for: 'carrier',
				related: { carrier: ['reference-card', '3-waveoff', '3-final', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'No HSI/ICLS Fail Approach',
				file: '3-final-bullseye',
				for: 'carrier',
				related: { carrier: ['reference-card', '3-waveoff', '3-final', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Final Approach',
				file: '3-final',
				for: 'carrier',
				related: { carrier: ['reference-card', '3-waveoff', '3-touchdown', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Wave Off',
				file: '3-waveoff',
				for: 'carrier',
				related: { carrier: ['reference-card', 'waveoff', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'case-3',
				name: 'Touchdown',
				file: '3-touchdown',
				for: 'carrier',
				related: { carrier: ['reference-card', 'case-3'] },
				showGlobal: false,
				showEmergencies: false
			}
		]
	},
	{
		aircraft: 'global',
		name: 'Global',
		type: 'global',
		checklists: [
			{
				type: 'info',
				name: 'Audio Cues',
				file: 'audio-cues',
				for: 'global',
				related: { global: ['rwr'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'RWR',
				file: 'rwr',
				for: 'global',
				related: { global: ['audio-cues'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Countermeasures',
				file: 'cm',
				for: 'global',
				related: { global: ['chaff', 'flaring', 'pre-flaring'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Chaff',
				file: 'chaff',
				for: 'global',
				related: { global: ['flaring', 'pre-flaring'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Flaring',
				file: 'flaring',
				for: 'global',
				related: { global: ['chaff', 'pre-flaring'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Pre-Flaring',
				file: 'pre-flaring',
				for: 'global',
				related: { global: ['chaff', 'flaring'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Bombing',
				file: 'bombing',
				for: 'global',
				related: { global: ['unguided-bombs', 'gps-guided-bombs', 'laser-guided-bombs', 'gbu-53'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Unguided Bombs',
				file: 'unguided-bombs',
				for: 'global',
				related: { global: ['gps-guided-bombs', 'laser-guided-bombs', 'gbu-53'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'GPS Guided Bombs',
				file: 'gps-guided-bombs',
				for: 'global',
				related: { global: ['unguided-bombs', 'laser-guided-bombs', 'gbu-53'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Laser Guided Bombs',
				file: 'laser-guided-bombs',
				for: 'global',
				related: { global: ['unguided-bombs', 'gps-guided-bombs', 'gbu-53'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'GBU-53 Bomb',
				file: 'gbu-53',
				for: 'global',
				related: {
					global: ['unguided-bombs', 'gps-guided-bombs', 'laser-guided-bombs']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Missiles',
				file: 'missiles',
				for: 'global',
				related: { global: ['dynamic-launch-zone', 'aim-missiles', 'ag-missiles'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Dynamic Launch Zone',
				file: 'dynamic-launch-zone',
				for: 'global',
				related: { global: ['aim-missiles', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'AIM Missiles (AA)',
				file: 'aim-missiles',
				for: 'global',
				related: { global: ['sarh', 'irh', 'arh'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Semi-Active Radar Homing',
				file: 'sarh',
				for: 'global',
				related: { global: ['irh', 'arh', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Infrared Homing',
				file: 'irh',
				for: 'global',
				related: { global: ['aim-9x', 'airs-t', 'sarh', 'arh'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'AIM-9 Missiles',
				file: 'aim-9x',
				for: 'global',
				related: { global: ['airs-t', 'sarh', 'arh', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'AIRS-T',
				file: 'airs-t',
				for: 'global',
				related: { global: ['aim-9x', 'sarh', 'arh', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Active Radar Homing',
				file: 'arh',
				for: 'global',
				related: { global: ['aim-120x', 'aim-54', 'sarh', 'irh'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'AIM-120 Missiles',
				file: 'aim-120x',
				for: 'global',
				related: { global: ['aim-54', 'sarh', 'irh', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'AIM-54',
				file: 'aim-54',
				for: 'global',
				related: { global: ['aim-120x', 'sarh', 'irh', 'ag-missiles'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Air-to-Ground Missiles (AG)',
				file: 'ag-missiles',
				for: 'global',
				related: {
					global: [
						'gps-guided-missiles',
						'optically-guided-missiles',
						'laser-guided-missiles',
						'unguided-missiles',
						'anti-rad-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'GPS Guided Missiles',
				file: 'gps-guided-missiles',
				for: 'global',
				related: {
					global: [
						'optically-guided-missiles',
						'laser-guided-missiles',
						'unguided-missiles',
						'anti-rad-missiles',
						'aim-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Optically Guided Missiles',
				file: 'optically-guided-missiles',
				for: 'global',
				related: {
					global: [
						'gps-guided-missiles',
						'laser-guided-missiles',
						'unguided-missiles',
						'anti-rad-missiles',
						'aim-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Laser Guided Missiles',
				file: 'laser-guided-missiles',
				for: 'global',
				related: {
					global: [
						'gps-guided-missiles',
						'optically-guided-missiles',
						'unguided-missiles',
						'anti-rad-missiles',
						'aim-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Unguided Missiles',
				file: 'unguided-missiles',
				for: 'global',
				related: {
					global: [
						'gps-guided-missiles',
						'optically-guided-missiles',
						'laser-guided-missiles',
						'anti-rad-missiles',
						'aim-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Anti-Radiation',
				file: 'anti-rad-missiles',
				for: 'global',
				related: {
					global: [
						'gps-guided-missiles',
						'optically-guided-missiles',
						'laser-guided-missiles',
						'unguided-missiles',
						'aim-missiles'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Jamming',
				file: 'jamming',
				for: 'global',
				related: { global: ['ea', 'alq-245', 'adm-160j', 'fraz', 'xmit'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'Electronic Attack',
				file: 'ea',
				for: 'global',
				related: { global: ['noise', 'deception'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Noise',
				file: 'noise',
				for: 'global',
				related: { global: ['deception', 'jamming'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Deception',
				file: 'deception',
				for: 'global',
				related: { global: ['noise', 'jamming'] },
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'AN/ALQ-245',
				file: 'alq-245',
				for: 'global',
				related: {
					global: [
						'noise-effects',
						'drfm-effects',
						'sas-effects',
						'power-management',
						'alq-245-employment'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Employment',
				file: 'alq-245-employment',
				for: 'global',
				related: {
					global: ['noise-effects', 'drfm-effects', 'sas-effects', 'power-management', 'jamming']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Noise',
				file: 'noise-effects',
				for: 'global',
				related: {
					global: [
						'alq-245-employment',
						'drfm-effects',
						'sas-effects',
						'power-management',
						'jamming'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'DRFM',
				file: 'drfm-effects',
				for: 'global',
				related: {
					global: [
						'alq-245-employment',
						'noise-effects',
						'sas-effects',
						'power-management',
						'jamming'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'SAS',
				file: 'sas-effects',
				for: 'global',
				related: {
					global: [
						'alq-245-employment',
						'noise-effects',
						'drfm-effects',
						'power-management',
						'jamming'
					]
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Power Management',
				file: 'power-management',
				for: 'global',
				related: {
					global: ['alq-245-employment', 'noise-effects', 'drfm-effects', 'sas-effects', 'jamming']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'page',
				name: 'ADM-160J',
				file: 'adm-160j',
				for: 'global',
				related: {
					global: ['adm-160j-deployment', 'adm-160j-decoy', 'adm-160j-noise']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Employment',
				file: 'adm-160j-deployment',
				for: 'global',
				related: {
					global: ['adm-160j-decoy', 'adm-160j-noise']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Decoy Mode',
				file: 'adm-160j-decoy',
				for: 'global',
				related: {
					global: ['adm-160j-noise', 'adm-160j-deployment']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Noise Mode',
				file: 'adm-160j-noise',
				for: 'global',
				related: {
					global: ['adm-160j-decoy', 'adm-160j-deployment']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'FRAZ',
				file: 'fraz',
				for: 'global',
				related: {
					global: ['xmit', 'alq-245', 'adm-160j', 'jamming']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'XMIT',
				file: 'xmit',
				for: 'global',
				related: {
					global: ['fraz', 'alq-245', 'adm-160j', 'jamming']
				},
				showGlobal: false,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Basic Terminology',
				file: 'terminology',
				for: 'global',
				related: { global: ['advanced-terminology'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'info',
				name: 'Advanced Terminology',
				file: 'advanced-terminology',
				for: 'global',
				related: { global: ['terminology'] },
				showGlobal: true,
				showEmergencies: false
			}
		]
	},
	{
		aircraft: 'f22a',
		name: 'F-22A Raptor',
		type: 'moddedac',
		checklists: [...runwayChecklists('f22a', 'F-22A')]
	},
	{
		aircraft: 'su47m',
		name: 'SU-47M Berkut',
		type: 'moddedac',
		checklists: [
			catobarStartup('su47m', 'SU-47M'),
			...catobarChecklists('su47m', 'SU-47M'),
			...weaponChecklists('su47m', 'SU-47M', 'page')
		]
	},
	{
		aircraft: 'f16c',
		name: 'F-16C Viper',
		type: 'moddedac',
		checklists: [
			...runwayChecklists('f16c', 'F-16C'),
			...weaponChecklists('f16c', 'F-16C', 'aircraft')
		]
	},
	{
		aircraft: 'a10d',
		name: 'A-10D Warthog',
		type: 'moddedac',
		checklists: [
			...runwayChecklists('a10d', 'A-10D'),
			...weaponChecklists('a10d', 'A-10D', 'aircraft')
		]
	},
	{
		aircraft: 'ah6',
		name: 'AH-6 Little Bird',
		type: 'moddedac',
		checklists: [
			{
				type: 'aircraft',
				name: 'Startup (PIC)',
				file: 'startup-pic',
				for: 'AH-6',
				related: { ah6: ['startup-cpg', 'takeoff-vert', 'takeoff-hov', 'basic-resp'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Startup (CPG)',
				file: 'startup-cpg',
				for: 'AH-6',
				related: { ah6: ['startup-pic', 'takeoff-vert', 'takeoff-hov', 'basic-resp'] },
				showGlobal: true,
				showEmergencies: false
			},
			{
				type: 'aircraft',
				name: 'Takeoff (VERTICAL)',
				file: 'takeoff-vert',
				for: 'AH-6',
				related: { ah6: ['landing-vert', 'landing-hov'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (VERTICAL)',
				file: 'landing-vert',
				for: 'AH-6',
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Takeoff (HOVER)',
				file: 'takeoff-hov',
				for: 'AH-6',
				related: { ah6: ['landing-vert', 'landing-hov'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Landing (HOVER)',
				file: 'landing-hov',
				for: 'AH-6',
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Weapons',
				file: 'weapons',
				for: 'AH-6',
				related: { ah6: ['basic-resp'] },
				showGlobal: true,
				showEmergencies: true
			},
			{
				type: 'aircraft',
				name: 'Responsibilities',
				file: 'basic-resp',
				for: 'AH-6',
				related: { ah6: ['weapons'] },
				showGlobal: true,
				showEmergencies: false
			}
		]
	},
	{
		aircraft: 'f5e',
		name: 'F-5E Tiger III',
		type: 'moddedac',
		checklists: [...runwayChecklists('f5e', 'F-5E'), ...weaponChecklists('f5e', 'F-5E', 'aircraft')]
	},
	{
		aircraft: 'av8b',
		name: 'AV-8B Harrier II',
		type: 'moddedac',
		checklists: [
			...runwayChecklists('av8b', 'AV-8B'),
			...weaponChecklists('av8b', 'AV-8B', 'aircraft')
		]
	}
] satisfies AircraftChecklists[];

export const siteChecklistStruct = [
	{
		name: 'Credits',
		file: 'credits',
		related: ['licenses']
	},
	{
		name: 'Licenses',
		file: 'licenses',
		related: ['credits']
	}
] satisfies SiteItem[];

export const emergencyChecklistsStruct = [
	emergencySet('f45a', 'F-45A', ['landing-runway', 'landing-CATOBAR-preface', 'landing-vtol']),
	emergencySet('fa26b', 'F/A-26B', ['landing-runway', 'landing-CATOBAR-preface']),
	emergencySet('ef24g', 'EF-24G', ['landing-runway', 'landing-CATOBAR-preface']),
	emergencySet(
		'ah94',
		'AH-94',
		['landing-vert', 'landing-rollhov'],
		[
			['Single Engine Failure', 'singleenginefailure'],
			['Dual Engine Failure', 'dualenginefailure'],
			['Anti-Torque Failure', 'antitorque'],
			['Auto-Rotation', 'autorotation']
		]
	),
	emergencySet('t55', 'T-55', ['landing-runway', 'landing-CATOBAR-preface']),
	emergencySet('f22a', 'F-22A', ['landing-runway']),
	emergencySet('su47m', 'SU-47M', ['landing-runway', 'landing-CATOBAR-preface']),
	emergencySet('f16c', 'F-16C', ['landing-runway']),
	emergencySet(
		'a10d',
		'A-10D',
		['landing-runway'],
		[
			['Engine Failure', 'enginefailure'],
			['Engine/APU Fire', 'fire'],
			['Missile Impact', 'missileimpact'],
			['Flight Controls Failure', 'flightcontrolfailure']
		]
	),
	emergencySet(
		'ah6',
		'AH-6',
		['landing-vert', 'landing-hov'],
		[
			['Engine Failure', 'enginefailure'],
			['Anti-Torque Failure', 'antitorque'],
			['Auto-Rotation', 'autorotation']
		]
	),
	emergencySet('f5e', 'F-5E', ['landing-runway']),
	emergencySet('av8b', 'AV-8B', ['landing-runway'])
] satisfies EmergencyChecklists[];

export function getRelatedChecklistsByAircraftAndFile(aircraft: string, file: string) {
	const checklist = checklistStruct.find(
		(aircraftEntry) =>
			aircraftEntry.aircraft === aircraft &&
			aircraftEntry.checklists.some((checklist) => checklist.file === file)
	);

	if (!checklist?.checklists) return {};

	const relatedChecklist = checklist.checklists.find((chk) => chk.file === file);

	return relatedChecklist ? relatedChecklist.related : {};
}

export function getRelatedEmergencyChecklistsByAircraftAndFile(aircraft: string, file: string) {
	const checklist = emergencyChecklistsStruct.find(
		(aircraftEntry) =>
			aircraftEntry.aircraft === aircraft &&
			aircraftEntry.checklists.some((checklist) => checklist.file === file)
	);

	if (!checklist?.checklists) return {};

	const relatedChecklist = checklist.checklists.find((chk) => chk.file === file);

	return relatedChecklist ? relatedChecklist.related : {};
}

export function getRelatedChecklistsByFile(file: string) {
	const checklist = siteChecklistStruct.find((list) => list.file === file);
	const related = checklist?.related;

	return related ? related : {};
}

export function getPageName(type: string, file: string, aircraft?: string) {
	switch (true) {
		case type === 'site':
			{
				const siteList = siteChecklistStruct.find((checklist) => checklist.file === file);

				if (siteList) return siteList.name;
			}
			break;
		case type === 'aircraft':
			{
				const aircraftList = checklistStruct
					.find((checklist) => checklist.aircraft === aircraft)
					?.checklists.find((checklist) => checklist.file === file);

				if (aircraftList) return aircraftList.name;
			}
			break;
		case type === 'emergency':
			{
				const emergencyList = emergencyChecklistsStruct
					.find((checklist) => checklist.aircraft === aircraft)
					?.checklists.find((checklist) => checklist.file === file);

				if (emergencyList) return emergencyList.name;
			}
			break;
	}
}

export function getAircraftName(aircraft: string) {
	const aircraftList = checklistStruct.find((checklist) => checklist.aircraft === aircraft);
	return aircraftList?.name;
}

export function getAircraftType(aircraft: string) {
	const aircraftList = checklistStruct.find((checklist) => checklist.aircraft === aircraft);
	return aircraftList?.type;
}

export function getChecklistParams(file: string, aircraft: string) {
	const data = checklistStruct
		.find((planeData) => planeData.aircraft === aircraft)
		?.checklists.find((list) => list.file === file);

	if (data)
		return {
			showGlobal: data.showGlobal,
			showEmergencies: data.showEmergencies
		};
}

export function getSitePageName(file: string) {
	const pageName = siteChecklistStruct.find((page) => page.file === file)?.name;
	return pageName;
}

export function getAllAircraftNames() {
	const aircraftNames: { aircraft: string; name: string }[] = [];

	checklistStruct.forEach((plane) => {
		aircraftNames.push({
			aircraft: plane.aircraft,
			name: plane.name
		});
	});

	return aircraftNames;
}

export function getSitemapInfo() {
	const acOnlySlugs = getAircraftOnlySlugs();
	const acSlugs = getAircraftSlugs();
	const emergSlugs = getEmergencySlugs();
	const siteSlugs = getSiteSlugs();
	const pages: string[] = [];

	acOnlySlugs.forEach((slug) => {
		const ac = slug.aircraft;

		pages.push(`${ac}`);
	});

	acSlugs[0].forEach((slug) => {
		const ac = slug.aircraft;
		const file = slug.file;

		pages.push(`${ac}/${file}`);
	});

	acSlugs[1].forEach((slug) => {
		const ac = slug.aircraft;
		const file = slug.file;

		pages.push(`${ac}/case-1/${file}`);
	});

	acSlugs[2].forEach((slug) => {
		const ac = slug.aircraft;
		const file = slug.file;

		pages.push(`${ac}/case-3/${file}`);
	});

	emergSlugs.forEach((slug) => {
		const ac = slug.aircraft;
		const file = slug.file;

		pages.push(`${ac}/emergency/${file}`);
	});

	siteSlugs.forEach((slug) => {
		const file = slug.file;

		pages.push(`site/${file}`);
	});

	return pages;
}

export function getAircraftSlugs() {
	const aircraftSlugArr: { aircraft: string; file: string }[] = [];
	const caseOneSlugArr: { aircraft: string; file: string }[] = [];
	const caseThreeSlugArr: { aircraft: string; file: string }[] = [];

	checklistStruct.forEach((aircraft) => {
		for (let i = 0; i < aircraft.checklists.length; i++) {
			if (aircraft.checklists[i].type === 'case-1') {
				caseOneSlugArr.push({
					aircraft: aircraft.aircraft,
					file: aircraft.checklists[i].file
				});
			} else if (aircraft.checklists[i].type === 'case-3') {
				caseThreeSlugArr.push({
					aircraft: aircraft.aircraft,
					file: aircraft.checklists[i].file
				});
			} else {
				aircraftSlugArr.push({
					aircraft: aircraft.aircraft,
					file: aircraft.checklists[i].file
				});
			}
		}
	});

	return [aircraftSlugArr, caseOneSlugArr, caseThreeSlugArr];
}

export function getAircraftOnlySlugs() {
	const aircraftSlugArr: { aircraft: string }[] = [];

	checklistStruct.forEach((aircraft) => {
		aircraftSlugArr.push({ aircraft: aircraft.aircraft });
	});

	return aircraftSlugArr;
}

export function getEmergencySlugs() {
	const emergencySlugArr: { aircraft: string; file: string }[] = [];
	emergencyChecklistsStruct.forEach((aircraft) => {
		for (let i = 0; i < aircraft.checklists.length; i++) {
			emergencySlugArr.push({
				aircraft: aircraft.aircraft,
				file: aircraft.checklists[i].file
			});
		}
	});

	return emergencySlugArr;
}

export function getSiteSlugs() {
	const siteSlugArr: { file: string }[] = [];
	siteChecklistStruct.forEach((checklist) => {
		siteSlugArr.push({
			file: checklist.file
		});
	});

	return siteSlugArr;
}
