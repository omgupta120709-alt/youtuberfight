export const STARTER_FIGHTER_IDS = ['roast_raja', 'game_sultan', 'trigger_boy'];
export function getRankTier(rankPoints) {
    if (rankPoints >= 2200)
        return 'Champion';
    if (rankPoints >= 1800)
        return 'Platinum';
    if (rankPoints >= 1450)
        return 'Gold';
    if (rankPoints >= 1150)
        return 'Silver';
    return 'Bronze';
}
export function getLevelFromXp(xp) {
    let level = 1;
    let remaining = Math.max(0, xp);
    let needed = 250;
    while (remaining >= needed) {
        remaining -= needed;
        level += 1;
        needed = Math.round(250 * Math.pow(1.22, level - 1));
    }
    return { level, currentLevelXp: remaining, nextLevelXp: needed };
}
export const CAREER_STAGES = [
    {
        stage: 1,
        title: 'Open Mic Qualifier',
        opponentFighterId: 'trigger_boy',
        arenaId: 'streaming_studio',
        difficulty: 'rookie',
        rewardCoins: 180,
        rewardXp: 150,
    },
    {
        stage: 2,
        title: 'Studio Gauntlet',
        opponentFighterId: 'tech_master',
        arenaId: 'streaming_studio',
        difficulty: 'rookie',
        rewardCoins: 240,
        rewardXp: 200,
        unlocksFighterId: 'tech_master',
    },
    {
        stage: 3,
        title: 'Spotlight Rooftop Clash',
        opponentFighterId: 'vlog_king',
        arenaId: 'city_rooftop',
        difficulty: 'rookie',
        rewardCoins: 280,
        rewardXp: 240,
        unlocksFighterId: 'vlog_king',
    },
    {
        stage: 4,
        title: 'Lab Meltdown',
        opponentFighterId: 'experiment_x',
        arenaId: 'cyber_city',
        difficulty: 'pro',
        rewardCoins: 350,
        rewardXp: 300,
        unlocksFighterId: 'experiment_x',
    },
    {
        stage: 5,
        title: 'Endurance Main Event',
        opponentFighterId: 'challenge_champ',
        arenaId: 'creator_stadium',
        difficulty: 'pro',
        rewardCoins: 400,
        rewardXp: 340,
        unlocksFighterId: 'challenge_champ',
    },
    {
        stage: 6,
        title: 'Shadow Protocol',
        opponentFighterId: 'mystery_man',
        arenaId: 'cyber_city',
        difficulty: 'pro',
        rewardCoins: 450,
        rewardXp: 380,
        unlocksFighterId: 'mystery_man',
    },
    {
        stage: 7,
        title: 'Heavyweight Wreckage',
        opponentFighterId: 'beast_mode',
        arenaId: 'creator_stadium',
        difficulty: 'pro',
        rewardCoins: 520,
        rewardXp: 440,
        unlocksFighterId: 'beast_mode',
    },
    {
        stage: 8,
        title: 'Velocity Trials',
        opponentFighterId: 'speed_legend',
        arenaId: 'city_rooftop',
        difficulty: 'pro',
        rewardCoins: 560,
        rewardXp: 480,
        unlocksFighterId: 'speed_legend',
    },
    {
        stage: 9,
        title: 'Comedy Roast Special',
        opponentFighterId: 'comedy_boss',
        arenaId: 'streaming_studio',
        difficulty: 'pro',
        rewardCoins: 600,
        rewardXp: 520,
        unlocksFighterId: 'comedy_boss',
    },
    {
        stage: 10,
        title: 'Arcade Boss Raid',
        opponentFighterId: 'pixel_pro',
        arenaId: 'cyber_city',
        difficulty: 'legend',
        rewardCoins: 700,
        rewardXp: 600,
        unlocksFighterId: 'pixel_pro',
    },
    {
        stage: 11,
        title: 'Skyline Expedition',
        opponentFighterId: 'travel_maverick',
        arenaId: 'city_rooftop',
        difficulty: 'legend',
        rewardCoins: 760,
        rewardXp: 650,
        unlocksFighterId: 'travel_maverick',
    },
    {
        stage: 12,
        title: 'Iron Championship',
        opponentFighterId: 'fitness_titan',
        arenaId: 'creator_stadium',
        difficulty: 'legend',
        rewardCoins: 820,
        rewardXp: 700,
        unlocksFighterId: 'fitness_titan',
    },
    {
        stage: 13,
        title: 'Sonic Rebellion',
        opponentFighterId: 'music_rebel',
        arenaId: 'championship_arena',
        difficulty: 'legend',
        rewardCoins: 950,
        rewardXp: 820,
        unlocksFighterId: 'music_rebel',
    },
    {
        stage: 14,
        title: 'Esports Crown Defense',
        opponentFighterId: 'game_sultan',
        arenaId: 'championship_arena',
        difficulty: 'legend',
        rewardCoins: 1100,
        rewardXp: 950,
    },
    {
        stage: 15,
        title: 'Grand Creator Finals',
        opponentFighterId: 'roast_raja',
        arenaId: 'championship_arena',
        difficulty: 'legend',
        rewardCoins: 1500,
        rewardXp: 1250,
    },
];
export const ACHIEVEMENTS = [
    {
        id: 'first_blood',
        name: 'First Viral KO',
        description: 'Win your very first match in any game mode.',
        target: 1,
        rewardCoins: 150,
        rewardXp: 100,
        icon: 'trophy',
    },
    {
        id: 'combo_master',
        name: 'Combo Streamer',
        description: 'Land a 5-hit combo or higher in a single fight.',
        target: 5,
        rewardCoins: 250,
        rewardXp: 180,
        icon: 'zap',
    },
    {
        id: 'career_climber',
        name: 'Studio Star',
        description: 'Clear Stage 5 in Career Mode.',
        target: 5,
        rewardCoins: 400,
        rewardXp: 300,
        icon: 'award',
    },
    {
        id: 'veteran_brawler',
        name: 'Arena Veteran',
        description: 'Win 10 total matches.',
        target: 10,
        rewardCoins: 600,
        rewardXp: 500,
        icon: 'shield',
    },
    {
        id: 'collector',
        name: 'Full Roster Creator',
        description: 'Unlock 8 different fighters.',
        target: 8,
        rewardCoins: 750,
        rewardXp: 650,
        icon: 'users',
    },
];
export const DAILY_MISSIONS = [
    {
        id: 'daily_play_2',
        name: 'Warm-Up Stream',
        description: 'Complete 2 matches in any mode today.',
        target: 2,
        rewardCoins: 160,
        rewardXp: 140,
    },
    {
        id: 'daily_win_1',
        name: 'Highlight Victory',
        description: 'Win 1 match today.',
        target: 1,
        rewardCoins: 200,
        rewardXp: 180,
    },
    {
        id: 'daily_ko_3',
        name: 'Knockout Reel',
        description: 'Score 3 round knockouts today.',
        target: 3,
        rewardCoins: 250,
        rewardXp: 220,
    },
];
export const STORE_ITEMS = [
    {
        id: 'skin_roast_gold',
        name: 'Roast Raja — 24K Gold Jacket',
        type: 'skin',
        fighterId: 'roast_raja',
        priceCoins: 350,
        description: 'Cosmetic golden championship jacket & metallic mic finish. Zero combat stat boost.',
        previewColor: '#fbbf24',
        cosmeticOnly: true,
    },
    {
        id: 'skin_sultan_cyber',
        name: 'Game Sultan — Neon Sovereign',
        type: 'skin',
        fighterId: 'game_sultan',
        priceCoins: 400,
        description: 'Electric cyan esports armor palette with glowing crown trim.',
        previewColor: '#00f5d4',
        cosmeticOnly: true,
    },
    {
        id: 'skin_trigger_crimson',
        name: 'Trigger Boy — Redline Overdrive',
        type: 'skin',
        fighterId: 'trigger_boy',
        priceCoins: 350,
        description: 'Crimson & carbon-fiber streaming hoodie with neon accents.',
        previewColor: '#ff2e55',
        cosmeticOnly: true,
    },
    {
        id: 'costume_arcade_aura',
        name: 'Creator Aura — Neon Halos',
        type: 'costume',
        priceCoins: 500,
        description: 'Cosmetic glowing ring aura visible around your fighter during intros.',
        previewColor: '#a855f7',
        cosmeticOnly: true,
    },
    {
        id: 'emote_mic_drop',
        name: 'Emote — Legendary Mic Drop',
        type: 'emote',
        priceCoins: 250,
        description: 'Showboat drop emote playable on the victory podium.',
        previewColor: '#f97316',
        cosmeticOnly: true,
    },
    {
        id: 'victory_fireworks',
        name: 'Victory Anim — Arena Pyro',
        type: 'victory_anim',
        priceCoins: 450,
        description: 'Triggers celebratory gold particle flares on match victory.',
        previewColor: '#eab308',
        cosmeticOnly: true,
    },
];
export const AVATAR_OPTIONS = [
    { id: 'avatar_roast', label: 'Roast Crown', color: '#ff2e55' },
    { id: 'avatar_sultan', label: 'Esports King', color: '#fbbf24' },
    { id: 'avatar_trigger', label: 'Neon Pulse', color: '#00f5d4' },
    { id: 'avatar_tech', label: 'Cyber Visor', color: '#38bdf8' },
    { id: 'avatar_beast', label: 'Titan Fury', color: '#ef4444' },
    { id: 'avatar_music', label: 'Rebel Chord', color: '#a855f7' },
];
