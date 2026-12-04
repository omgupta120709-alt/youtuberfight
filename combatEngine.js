import { getArenaById } from './arenas.js';
import { getFighterById } from './roster.js';
export const GRAVITY = -26;
export const JUMP_VELOCITY = 9.4;
export const DODGE_DURATION_MS = 280;
export const DODGE_IFRAME_MS = 220;
export const DODGE_STAMINA_COST = 16;
export const KNOCKDOWN_DURATION_MS = 950;
export const WAKEUP_INVULN_MS = 450;
export const COMBO_WINDOW_MS = 1600;
export const FIGHTER_BODY_RADIUS = 0.52;
export const EMPTY_INPUT = {
    moveX: 0,
    moveZ: 0,
    run: false,
    jump: false,
    block: false,
    dodge: false,
    attack: null,
};
export function createFighterSimState(slot, fighterId, roundsWon = 0) {
    const def = getFighterById(fighterId);
    return {
        slot,
        fighterId: def.id,
        x: slot === 1 ? -3.2 : 3.2,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        facing: slot === 1 ? 1 : -1,
        health: def.stats.maxHealth,
        maxHealth: def.stats.maxHealth,
        stamina: def.stats.maxStamina,
        maxStamina: def.stats.maxStamina,
        specialMeter: 0,
        state: 'idle',
        stateElapsedMs: 0,
        stateDurationMs: 0,
        activeAttack: null,
        attackHasHit: false,
        comboCount: 0,
        comboResetMs: 0,
        invulnerableMs: 0,
        cooldowns: {
            light_punch: 0,
            heavy_punch: 0,
            kick: 0,
            special: 0,
            ultimate: 0,
        },
        roundsWon,
        lastHitBy: null,
    };
}
export function resetFighterForRound(fighter) {
    const def = getFighterById(fighter.fighterId);
    fighter.x = fighter.slot === 1 ? -3.2 : 3.2;
    fighter.y = 0;
    fighter.z = 0;
    fighter.vx = 0;
    fighter.vy = 0;
    fighter.vz = 0;
    fighter.facing = fighter.slot === 1 ? 1 : -1;
    fighter.health = def.stats.maxHealth;
    fighter.maxHealth = def.stats.maxHealth;
    fighter.stamina = def.stats.maxStamina;
    fighter.maxStamina = def.stats.maxStamina;
    fighter.state = 'idle';
    fighter.stateElapsedMs = 0;
    fighter.stateDurationMs = 0;
    fighter.activeAttack = null;
    fighter.attackHasHit = false;
    fighter.comboCount = 0;
    fighter.comboResetMs = 0;
    fighter.invulnerableMs = 0;
    fighter.lastHitBy = null;
    fighter.cooldowns = {
        light_punch: 0,
        heavy_punch: 0,
        kick: 0,
        special: 0,
        ultimate: 0,
    };
}
function isActionLocked(f) {
    return (f.state === 'light_punch' ||
        f.state === 'heavy_punch' ||
        f.state === 'kick' ||
        f.state === 'special' ||
        f.state === 'ultimate' ||
        f.state === 'dodge' ||
        f.state === 'hit' ||
        f.state === 'knockdown' ||
        f.state === 'victory' ||
        f.state === 'defeat');
}
function updateFighterPreTick(fighter, opponent, input, dtMs) {
    const def = getFighterById(fighter.fighterId);
    const dtSec = dtMs / 1000;
    // Cooldowns & timers
    Object.keys(fighter.cooldowns).forEach((k) => {
        fighter.cooldowns[k] = Math.max(0, fighter.cooldowns[k] - dtMs);
    });
    fighter.invulnerableMs = Math.max(0, fighter.invulnerableMs - dtMs);
    if (fighter.comboResetMs > 0) {
        fighter.comboResetMs = Math.max(0, fighter.comboResetMs - dtMs);
        if (fighter.comboResetMs === 0) {
            fighter.comboCount = 0;
        }
    }
    // Stamina regeneration when idle/walking/jumping
    if (fighter.state === 'idle' || fighter.state === 'walk' || fighter.state === 'jump') {
        const regenRate = 17 + (def.stats.speed / 100) * 5;
        fighter.stamina = Math.min(fighter.maxStamina, fighter.stamina + regenRate * dtSec);
    }
    else if (fighter.state === 'block') {
        fighter.stamina = Math.max(0, fighter.stamina - 4 * dtSec);
    }
    // Advance timed states
    if (isActionLocked(fighter) && fighter.state !== 'victory' && fighter.state !== 'defeat') {
        fighter.stateElapsedMs += dtMs;
        if (fighter.stateElapsedMs >= fighter.stateDurationMs) {
            if (fighter.state === 'knockdown') {
                fighter.invulnerableMs = WAKEUP_INVULN_MS;
            }
            fighter.state = fighter.y > 0.02 ? 'jump' : 'idle';
            fighter.stateElapsedMs = 0;
            fighter.stateDurationMs = 0;
            fighter.activeAttack = null;
            fighter.attackHasHit = false;
        }
    }
    // Auto-face opponent when not locked in attack/dodge/knockdown
    if (!isActionLocked(fighter)) {
        const dx = opponent.x - fighter.x;
        if (Math.abs(dx) > 0.08) {
            fighter.facing = dx >= 0 ? 1 : -1;
        }
    }
    // Process input when free
    if (!isActionLocked(fighter)) {
        // 1. Attack initiation
        if (input.attack) {
            const move = def.moves[input.attack];
            const hasCooldown = fighter.cooldowns[input.attack] > 0;
            const hasStamina = fighter.stamina >= move.staminaCost;
            const hasMeter = fighter.specialMeter >= move.meterCost;
            if (!hasCooldown && hasStamina && hasMeter) {
                fighter.stamina = Math.max(0, fighter.stamina - move.staminaCost);
                fighter.specialMeter = Math.max(0, fighter.specialMeter - move.meterCost);
                fighter.state = input.attack;
                fighter.activeAttack = input.attack;
                fighter.attackHasHit = false;
                fighter.stateElapsedMs = 0;
                fighter.stateDurationMs = move.startupMs + move.activeMs + move.recoveryMs;
                fighter.cooldowns[input.attack] =
                    input.attack === 'special' ? 900 : input.attack === 'ultimate' ? 1400 : 180;
                fighter.vx = fighter.facing * move.lungeSpeed;
                fighter.vz = 0;
                return;
            }
        }
        // 2. Dodge
        if (input.dodge && fighter.y <= 0.02 && fighter.stamina >= DODGE_STAMINA_COST) {
            fighter.stamina -= DODGE_STAMINA_COST;
            fighter.state = 'dodge';
            fighter.stateElapsedMs = 0;
            fighter.stateDurationMs = DODGE_DURATION_MS;
            fighter.invulnerableMs = DODGE_IFRAME_MS;
            const dirX = Math.abs(input.moveX) > 0.1 ? Math.sign(input.moveX) : -fighter.facing;
            const dirZ = Math.abs(input.moveZ) > 0.1 ? Math.sign(input.moveZ) : 0;
            fighter.vx = dirX * 9.5;
            fighter.vz = dirZ * 7.0;
            return;
        }
        // 3. Block
        if (input.block && fighter.y <= 0.02 && fighter.stamina > 3) {
            fighter.state = 'block';
            fighter.vx = 0;
            fighter.vz = 0;
            return;
        }
        // 4. Jump
        if (input.jump && fighter.y <= 0.02) {
            fighter.vy = JUMP_VELOCITY;
            fighter.y = 0.03;
            fighter.state = 'jump';
        }
        // 5. Movement
        const mag = Math.hypot(input.moveX, input.moveZ);
        const baseWalk = 3.5 + (def.stats.speed / 100) * 2.1;
        const isRunning = input.run && mag > 0.25 && fighter.stamina > 8;
        const speed = isRunning ? baseWalk * 1.48 : baseWalk;
        if (mag > 0.08) {
            const nx = input.moveX / Math.max(1, mag);
            const nz = input.moveZ / Math.max(1, mag);
            fighter.vx = nx * speed;
            fighter.vz = nz * speed * 0.84;
            if (isRunning && fighter.y <= 0.02) {
                fighter.stamina = Math.max(0, fighter.stamina - 9 * dtSec);
            }
            if (fighter.y <= 0.02) {
                fighter.state = isRunning ? 'run' : 'walk';
            }
        }
        else {
            fighter.vx *= 0.65;
            fighter.vz *= 0.65;
            if (fighter.y <= 0.02) {
                fighter.state = 'idle';
            }
        }
    }
    else {
        // Friction during locked states
        fighter.vx *= 0.86;
        fighter.vz *= 0.86;
    }
}
function integratePhysics(fighter, stageHalfWidth, stageHalfDepth, dtMs) {
    const dtSec = dtMs / 1000;
    fighter.x += fighter.vx * dtSec;
    fighter.z += fighter.vz * dtSec;
    if (fighter.y > 0 || fighter.vy > 0) {
        fighter.vy += GRAVITY * dtSec;
        fighter.y += fighter.vy * dtSec;
        if (fighter.y <= 0) {
            fighter.y = 0;
            fighter.vy = 0;
            if (fighter.state === 'jump') {
                fighter.state = 'idle';
            }
        }
    }
    fighter.x = Math.max(-stageHalfWidth, Math.min(stageHalfWidth, fighter.x));
    fighter.z = Math.max(-stageHalfDepth, Math.min(stageHalfDepth, fighter.z));
}
function resolveFighterSeparation(p1, p2, stageHalfWidth) {
    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    const dy = Math.abs(p2.y - p1.y);
    if (dy > 1.2)
        return;
    const minSep = FIGHTER_BODY_RADIUS * 2;
    const dist = Math.hypot(dx, dz);
    if (dist < minSep) {
        const push = (minSep - dist) * 0.5;
        const nx = dist > 0.001 ? dx / dist : p1.facing;
        const nz = dist > 0.001 ? dz / dist : 0;
        p1.x = Math.max(-stageHalfWidth, Math.min(stageHalfWidth, p1.x - nx * push));
        p2.x = Math.max(-stageHalfWidth, Math.min(stageHalfWidth, p2.x + nx * push));
        p1.z -= nz * push * 0.5;
        p2.z += nz * push * 0.5;
    }
}
function evaluateHitbox(attacker, defender) {
    if (!attacker.activeAttack || attacker.attackHasHit)
        return null;
    if (defender.invulnerableMs > 0 || defender.state === 'knockdown' || defender.health <= 0) {
        return null;
    }
    const atkDef = getFighterById(attacker.fighterId);
    const defDef = getFighterById(defender.fighterId);
    const move = atkDef.moves[attacker.activeAttack];
    // Active frame window check
    if (attacker.stateElapsedMs < move.startupMs ||
        attacker.stateElapsedMs > move.startupMs + move.activeMs) {
        return null;
    }
    // Compute world-space hitbox center in front of attacker
    const hitboxX = attacker.x + attacker.facing * (move.range * 0.65);
    const hitboxY = attacker.y + 1.05;
    const hitboxZ = attacker.z;
    const targetX = defender.x;
    const targetY = defender.y + 1.0;
    const targetZ = defender.z;
    const distXZ = Math.hypot(targetX - hitboxX, targetZ - hitboxZ);
    const distY = Math.abs(targetY - hitboxY);
    const effectiveRadius = move.hitboxRadius + FIGHTER_BODY_RADIUS;
    if (distXZ > effectiveRadius || distY > 1.35) {
        return null;
    }
    // Hit confirmed!
    attacker.attackHasHit = true;
    // Check frontal block
    const defenderFacingAttacker = (defender.facing === 1 && attacker.x >= defender.x - 0.25) ||
        (defender.facing === -1 && attacker.x <= defender.x + 0.25);
    const isBlocked = defender.state === 'block' &&
        defenderFacingAttacker &&
        attacker.activeAttack !== 'ultimate'; // Ultimates guard-crush!
    const defenceMitigation = 1 - (defDef.stats.defence - 50) * 0.0032; // ~0.84 to ~1.06
    const rawDamage = move.damage * Math.max(0.75, Math.min(1.12, defenceMitigation));
    const finalDamage = Math.max(1, Math.round(isBlocked ? rawDamage * 0.22 : rawDamage));
    defender.health = Math.max(0, defender.health - finalDamage);
    defender.lastHitBy = attacker.activeAttack;
    if (isBlocked) {
        defender.stamina = Math.max(0, defender.stamina - move.damage * 0.65);
        defender.vx = attacker.facing * move.knockback * 0.45;
        attacker.specialMeter = Math.min(100, attacker.specialMeter + Math.round(move.meterGain * 0.5));
        defender.specialMeter = Math.min(100, defender.specialMeter + 5);
    }
    else {
        attacker.comboCount += 1;
        attacker.comboResetMs = COMBO_WINDOW_MS;
        attacker.specialMeter = Math.min(100, attacker.specialMeter + move.meterGain);
        defender.specialMeter = Math.min(100, defender.specialMeter + 7);
        const causesKnockdown = move.causesKnockdown || defender.health <= 0;
        defender.state = causesKnockdown ? 'knockdown' : 'hit';
        defender.stateElapsedMs = 0;
        defender.stateDurationMs = causesKnockdown ? KNOCKDOWN_DURATION_MS : move.hitstunMs;
        defender.activeAttack = null;
        defender.attackHasHit = false;
        defender.vx = attacker.facing * move.knockback;
        if (causesKnockdown && defender.y <= 0.05) {
            defender.vy = 3.2;
        }
    }
    return {
        attackerSlot: attacker.slot,
        defenderSlot: defender.slot,
        move: attacker.activeAttack,
        damage: finalDamage,
        blocked: isBlocked,
        knockdown: !isBlocked && (move.causesKnockdown || defender.health <= 0),
        comboCount: attacker.comboCount,
        impactX: (attacker.x + defender.x) * 0.5,
        impactY: defender.y + 1.15,
        impactZ: (attacker.z + defender.z) * 0.5,
    };
}
export function stepCombatSimulation(p1, p2, p1Input, p2Input, arenaId, dtMs) {
    const arena = getArenaById(arenaId);
    const clampedDt = Math.min(50, Math.max(1, dtMs));
    updateFighterPreTick(p1, p2, p1Input, clampedDt);
    updateFighterPreTick(p2, p1, p2Input, clampedDt);
    integratePhysics(p1, arena.stageHalfWidth, arena.stageHalfDepth, clampedDt);
    integratePhysics(p2, arena.stageHalfWidth, arena.stageHalfDepth, clampedDt);
    resolveFighterSeparation(p1, p2, arena.stageHalfWidth);
    const events = [];
    const hit1 = evaluateHitbox(p1, p2);
    if (hit1)
        events.push(hit1);
    const hit2 = evaluateHitbox(p2, p1);
    if (hit2)
        events.push(hit2);
    let roundEnded = false;
    let roundWinnerSlot = null;
    if (p1.health <= 0 && p2.health <= 0) {
        roundEnded = true;
        roundWinnerSlot = p1.roundsWon >= p2.roundsWon ? 1 : 2;
    }
    else if (p2.health <= 0) {
        roundEnded = true;
        roundWinnerSlot = 1;
    }
    else if (p1.health <= 0) {
        roundEnded = true;
        roundWinnerSlot = 2;
    }
    return { events, roundEnded, roundWinnerSlot };
}
