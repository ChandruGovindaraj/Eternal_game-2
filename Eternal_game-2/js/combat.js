/* ═══════════════════════════════════════════════════════
   COMBAT MODULE — Hit detection, damage, stage logic
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Combat = {
        currentStage: 1,
        stageCleared: false,
        gameOver: false,
        victory: false,
        stageTransitioning: false,

        init() {
            this.currentStage = 1;
            this.stageCleared = false;
            this.gameOver = false;
            this.victory = false;
        },

        update(dt) {
            const hero = window.game.hero;
            const creatures = window.game.creatures;
            const party = window.game.party;

            if (this.gameOver || this.victory || !hero.alive) return;

            const heroPos = hero.getPosition();
            const aliveEnemies = creatures.getAlive();

            // ─── Hero attacks enemies ───
            if (hero.attackCooldown > 0 && hero.attackCooldown < 0.45) {
                // Regular attack window
                aliveEnemies.forEach(enemy => {
                    const dist = heroPos.distanceTo(enemy.mesh ? enemy.mesh.position : new THREE.Vector3(999, 999, 999));
                    if (dist < 3) {
                        const dmg = hero.attack + hero.level * 2 + Math.floor(Math.random() * 5);
                        const killed = enemy.takeDamage(dmg);
                        this.showDamage(enemy.mesh ? enemy.mesh.position : heroPos, dmg, false);

                        if (killed) {
                            if (window.game.audio) window.game.audio.playEnemyDeath();
                            hero.gainXP(enemy.xpReward);
                            hero.gainPower(enemy.powerReward);
                            this.showDamage(heroPos, '+' + enemy.powerReward + ' PWR', false, 'heal');
                        }
                    }
                });
            }

            // Special power (E) hit check
            if (hero.specialCooldown > 2.5) {
                aliveEnemies.forEach(enemy => {
                    const dist = heroPos.distanceTo(enemy.mesh ? enemy.mesh.position : new THREE.Vector3(999, 999, 999));
                    if (dist < 6) {
                        const dmg = hero.attack * 3 + Math.floor(Math.random() * 10);
                        const killed = enemy.takeDamage(dmg);
                        this.showDamage(enemy.mesh ? enemy.mesh.position : heroPos, dmg, true);
                        if (killed) {
                            if (window.game.audio) window.game.audio.playEnemyDeath();
                            hero.gainXP(enemy.xpReward);
                            hero.gainPower(enemy.powerReward);
                        }
                    }
                });
            }

            // Soul Blast (Q) hit check
            if (hero.soulBlastCooldown > 7.5) {
                aliveEnemies.forEach(enemy => {
                    const dist = heroPos.distanceTo(enemy.mesh ? enemy.mesh.position : new THREE.Vector3(999, 999, 999));
                    if (dist < 10) {
                        const dmg = hero.attack * 6 + Math.floor(Math.random() * 20);
                        const killed = enemy.takeDamage(dmg);
                        this.showDamage(enemy.mesh ? enemy.mesh.position : heroPos, dmg, true);
                        if (killed) {
                            if (window.game.audio) window.game.audio.playEnemyDeath();
                            hero.gainXP(enemy.xpReward);
                            hero.gainPower(enemy.powerReward);
                        }
                    }
                });
            }

            // ─── Enemies attack hero ───
            aliveEnemies.forEach(enemy => {
                if (enemy.canAttack()) {
                    const dist = heroPos.distanceTo(enemy.mesh.position);
                    if (dist < enemy.attackRange) {
                        let dmg = enemy.performAttack();

                        // Soul drain check
                        const soulDmg = enemy.trySoulDrain(hero.level);
                        if (soulDmg > 0) {
                            hero.power = Math.max(0, hero.power - soulDmg);
                            this.showDamage(heroPos, '-' + soulDmg + ' SOUL', false, 'critical');
                        }

                        const actualDmg = hero.takeDamage(dmg);
                        this.showDamage(heroPos, actualDmg, false, hero.shielding ? 'heal' : '');

                        if (!hero.alive) {
                            this.gameOver = true;
                            setTimeout(() => window.game.onGameOver(), 2000);
                        }
                    }
                }
            });

            // ─── Party bots attack ───
            if (party && party.members) {
                party.members.forEach(bot => {
                    if (!bot.alive) return;
                    bot.attackTimer = (bot.attackTimer || 0) - dt;
                    if (bot.attackTimer <= 0) {
                        bot.attackTimer = 2;
                        // Find nearest enemy
                        let nearest = null;
                        let nearestDist = Infinity;
                        aliveEnemies.forEach(enemy => {
                            if (!enemy.mesh) return;
                            const d = bot.mesh.position.distanceTo(enemy.mesh.position);
                            if (d < nearestDist && d < 8) {
                                nearestDist = d;
                                nearest = enemy;
                            }
                        });
                        if (nearest) {
                            const dmg = bot.attack + Math.floor(Math.random() * 5);
                            const killed = nearest.takeDamage(dmg);
                            this.showDamage(nearest.mesh ? nearest.mesh.position : heroPos, dmg, false);
                            if (killed) {
                                if (window.game.audio) window.game.audio.playEnemyDeath();
                                hero.gainXP(Math.floor(nearest.xpReward / 3));
                                hero.gainPower(Math.floor(nearest.powerReward / 3));
                            }
                        }
                    }
                });
            }

            // ─── Stage progression ───
            this.checkStageProgress(creatures, hero);

            // ─── Update boss HUD ───
            const boss = creatures.getBoss();
            if (boss) {
                window.game.hud.showBossHP(boss.name, boss.hp / boss.maxHp);
            }
        },

        checkStageProgress(creatures, hero) {
            if (this.stageTransitioning) return;

            const aliveByStage = creatures.getAliveByStage(this.currentStage);
            const bossAlive = creatures.getBoss();

            if (this.currentStage === 1 && aliveByStage.length === 0) {
                this.advanceStage(2, creatures, hero);
            } else if (this.currentStage === 2 && aliveByStage.length === 0) {
                this.advanceStage(3, creatures, hero);
            } else if (this.currentStage === 3 && aliveByStage.length === 0 && !creatures.bossSpawned) {
                this.advanceStage(4, creatures, hero);
            } else if (this.currentStage === 4 && bossAlive && !bossAlive.alive) {
                this.victory = true;
                setTimeout(() => window.game.onVictory(), 3000);
            } else if (this.currentStage === 4 && creatures.bossSpawned && !bossAlive) {
                this.victory = true;
                setTimeout(() => window.game.onVictory(), 3000);
            }
        },

        advanceStage(nextStage, creatures, hero) {
            this.stageTransitioning = true;
            this.currentStage = nextStage;

            // Heal hero between stages
            hero.heal(Math.floor(hero.maxHp * 0.3));

            // Stage text
            const stageNames = {
                2: 'STAGE 2 — VOID WARDENS',
                3: 'STAGE 3 — THE THREE SERVANTS',
                4: 'FINAL STAGE — EREBUS, THE VOID TYRANT'
            };

            window.game.hud.showStageText(stageNames[nextStage] || 'STAGE ' + nextStage);

            setTimeout(() => {
                const scene = window.game.world.getScene();
                if (nextStage === 2) {
                    creatures.spawnStage2(scene, 8);
                } else if (nextStage === 3) {
                    creatures.spawnStage3(scene);
                } else if (nextStage === 4) {
                    creatures.spawnBoss(scene);
                    window.game.hud.showBossHud();
                }
                this.stageTransitioning = false;
            }, 2000);
        },

        showDamage(position, amount, isCritical, type) {
            const container = document.getElementById('damage-numbers');
            if (!container || !window.game.world) return;

            const camera = window.game.world.getCamera();
            if (!camera) return;

            // Project 3D position to screen
            const vec = position.clone();
            vec.y += 2;
            vec.project(camera);

            const x = (vec.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-vec.y * 0.5 + 0.5) * window.innerHeight;

            const el = document.createElement('div');
            el.className = 'damage-number' + (isCritical ? ' critical' : '') + (type === 'heal' ? ' heal' : '') + (type === 'critical' ? ' critical' : '');
            el.textContent = amount;
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            container.appendChild(el);

            setTimeout(() => el.remove(), 1000);
        },

        reset() {
            this.currentStage = 1;
            this.stageCleared = false;
            this.gameOver = false;
            this.victory = false;
            this.stageTransitioning = false;
        }
    };

    window.game = window.game || {};
    window.game.combat = Combat;
})();
