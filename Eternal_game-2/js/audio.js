/* ═══════════════════════════════════════════════════════
   AUDIO MODULE — Procedural Web Audio API Sound Effects
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    class AudioManager {
        constructor() {
            this.ctx = null;
            this.initialized = false;
            this.masterGain = null;
            this.enabled = true;
        }

        init() {
            if (this.initialized) return;
            try {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContext();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = 0.5; // Master volume
                this.masterGain.connect(this.ctx.destination);
                this.initialized = true;
                console.log("Audio System Initialized");
            } catch (e) {
                console.warn("Web Audio API not supported", e);
                this.enabled = false;
            }
        }

        // Resume context on user interaction (browser policy requirement)
        resume() {
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        playTone(freq, type, duration, vol = 1, slide = false) {
            if (!this.enabled || !this.ctx) return;
            this.resume();

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            if (slide) {
                osc.frequency.exponentialRampToValueAtTime(freq * 0.1, this.ctx.currentTime + duration);
            }

            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        }

        playNoise(duration, vol = 1) {
            if (!this.enabled || !this.ctx) return;
            this.resume();

            const bufferSize = this.ctx.sampleRate * duration;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1; // White noise
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            noise.start();
        }

        // --- Specific Sound Effects ---

        playUiClick() {
            this.playTone(600, 'sine', 0.1, 0.3);
            setTimeout(() => this.playTone(800, 'sine', 0.15, 0.3), 50);
        }

        playUiHover() {
            this.playTone(400, 'sine', 0.05, 0.1);
        }

        playError() {
            this.playTone(200, 'square', 0.2, 0.4, true);
        }

        playGatewayOpen() {
            if (!this.enabled || !this.ctx) return;
            this.resume();

            // Deep rising hum
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(50, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 3);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(200, this.ctx.currentTime);
            filter.frequency.linearRampToValueAtTime(2000, this.ctx.currentTime + 3);

            gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 2);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 4);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            osc.start();
            osc.stop(this.ctx.currentTime + 4);
        }

        playSwordSwing() {
            this.playNoise(0.15, 0.4);
            this.playTone(300, 'triangle', 0.15, 0.3, true);
        }

        playHit() {
            this.playNoise(0.2, 0.6);
            this.playTone(150, 'square', 0.2, 0.5, true);
        }

        playBlock() {
            this.playTone(800, 'sine', 0.1, 0.5);
            this.playTone(600, 'square', 0.15, 0.3, true);
        }

        playSoulBlast() {
            if (!this.enabled || !this.ctx) return;
            this.resume();

            // Laser/Blast sound
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.5);

            gain.gain.setValueAtTime(0.8, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.5);
        }

        playPowerUp() {
            this.playTone(400, 'sine', 0.1, 0.2);
            setTimeout(() => this.playTone(500, 'sine', 0.1, 0.2), 100);
            setTimeout(() => this.playTone(600, 'sine', 0.2, 0.3), 200);
        }

        playLevelUp() {
            this.playTone(523.25, 'sine', 0.2, 0.5); // C5
            setTimeout(() => this.playTone(659.25, 'sine', 0.2, 0.5), 150); // E5
            setTimeout(() => this.playTone(783.99, 'sine', 0.4, 0.5), 300); // G5
            setTimeout(() => this.playTone(1046.50, 'sine', 0.6, 0.6), 450); // C6
        }

        playEnemyDeath() {
            this.playNoise(0.4, 0.5);
            this.playTone(100, 'sawtooth', 0.4, 0.5, true);
        }
    }

    window.game = window.game || {};
    window.game.audio = new AudioManager();
})();
