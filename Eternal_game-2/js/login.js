/* ═══════════════════════════════════════════════════════
   LOGIN MODULE — Account creation & authentication
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Login = {
        mode: 'login', // 'login' or 'register'
        bgScene: null,
        bgCamera: null,
        bgRenderer: null,
        particles: [],

        init() {
            this.initBackground();
            this.animate();
        },

        // Animated starfield background for login page
        initBackground() {
            const canvas = document.getElementById('login-bg-canvas');
            this.bgScene = new THREE.Scene();
            this.bgCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            this.bgCamera.position.z = 5;

            this.bgRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
            this.bgRenderer.setSize(window.innerWidth, window.innerHeight);
            this.bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.bgRenderer.setClearColor(0x050510);

            // Create swirling particles
            const geo = new THREE.BufferGeometry();
            const count = 3000;
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            const sizes = new Float32Array(count);

            for (let i = 0; i < count; i++) {
                const i3 = i * 3;
                const radius = Math.random() * 15 + 2;
                const angle = Math.random() * Math.PI * 2;
                const y = (Math.random() - 0.5) * 20;

                positions[i3] = Math.cos(angle) * radius;
                positions[i3 + 1] = y;
                positions[i3 + 2] = Math.sin(angle) * radius;

                // Purple / cyan palette
                const mix = Math.random();
                colors[i3] = 0.3 + mix * 0.4;     // R
                colors[i3 + 1] = 0.2 + mix * 0.3; // G
                colors[i3 + 2] = 0.7 + mix * 0.3;  // B

                sizes[i] = Math.random() * 3 + 1;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

            const mat = new THREE.PointsMaterial({
                size: 0.08,
                vertexColors: true,
                transparent: true,
                opacity: 0.8,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            this.particleMesh = new THREE.Points(geo, mat);
            this.bgScene.add(this.particleMesh);

            // Central portal glow
            const glowGeo = new THREE.SphereGeometry(1.5, 32, 32);
            const glowMat = new THREE.MeshBasicMaterial({
                color: 0x6c5ce7,
                transparent: true,
                opacity: 0.15
            });
            this.portalGlow = new THREE.Mesh(glowGeo, glowMat);
            this.bgScene.add(this.portalGlow);

            window.addEventListener('resize', () => {
                this.bgCamera.aspect = window.innerWidth / window.innerHeight;
                this.bgCamera.updateProjectionMatrix();
                this.bgRenderer.setSize(window.innerWidth, window.innerHeight);
            });
        },

        animate() {
            if (!document.getElementById('login-screen').classList.contains('active')) return;

            requestAnimationFrame(() => this.animate());

            const time = Date.now() * 0.001;
            if (this.particleMesh) {
                this.particleMesh.rotation.y += 0.002;
                this.particleMesh.rotation.x = Math.sin(time * 0.3) * 0.1;
            }
            if (this.portalGlow) {
                this.portalGlow.scale.setScalar(1 + Math.sin(time * 2) * 0.2);
                this.portalGlow.material.opacity = 0.1 + Math.sin(time * 1.5) * 0.05;
            }
            this.bgRenderer.render(this.bgScene, this.bgCamera);
        },

        switchTab(tab) {
            if (window.game.audio) window.game.audio.playUiClick();
            this.mode = tab;
            document.getElementById('tab-login').classList.toggle('active', tab === 'login');
            document.getElementById('tab-register').classList.toggle('active', tab === 'register');
            document.getElementById('confirm-group').classList.toggle('hidden', tab === 'login');
            document.getElementById('auth-btn').querySelector('span').textContent =
                tab === 'login' ? 'ENTER THE VOID' : 'CREATE ACCOUNT';
            this.showMessage('', '');
        },

        handleAuth() {
            if (window.game.audio) window.game.audio.playUiClick();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !password) {
                if (window.game.audio) window.game.audio.playError();
                this.showMessage('Please fill in all fields.', 'error');
                return;
            }

            if (this.mode === 'register') {
                this.register(username, password);
            } else {
                this.login(username, password);
            }
        },

        register(username, password) {
            const confirmPwd = document.getElementById('confirm-password').value;
            if (password !== confirmPwd) {
                if (window.game.audio) window.game.audio.playError();
                this.showMessage('Passwords do not match.', 'error');
                return;
            }
            if (password.length < 4) {
                if (window.game.audio) window.game.audio.playError();
                this.showMessage('Password must be at least 4 characters.', 'error');
                return;
            }

            const accounts = JSON.parse(localStorage.getItem('eternal_accounts') || '{}');
            if (accounts[username]) {
                if (window.game.audio) window.game.audio.playError();
                this.showMessage('Username already exists.', 'error');
                return;
            }

            accounts[username] = { password: btoa(password), created: Date.now() };
            localStorage.setItem('eternal_accounts', JSON.stringify(accounts));

            if (window.game.audio) window.game.audio.playPowerUp();
            this.showMessage('Account created! Logging in...', 'success');

            setTimeout(() => this.enterGame(username), 1000);
        },

        login(username, password) {
            const accounts = JSON.parse(localStorage.getItem('eternal_accounts') || '{}');
            const account = accounts[username];

            if (!account || atob(account.password) !== password) {
                if (window.game.audio) window.game.audio.playError();
                this.showMessage('Invalid username or password.', 'error');
                return;
            }

            if (window.game.audio) window.game.audio.playPowerUp();
            this.showMessage('Welcome back, warrior.', 'success');
            setTimeout(() => this.enterGame(username), 800);
        },

        enterGame(username) {
            window.game.playerName = username;
            window.game.transition('login-screen', 'gateway-screen');
        },

        showMessage(text, type) {
            const el = document.getElementById('auth-message');
            el.textContent = text;
            el.className = 'auth-msg ' + (type || '');
        },

        destroy() {
            if (this.bgRenderer) {
                this.bgRenderer.dispose();
            }
        }
    };

    // Export
    window.game = window.game || {};
    window.game.login = Login;
})();
