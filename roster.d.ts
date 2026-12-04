import { FighterDefinition } from './types.js';
export declare const FIGHTER_ROSTER: FighterDefinition[];
export declare const FIGHTER_MAP: Record<string, FighterDefinition>;
export declare function getFighterById(id: string): FighterDefinition;
