/* ═══════════════════════════════════════════════════════
   HUD MODULE — Health, power, minimap, boss bar
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const HUD = {
        minimapCtx: null,

        init() {
            const minimapCanvas = document.getElementById('minimap-canvas');
            if (minimapCanvas) {
                this.minimapCtx = minimapCanvas.getContext('2d');
            }
        },

        update() {
            const hero = window.game.hero;
            const party = window.game.party;

            if (!hero) return;

            // Player name
            const nameEl = document.getElementById('hud-player-name');
            if (nameEl) nameEl.textContent = window.game.playerName || 'HERO';

            // Level
            const lvlEl = document.getElementById('hud-level');
            if (lvlEl) lvlEl.textContent = 'LV ' + hero.level;

            // HP bar
            const hpBar = document.getElementById('hud-hp-bar');
            if (hpBar) hpBar.style.width = Math.max(0, (hero.hp / hero.maxHp) * 100) + '%';

            // Power bar
            const pwrBar = document.getElementById('hud-power-bar');
            if (pwrBar) pwrBar.style.width = Math.max(0, (hero.power / hero.maxPower) * 100) + '%';

            // XP bar
            const xpBar = document.getElementById('hud-xp-bar');
            if (xpBar) xpBar.style.width = Math.max(0, (hero.xp / hero.xpToNext) * 100) + '%';

            // Party members
            this.updateParty(party);

            // Minimap
            this.updateMinimap();
        },

        updateParty(party) {
            const container = document.getElementById('party-members');
            if (!container || !party) return;

            container.innerHTML = '';
            party.members.forEach(bot => {
                const div = document.createElement('div');
                div.className = 'party-member';
                div.innerHTML = `
                    <span class="party-member-icon">${bot.emoji}</span>
                    <div class="party-member-info">
                        <div class="party-member-name">${bot.name} ${bot.alive ? '' : '(DOWN)'}</div>
                        <div class="party-member-hp">
                            <div class="bar hp-bar" style="width:${bot.alive ? Math.max(0, (bot.hp / bot.maxHp) * 100) : 0}%"></div>
                        </div>
                    </div>
                `;
                container.appendChild(div);
            });
        },

        updateMinimap() {
            if (!this.minimapCtx) return;
            const ctx = this.minimapCtx;
            const s = 150;
            const hero = window.game.hero;
            const creatures = window.game.creatures;

            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, s, s);

            // Grid
            ctx.strokeStyle = '#1a1a3e';
            ctx.lineWidth = 0.5;
            for (let i = 0; i < s; i += 15) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, s);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(0, i);
                ctx.lineTo(s, i);
                ctx.stroke();
            }

            const worldSize = 100;
            const scale = s / worldSize;
            const cx = s / 2;
            const cy = s / 2;

            // Enemies
            if (creatures) {
                creatures.getAlive().forEach(enemy => {
                    if (!enemy.mesh) return;
                    const ex = cx + enemy.mesh.position.x * scale;
                    const ey = cy + enemy.mesh.position.z * scale;
                    ctx.fillStyle = enemy.isBoss ? '#cc1111' : (enemy.stage === 3 ? '#aa2222' : (enemy.stage === 2 ? '#884444' : '#555577'));
                    const size = enemy.isBoss ? 4 : 2;
                    ctx.fillRect(ex - size / 2, ey - size / 2, size, size);
                });
            }

            // Party
            const party = window.game.party;
            if (party) {
                party.members.forEach(bot => {
                    if (!bot.alive || !bot.mesh) return;
                    const bx = cx + bot.mesh.position.x * scale;
                    const by = cy + bot.mesh.position.z * scale;
                    ctx.fillStyle = '#55efc4';
                    ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
                });
            }

            // Hero
            if (hero && hero.mesh) {
                const hx = cx + hero.mesh.position.x * scale;
                const hy = cy + hero.mesh.position.z * scale;
                ctx.fillStyle = '#00cec9';
                ctx.beginPath();
                ctx.arc(hx, hy, 3, 0, Math.PI * 2);
                ctx.fill();

                // Direction indicator
                ctx.strokeStyle = '#00cec9';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(hx, hy);
                const angle = hero.mesh.rotation.y;
                ctx.lineTo(hx + Math.sin(angle) * 8, hy - Math.cos(angle) * 8);
                ctx.stroke();
            }
        },

        showStageText(text) {
            const el = document.getElementById('stage-text');
            if (el) {
                el.textContent = text;
                el.parentElement.style.animation = 'none';
                el.parentElement.offsetHeight; // reflow
                el.parentElement.style.animation = 'floatIn 0.5s ease-out';
            }
        },

        showBossHud() {
            const el = document.getElementById('boss-hud');
            if (el) el.classList.remove('hidden');
        },

        hideBossHud() {
            const el = document.getElementById('boss-hud');
            if (el) el.classList.add('hidden');
        },

        showBossHP(name, ratio) {
            const nameEl = document.getElementById('boss-name');
            const barEl = document.getElementById('boss-hp-bar');
            if (nameEl) nameEl.textContent = name;
            if (barEl) barEl.style.width = Math.max(0, ratio * 100) + '%';
        }
    };

    window.game = window.game || {};
    window.game.hud = HUD;
})();
