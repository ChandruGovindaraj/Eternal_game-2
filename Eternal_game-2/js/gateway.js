/* ═══════════════════════════════════════════════════════
   GATEWAY MODULE — Void portal between dimensions
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Gateway = {
        scene: null,
        camera: null,
        renderer: null,
        portal: null,
        particles: null,
        ring: null,
        flyingThrough: false,
        time: 0,

        init(canvas) {
            this.scene = new THREE.Scene();
            this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            this.camera.position.z = 8;

            this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.setClearColor(0x020208);

            this.createPortal();
            this.createParticles();
            this.createStars();

            window.addEventListener('resize', () => {
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            });
        },

        createPortal() {
            // Outer ring
            const ringGeo = new THREE.TorusGeometry(2.5, 0.15, 16, 100);
            const ringMat = new THREE.MeshBasicMaterial({
                color: 0xa29bfe,
                transparent: true,
                opacity: 0.8
            });
            this.ring = new THREE.Mesh(ringGeo, ringMat);
            this.scene.add(this.ring);

            // Inner ring glow
            const innerRingGeo = new THREE.TorusGeometry(2.2, 0.08, 16, 100);
            const innerRingMat = new THREE.MeshBasicMaterial({
                color: 0x6c5ce7,
                transparent: true,
                opacity: 0.5
            });
            const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
            this.scene.add(innerRing);
            this.innerRing = innerRing;

            // Portal center — swirling vortex disc
            const discGeo = new THREE.CircleGeometry(2.2, 64);
            const discMat = new THREE.MeshBasicMaterial({
                color: 0x1a1a3e,
                transparent: true,
                opacity: 0.6,
                side: THREE.DoubleSide
            });
            this.portalDisc = new THREE.Mesh(discGeo, discMat);
            this.scene.add(this.portalDisc);

            // Portal core glow
            const coreGeo = new THREE.SphereGeometry(0.5, 32, 32);
            const coreMat = new THREE.MeshBasicMaterial({
                color: 0xfdcb6e,
                transparent: true,
                opacity: 0.6
            });
            this.portalCore = new THREE.Mesh(coreGeo, coreMat);
            this.scene.add(this.portalCore);

            // Light rays
            for (let i = 0; i < 8; i++) {
                const rayGeo = new THREE.PlaneGeometry(0.05, 3);
                const rayMat = new THREE.MeshBasicMaterial({
                    color: 0xa29bfe,
                    transparent: true,
                    opacity: 0.3,
                    side: THREE.DoubleSide
                });
                const ray = new THREE.Mesh(rayGeo, rayMat);
                ray.rotation.z = (Math.PI * 2 / 8) * i;
                ray.position.z = 0.1;
                this.scene.add(ray);
            }
        },

        createParticles() {
            const count = 2000;
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            this.particleVelocities = [];

            for (let i = 0; i < count; i++) {
                const i3 = i * 3;
                const angle = Math.random() * Math.PI * 2;
                const radius = 2 + Math.random() * 5;
                const z = (Math.random() - 0.5) * 10;

                positions[i3] = Math.cos(angle) * radius;
                positions[i3 + 1] = Math.sin(angle) * radius;
                positions[i3 + 2] = z;

                // Gold-purple palette
                const t = Math.random();
                colors[i3] = 0.5 + t * 0.5;
                colors[i3 + 1] = 0.3 + t * 0.5;
                colors[i3 + 2] = 0.5 + (1 - t) * 0.5;

                this.particleVelocities.push({
                    angle,
                    radius,
                    speed: 0.5 + Math.random() * 1.5,
                    z,
                    drift: (Math.random() - 0.5) * 0.02
                });
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.06,
                vertexColors: true,
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            this.particles = new THREE.Points(geo, mat);
            this.scene.add(this.particles);
        },

        createStars() {
            const count = 1000;
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 100;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
                positions[i * 3 + 2] = -20 - Math.random() * 80;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.1,
                color: 0xffffff,
                transparent: true,
                opacity: 0.6,
                blending: THREE.AdditiveBlending
            });

            this.scene.add(new THREE.Points(geo, mat));
        },

        startOpening() {
            if (window.game.audio) window.game.audio.playGatewayOpen();
            this.flyingThrough = false;
            this.openProgress = 0;
            this.opening = true;
        },

        flyThrough() {
            this.flyingThrough = true;
            this.flyProgress = 0;
        },

        animate() {
            if (!document.getElementById('gateway-screen').classList.contains('active')) return;
            requestAnimationFrame(() => this.animate());

            this.time += 0.016;

            // Rotate portal elements
            if (this.ring) {
                this.ring.rotation.z += 0.005;
                this.ring.scale.setScalar(1 + Math.sin(this.time * 2) * 0.05);
            }
            if (this.innerRing) {
                this.innerRing.rotation.z -= 0.008;
            }
            if (this.portalCore) {
                this.portalCore.scale.setScalar(0.5 + Math.sin(this.time * 3) * 0.3);
                this.portalCore.material.opacity = 0.4 + Math.sin(this.time * 2) * 0.3;
            }

            // Animate particles spiraling inward
            if (this.particles) {
                const pos = this.particles.geometry.attributes.position;
                for (let i = 0; i < this.particleVelocities.length; i++) {
                    const v = this.particleVelocities[i];
                    v.angle += v.speed * 0.01;
                    const r = v.radius + Math.sin(this.time + i) * 0.5;
                    pos.array[i * 3] = Math.cos(v.angle) * r;
                    pos.array[i * 3 + 1] = Math.sin(v.angle) * r;
                    pos.array[i * 3 + 2] = v.z + Math.sin(this.time * 0.5 + i * 0.1) * 2;
                }
                pos.needsUpdate = true;
            }

            // Portal opening animation
            if (this.opening) {
                this.openProgress = Math.min(this.openProgress + 0.008, 1);
                const scale = 0.5 + this.openProgress * 0.5;
                if (this.portalDisc) {
                    this.portalDisc.scale.setScalar(scale);
                    this.portalDisc.material.opacity = 0.3 + this.openProgress * 0.5;
                }
                if (this.openProgress >= 1 && !this.flyingThrough) {
                    this.flyThrough();
                }
            }

            // Camera fly-through
            if (this.flyingThrough) {
                this.flyProgress += 0.006;
                this.camera.position.z = 8 - this.flyProgress * 20;
                this.camera.fov = 75 + this.flyProgress * 40;
                this.camera.updateProjectionMatrix();

                if (this.flyProgress >= 1) {
                    this.flyingThrough = false;
                    window.game.onGatewayComplete();
                }
            }

            this.renderer.render(this.scene, this.camera);
        },

        destroy() {
            if (this.renderer) this.renderer.dispose();
        }
    };

    window.game = window.game || {};
    window.game.gateway = Gateway;
})();
