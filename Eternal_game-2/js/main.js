/* ═══════════════════════════════════════════════════════
   MAIN MODULE — Game orchestrator, loop, state machine
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // Use the existing window.game directly (other modules already attached to it)
    window.game = window.game || {};
    const G = window.game;

    // State machine
    G.state = 'LOGIN';
    G.playerName = '';
    G.running = false;

    // ─── Screen transitions ───
    G.transition = function (fromId, toId) {
        const from = document.getElementById(fromId);
        const to = document.getElementById(toId);

        if (from) {
            from.style.transition = 'opacity 1s ease';
            from.style.opacity = '0';
            setTimeout(() => {
                from.classList.remove('active');
                from.style.opacity = '1';
            }, 1000);
        }

        setTimeout(() => {
            if (to) {
                to.classList.add('active');
                to.style.opacity = '0';
                to.style.transition = 'opacity 1s ease';
                setTimeout(() => { to.style.opacity = '1'; }, 50);
            }

            if (toId === 'gateway-screen') {
                G.state = 'GATEWAY';
                G.startGateway();
            } else if (toId === 'story-screen') {
                G.state = 'STORY';
                G.story.show();
            } else if (toId === 'game-screen') {
                G.state = 'WORLD';
                G.startWorld();
            } else if (toId === 'victory-screen') {
                G.state = 'VICTORY';
            }
        }, 800);
    };

    // ─── Gateway ───
    G.startGateway = function () {
        const canvas = document.getElementById('gateway-canvas');
        G.gateway.init(canvas);
        G.gateway.startOpening();
        G.gateway.animate();
    };

    G.onGatewayComplete = function () {
        G.transition('gateway-screen', 'story-screen');
    };

    // ─── Story ───
    G.onStoryComplete = function () {
        G.transition('story-screen', 'game-screen');
    };

    // ─── World / Combat ───
    G.startWorld = function () {
        const canvas = document.getElementById('game-canvas');

        try {
            console.log('Starting world...');
            console.log('Modules loaded:', {
                world: !!G.world,
                hero: !!G.hero,
                party: !!G.party,
                hud: !!G.hud,
                combat: !!G.combat,
                creatures: !!G.creatures
            });

            G.world.init(canvas);
            const scene = G.world.getScene();

            G.hero.init(scene);
            G.party.init(scene);
            G.hud.init();
            G.combat.init();

            // Spawn Stage 1 enemies
            if (G.creatures && G.creatures.spawnStage1) {
                G.creatures.spawnStage1(scene, 10);
            } else {
                console.error('Creatures module not loaded!');
            }

            G.hud.showStageText('STAGE 1 — SHADOW HORDE');

            G.running = true;
            G.gameLoop();
            console.log('World started successfully!');
        } catch (e) {
            console.error('startWorld error:', e);
        }
    };

    G.gameLoop = function () {
        if (!G.running) return;
        requestAnimationFrame(G.gameLoop);

        try {
            const dt = 1 / 60;

            G.world.update(dt);
            G.hero.update(dt, G.world.getCamera());
            G.party.update(dt, G.hero.getPosition());

            if (G.creatures) {
                G.creatures.updateAll(dt, G.hero.getPosition(), G.hero.level);
            }

            G.combat.update(dt);
            G.hud.update();
            G.world.render();
        } catch (e) {
            console.error('Game loop error:', e);
        }
    };

    // ─── Victory ───
    G.onVictory = function () {
        G.running = false;
        G.transition('game-screen', 'victory-screen');

        const msgEl = document.getElementById('victory-message');
        if (msgEl) {
            msgEl.innerHTML = `
                <p>The darkness has been vanquished.</p>
                <p>Every Void is now at peace. Harmony restored across all dimensions.</p>
                <p>But remember, warrior <strong>${G.playerName}</strong>...</p>
            `;
        }

        G.saveProgress();
    };

    // ─── Game Over ───
    G.onGameOver = function () {
        G.running = false;

        const titleEl = document.getElementById('victory-title');
        const msgEl = document.getElementById('victory-message');

        G.transition('game-screen', 'victory-screen');

        setTimeout(() => {
            if (titleEl) titleEl.textContent = 'FALLEN...';
            if (msgEl) {
                msgEl.innerHTML = `
                    <p>The darkness was too strong this time.</p>
                    <p>But a true warrior never gives up.</p>
                    <p class="highlight" style="color:#fdcb6e;font-weight:700;">"Aim for infinite. Never give up."</p>
                `;
            }
        }, 1200);
    };

    // ─── Restart ───
    G.restart = function () {
        if (G.creatures) G.creatures.reset();
        if (G.party) G.party.reset();
        if (G.hero) G.hero.reset();
        if (G.combat) G.combat.reset();
        if (G.hud) G.hud.hideBossHud();
        G.running = false;

        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('login-screen').classList.add('active');
        G.state = 'LOGIN';
        G.login.animate();
    };

    // ─── Save/Load ───
    G.saveProgress = function () {
        const data = {
            playerName: G.playerName,
            level: G.hero.level,
            xp: G.hero.xp,
            power: G.hero.power,
            stageReached: G.combat.currentStage,
            timestamp: Date.now()
        };
        localStorage.setItem('eternal_save_' + G.playerName, JSON.stringify(data));
    };

    G.loadProgress = function () {
        const data = localStorage.getItem('eternal_save_' + G.playerName);
        return data ? JSON.parse(data) : null;
    };

    // ─── Init on load ───
    window.addEventListener('DOMContentLoaded', () => {
        console.log('Game modules at DOMContentLoaded:', {
            login: !!G.login,
            gateway: !!G.gateway,
            story: !!G.story,
            world: !!G.world,
            creatures: !!G.creatures,
            hero: !!G.hero,
            combat: !!G.combat,
            party: !!G.party,
            hud: !!G.hud
        });

        // Add global UI hover sound effect
        let lastHoveredBtn = null;
        document.addEventListener('mouseover', (e) => {
            const btn = e.target.closest('button') || (e.target.classList && (e.target.classList.contains('tab-btn') || e.target.classList.contains('btn-primary')) ? e.target : null);
            if (btn) {
                if (btn !== lastHoveredBtn) {
                    if (window.game.audio) window.game.audio.playUiHover();
                    lastHoveredBtn = btn;
                }
            } else {
                lastHoveredBtn = null;
            }
        });

        G.login.init();
    });
})();
