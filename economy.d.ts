import { AchievementDef, CareerStageDef, DailyMissionDef, RankTier, StoreItemDef } from './types.js';
export declare const STARTER_FIGHTER_IDS: string[];
export declare function getRankTier(rankPoints: number): RankTier;
export declare function getLevelFromXp(xp: number): {
    level: number;
    currentLevelXp: number;
    nextLevelXp: number;
};
export declare const CAREER_STAGES: CareerStageDef[];
export declare const ACHIEVEMENTS: AchievementDef[];
export declare const DAILY_MISSIONS: DailyMissionDef[];
export declare const STORE_ITEMS: StoreItemDef[];
export declare const AVATAR_OPTIONS: {
    id: string;
    label: string;
    color: string;
}[];
