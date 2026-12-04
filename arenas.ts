import { ArenaDefinition } from './types.js';

export const ARENAS: ArenaDefinition[] = [
  {
    id: 'creator_stadium',
    name: 'Creator Stadium',
    subtitle: 'Sold-Out FanCon Main Stage',
    description:
      'A roaring 50,000-seat esports amphitheater bathed in crimson and gold spotlights with towering jumbotrons and confetti lasers.',
    skyColor: '#0b0d1a',
    fogColor: '#13162a',
    floorColor: '#1b2038',
    ringBorderColor: '#ff2e55',
    accentColor: '#ff2e55',
    secondaryGlowColor: '#ffbe0b',
    stageHalfWidth: 7.5,
    stageHalfDepth: 4.5,
    musicBpm: 128,
    musicMood: 'hype',
    crowdDensity: 1,
    environmentType: 'stadium',
  },
  {
    id: 'streaming_studio',
    name: 'Streaming Studio',
    subtitle: 'RGB Soundproof Flagship Set',
    description:
      'An ultra-clean creator broadcast studio with acoustic foam walls, neon ring lights, floating camera rigs, and glass broadcast desks.',
    skyColor: '#100c20',
    fogColor: '#191133',
    floorColor: '#1a182b',
    ringBorderColor: '#7b2cbf',
    accentColor: '#a855f7',
    secondaryGlowColor: '#00f5d4',
    stageHalfWidth: 7.0,
    stageHalfDepth: 4.2,
    musicBpm: 120,
    musicMood: 'synth',
    crowdDensity: 0.25,
    environmentType: 'studio',
  },
  {
    id: 'city_rooftop',
    name: 'City Rooftop',
    subtitle: 'Midnight Helipad Skyline',
    description:
      'High above a glowing metropolis, fighters clash on an industrial skyscraper helipad ringed by searchlights and hovering drones.',
    skyColor: '#071224',
    fogColor: '#0d1d38',
    floorColor: '#232b38',
    ringBorderColor: '#38bdf8',
    accentColor: '#38bdf8',
    secondaryGlowColor: '#fb923c',
    stageHalfWidth: 7.2,
    stageHalfDepth: 4.4,
    musicBpm: 132,
    musicMood: 'urban',
    crowdDensity: 0.15,
    environmentType: 'rooftop',
  },
  {
    id: 'cyber_city',
    name: 'Cyber City',
    subtitle: 'Neon Hologram District',
    description:
      'Rain-slicked futuristic overpass surrounded by towering holographic billboards, synthwave megastructures, and electric barriers.',
    skyColor: '#050814',
    fogColor: '#0c1029',
    floorColor: '#111626',
    ringBorderColor: '#00f5d4',
    accentColor: '#00f5d4',
    secondaryGlowColor: '#f72585',
    stageHalfWidth: 7.5,
    stageHalfDepth: 4.5,
    musicBpm: 138,
    musicMood: 'cyber',
    crowdDensity: 0.5,
    environmentType: 'cyber',
  },
  {
    id: 'championship_arena',
    name: 'Championship Arena',
    subtitle: 'World Creator Grand Finals',
    description:
      'The gilded colosseum of legends. Floating trophy monoliths, pyrotechnic pillars, and golden championship rings await the undisputed icon.',
    skyColor: '#120b09',
    fogColor: '#1e120d',
    floorColor: '#1e1916',
    ringBorderColor: '#fbbf24',
    accentColor: '#fbbf24',
    secondaryGlowColor: '#ef4444',
    stageHalfWidth: 8.0,
    stageHalfDepth: 4.8,
    musicBpm: 142,
    musicMood: 'epic',
    crowdDensity: 1,
    environmentType: 'championship',
  },
];

export const ARENA_MAP: Record<string, ArenaDefinition> = Object.fromEntries(
  ARENAS.map((arena) => [arena.id, arena])
);

export function getArenaById(id: string): ArenaDefinition {
  return ARENA_MAP[id] ?? ARENAS[0];
}
