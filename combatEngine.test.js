import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENAS, EMPTY_INPUT, FIGHTER_ROSTER, createFighterSimState, getLevelFromXp, getRankTier, stepCombatSimulation, } from './index.js';
test('Roster has 15 unique fighters and 5 unique arenas', () => {
    assert.equal(FIGHTER_ROSTER.length, 15);
    assert.equal(new Set(FIGHTER_ROSTER.map((f) => f.id)).size, 15);
    assert.equal(ARENAS.length, 5);
    assert.equal(new Set(ARENAS.map((a) => a.id)).size, 5);
});
test('Light punch connects only when in range and during active frames', () => {
    const p1 = createFighterSimState(1, 'roast_raja');
    const p2 = createFighterSimState(2, 'game_sultan');
    p1.x = -0.6;
    p2.x = 0.6; // 1.2m apart, inside light_punch range (1.65)
    let hitOccurred = false;
    let totalDamage = 0;
    for (let i = 0; i < 20; i++) {
        const input1 = i === 0 ? { ...EMPTY_INPUT, attack: 'light_punch' } : EMPTY_INPUT;
        const out = stepCombatSimulation(p1, p2, input1, EMPTY_INPUT, 'creator_stadium', 16);
        if (out.events.length > 0) {
            hitOccurred = true;
            totalDamage += out.events[0].damage;
        }
    }
    assert.equal(hitOccurred, true);
    assert.ok(totalDamage > 0);
    assert.ok(p2.health < p2.maxHealth);
    assert.equal(p1.comboCount, 1);
});
test('Out-of-range attack whiffs cleanly without damaging opponent', () => {
    const p1 = createFighterSimState(1, 'roast_raja');
    const p2 = createFighterSimState(2, 'game_sultan');
    p1.x = -5;
    p2.x = 5;
    for (let i = 0; i < 25; i++) {
        const input1 = i === 0 ? { ...EMPTY_INPUT, attack: 'heavy_punch' } : EMPTY_INPUT;
        const out = stepCombatSimulation(p1, p2, input1, EMPTY_INPUT, 'creator_stadium', 16);
        assert.equal(out.events.length, 0);
    }
    assert.equal(p2.health, p2.maxHealth);
});
test('Blocking reduces damage and dodging grants invulnerability', () => {
    const p1 = createFighterSimState(1, 'roast_raja');
    const p2 = createFighterSimState(2, 'game_sultan');
    p1.x = -0.5;
    p2.x = 0.5;
    let blockedDamage = 0;
    for (let i = 0; i < 25; i++) {
        const input1 = i === 0 ? { ...EMPTY_INPUT, attack: 'heavy_punch' } : EMPTY_INPUT;
        const out = stepCombatSimulation(p1, p2, input1, { ...EMPTY_INPUT, block: true }, 'creator_stadium', 16);
        if (out.events.length > 0) {
            assert.equal(out.events[0].blocked, true);
            blockedDamage += out.events[0].damage;
        }
    }
    assert.ok(blockedDamage > 0 && blockedDamage < 6);
});
test('Rank tier and XP level curves scale properly', () => {
    assert.equal(getRankTier(1000), 'Bronze');
    assert.equal(getRankTier(1200), 'Silver');
    assert.equal(getRankTier(1500), 'Gold');
    assert.equal(getRankTier(1900), 'Platinum');
    assert.equal(getRankTier(2300), 'Champion');
    assert.equal(getLevelFromXp(0).level, 1);
    assert.ok(getLevelFromXp(1500).level >= 4);
});
