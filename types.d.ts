export type GameMode = 'quick' | 'friends' | 'career' | 'tournament' | 'ranked';
export type RankTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Champion';
export type AIDifficulty = 'rookie' | 'pro' | 'legend';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type FighterActionState = 'idle' | 'walk' | 'run' | 'jump' | 'light_punch' | 'heavy_punch' | 'kick' | 'block' | 'dodge' | 'hit' | 'knockdown' | 'special' | 'ultimate' | 'victory' | 'defeat';
export type AttackMoveKey = 'light_punch' | 'heavy_punch' | 'kick' | 'special' | 'ultimate';
export interface MoveFrameData {
    startupMs: number;
    activeMs: number;
    recoveryMs: number;
    damage: number;
    staminaCost: number;
    meterGain: number;
    meterCost: number;
    range: number;
    hitboxRadius: number;
    knockback: number;
    hitstunMs: number;
    causesKnockdown: boolean;
    lungeSpeed: number;
}
export interface FighterStats {
    attack: number;
    defence: number;
    speed: number;
    power: number;
    maxHealth: number;
    maxStamina: number;
}
export type HairStyle = 'spiky' | 'crown' | 'headphones' | 'visor' | 'pompadour' | 'goggles' | 'bandana' | 'hood' | 'mohawk' | 'slick' | 'cap' | 'afro' | 'crew' | 'beanie' | 'rockstar';
export type PropType = 'mic' | 'controller' | 'headset' | 'tablet' | 'camera' | 'flask' | 'trophy' | 'cloak' | 'gauntlet' | 'thruster' | 'pixel_blade' | 'megaphone' | 'dumbbell' | 'compass' | 'guitar';
export interface FighterVisualProfile {
    heightScale: number;
    torsoWidth: number;
    shoulderScale: number;
    headScale: number;
    skinTone: string;
    hairStyle: HairStyle;
    hairColor: string;
    outfitPrimary: string;
    outfitSecondary: string;
    accentColor: string;
    propType: PropType;
    glbUrl?: string;
    placeholderNote: string;
}
export interface UnlockRequirement {
    type: 'starter' | 'coins' | 'career_stage' | 'level' | 'wins';
    value: number;
    label: string;
}
export interface AbilityDescriptor {
    name: string;
    description: string;
    fxColor: string;
    effectType: 'shockwave' | 'flurry' | 'projectile' | 'slam' | 'dash_strike';
}
export interface FighterDefinition {
    id: string;
    name: string;
    tagline: string;
    archetype: string;
    fightingStyle: string;
    personality: string;
    description: string;
    stats: FighterStats;
    specialAbility: AbilityDescriptor;
    ultimateAbility: AbilityDescriptor;
    moves: Record<AttackMoveKey, MoveFrameData>;
    voiceLines: {
        intro: string;
        special: string;
        victory: string;
        defeat: string;
    };
    unlockRequirement: UnlockRequirement;
    visual: FighterVisualProfile;
}
export interface ArenaDefinition {
    id: string;
    name: string;
    subtitle: string;
    description: string;
    skyColor: string;
    fogColor: string;
    floorColor: string;
    ringBorderColor: string;
    accentColor: string;
    secondaryGlowColor: string;
    stageHalfWidth: number;
    stageHalfDepth: number;
    musicBpm: number;
    musicMood: 'hype' | 'synth' | 'urban' | 'cyber' | 'epic';
    crowdDensity: number;
    environmentType: 'stadium' | 'studio' | 'rooftop' | 'cyber' | 'championship';
}
export interface CombatInput {
    moveX: number;
    moveZ: number;
    run: boolean;
    jump: boolean;
    block: boolean;
    dodge: boolean;
    attack: AttackMoveKey | null;
}
export interface FighterSimState {
    slot: 1 | 2;
    fighterId: string;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    facing: 1 | -1;
    health: number;
    maxHealth: number;
    stamina: number;
    maxStamina: number;
    specialMeter: number;
    state: FighterActionState;
    stateElapsedMs: number;
    stateDurationMs: number;
    activeAttack: AttackMoveKey | null;
    attackHasHit: boolean;
    comboCount: number;
    comboResetMs: number;
    invulnerableMs: number;
    cooldowns: Record<AttackMoveKey, number>;
    roundsWon: number;
    lastHitBy: AttackMoveKey | null;
}
export interface CombatHitEvent {
    attackerSlot: 1 | 2;
    defenderSlot: 1 | 2;
    move: AttackMoveKey;
    damage: number;
    blocked: boolean;
    knockdown: boolean;
    comboCount: number;
    impactX: number;
    impactY: number;
    impactZ: number;
}
export interface CombatTickOutput {
    events: CombatHitEvent[];
    roundEnded: boolean;
    roundWinnerSlot: 1 | 2 | null;
}
export interface MatchConfig {
    mode: GameMode;
    arenaId: string;
    p1FighterId: string;
    p2FighterId: string;
    aiDifficulty?: AIDifficulty;
    roundTimeSeconds: number;
    bestOfRounds: number;
    careerStage?: number;
    tournamentId?: string;
}
export interface PlayerStats {
    xp: number;
    level: number;
    coins: number;
    rankPoints: number;
    rankTier: RankTier;
    matchesPlayed: number;
    wins: number;
    losses: number;
    winStreak: number;
    bestStreak: number;
    knockouts: number;
    careerStage: number;
    highestCombo: number;
    totalDamageDealt: number;
}
export interface UserProfile {
    id: string;
    username: string;
    email: string | null;
    isGuest: boolean;
    avatarId: string;
    title: string;
    stats: PlayerStats;
    unlockedFighters: string[];
    equippedItems: Record<string, string>;
    inventory: string[];
    achievements: Record<string, {
        progress: number;
        unlocked: boolean;
        unlockedAt?: string;
    }>;
    dailyMissions: Record<string, {
        progress: number;
        claimed: boolean;
    }>;
    createdAt: string;
}
export interface MatchHistoryRecord {
    id: string;
    mode: GameMode;
    arenaId: string;
    p1Username: string;
    p2Username: string;
    p1FighterId: string;
    p2FighterId: string;
    winnerSlot: 1 | 2;
    p1RoundsWon: number;
    p2RoundsWon: number;
    durationSeconds: number;
    xpAwarded: number;
    coinsAwarded: number;
    rankDelta: number;
    createdAt: string;
}
export interface AchievementDef {
    id: string;
    name: string;
    description: string;
    target: number;
    rewardCoins: number;
    rewardXp: number;
    icon: string;
}
export interface DailyMissionDef {
    id: string;
    name: string;
    description: string;
    target: number;
    rewardCoins: number;
    rewardXp: number;
}
export interface StoreItemDef {
    id: string;
    name: string;
    type: 'skin' | 'costume' | 'emote' | 'victory_anim';
    fighterId?: string;
    priceCoins: number;
    description: string;
    previewColor: string;
    cosmeticOnly: true;
}
export interface CareerStageDef {
    stage: number;
    title: string;
    opponentFighterId: string;
    arenaId: string;
    difficulty: AIDifficulty;
    rewardCoins: number;
    rewardXp: number;
    unlocksFighterId?: string;
}
export interface LeaderboardEntry {
    rank: number;
    userId: string;
    username: string;
    avatarId: string;
    title: string;
    level: number;
    rankPoints: number;
    rankTier: RankTier;
    wins: number;
    losses: number;
    bestStreak: number;
}
export interface TournamentMatchNode {
    id: string;
    round: number;
    p1Name: string;
    p1UserId: string | null;
    p1FighterId: string;
    p2Name: string;
    p2UserId: string | null;
    p2FighterId: string;
    winnerUserId: string | null;
    winnerName: string | null;
    completed: boolean;
}
export interface TournamentState {
    id: string;
    name: string;
    status: 'open' | 'active' | 'completed';
    maxPlayers: number;
    prizePoolCoins: number;
    arenaId: string;
    participants: Array<{
        userId: string;
        username: string;
        fighterId: string;
        isBot: boolean;
    }>;
    matches: TournamentMatchNode[];
    winnerName: string | null;
}
