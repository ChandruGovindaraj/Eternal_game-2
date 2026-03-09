/* ═══════════════════════════════════════════════════════
   WORLD MODULE — 3D city environment & dimension rift
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const World = {
        scene: null,
        camera: null,
        renderer: null,
        clock: null,
        ground: null,
        buildings: [],
        rift: null,
        worldSize: 100,

        init(canvas) {
            this.clock = new THREE.Clock();
            this.scene = new THREE.Scene();
            this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.008);

            // Camera
            this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
            this.camera.position.set(0, 5, 15);

            // Renderer
            this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.setClearColor(0x050510);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            // Lighting
            this.setupLighting();

            // Ground
            this.createGround();

            // Buildings / city
            this.createCity();

            // Dimension rift in sky
            this.createRift();

            // Ambient particles
            this.createAmbientParticles();

            window.addEventListener('resize', () => {
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            });
        },

        setupLighting() {
            // Ambient
            const ambient = new THREE.AmbientLight(0x4444aa, 1.2);
            this.scene.add(ambient);

            // Directional (moon-like)
            const dirLight = new THREE.DirectionalLight(0x8877ff, 1.2);
            dirLight.position.set(20, 40, 20);
            dirLight.castShadow = true;
            dirLight.shadow.mapSize.width = 1024;
            dirLight.shadow.mapSize.height = 1024;
            dirLight.shadow.camera.near = 0.5;
            dirLight.shadow.camera.far = 100;
            dirLight.shadow.camera.left = -50;
            dirLight.shadow.camera.right = 50;
            dirLight.shadow.camera.top = 50;
            dirLight.shadow.camera.bottom = -50;
            this.scene.add(dirLight);

            // Rift glow (red ominous light from above)
            const riftLight = new THREE.PointLight(0xff4444, 1.5, 60);
            riftLight.position.set(0, 30, 0);
            this.scene.add(riftLight);
            this.riftLight = riftLight;

            // Hero spotlight
            const spotLight = new THREE.SpotLight(0x00cec9, 0.6, 30, Math.PI / 4);
            spotLight.position.set(0, 15, 0);
            this.scene.add(spotLight);
            this.heroSpotlight = spotLight;
        },

        createGround() {
            // Grid-style ground
            const size = this.worldSize;
            const groundGeo = new THREE.PlaneGeometry(size, size, 40, 40);
            const groundMat = new THREE.MeshStandardMaterial({
                color: 0x151530,
                metalness: 0.5,
                roughness: 0.6,
                wireframe: false
            });
            this.ground = new THREE.Mesh(groundGeo, groundMat);
            this.ground.rotation.x = -Math.PI / 2;
            this.ground.receiveShadow = true;
            this.scene.add(this.ground);

            // Grid lines
            const gridHelper = new THREE.GridHelper(size, 50, 0x1a1a3e, 0x111133);
            gridHelper.position.y = 0.01;
            this.scene.add(gridHelper);
        },

        createCity() {
            const colors = [0x1a1a3e, 0x151530, 0x0f0f2a, 0x12122e, 0x1e1e45];

            for (let i = 0; i < 60; i++) {
                const w = 2 + Math.random() * 4;
                const h = 3 + Math.random() * 15;
                const d = 2 + Math.random() * 4;

                const geo = new THREE.BoxGeometry(w, h, d);
                const mat = new THREE.MeshStandardMaterial({
                    color: colors[Math.floor(Math.random() * colors.length)],
                    metalness: 0.6,
                    roughness: 0.3,
                    emissive: new THREE.Color(0x222255),
                    emissiveIntensity: 0.4
                });

                const building = new THREE.Mesh(geo, mat);

                // Place around the edges, keep center clear for combat
                let x, z;
                do {
                    x = (Math.random() - 0.5) * (this.worldSize * 0.8);
                    z = (Math.random() - 0.5) * (this.worldSize * 0.8);
                } while (Math.abs(x) < 12 && Math.abs(z) < 12);

                building.position.set(x, h / 2, z);
                building.castShadow = true;
                building.receiveShadow = true;
                this.scene.add(building);
                this.buildings.push(building);

                // Glowing windows
                if (Math.random() > 0.4) {
                    const windowCount = Math.floor(h / 2);
                    for (let j = 0; j < windowCount; j++) {
                        const wGeo = new THREE.PlaneGeometry(0.5, 0.3);
                        const wMat = new THREE.MeshBasicMaterial({
                            color: Math.random() > 0.5 ? 0x6c5ce7 : 0xfdcb6e,
                            transparent: true,
                            opacity: 0.3 + Math.random() * 0.5
                        });
                        const win = new THREE.Mesh(wGeo, wMat);
                        const side = Math.random() > 0.5 ? 1 : -1;
                        win.position.set(
                            x + (w / 2 + 0.01) * side,
                            1 + j * 2,
                            z + (Math.random() - 0.5) * d * 0.6
                        );
                        win.rotation.y = side > 0 ? 0 : Math.PI;
                        this.scene.add(win);
                    }
                }
            }
        },

        createRift() {
            // Ominous rift in the sky
            const riftGeo = new THREE.TorusGeometry(8, 1.5, 16, 60);
            const riftMat = new THREE.MeshBasicMaterial({
                color: 0xff4444,
                transparent: true,
                opacity: 0.3,
                wireframe: true
            });
            this.rift = new THREE.Mesh(riftGeo, riftMat);
            this.rift.position.set(0, 35, -30);
            this.rift.rotation.x = Math.PI / 3;
            this.scene.add(this.rift);

            // Rift core
            const coreGeo = new THREE.SphereGeometry(5, 32, 32);
            const coreMat = new THREE.MeshBasicMaterial({
                color: 0x440000,
                transparent: true,
                opacity: 0.2
            });
            const core = new THREE.Mesh(coreGeo, coreMat);
            core.position.copy(this.rift.position);
            this.scene.add(core);
            this.riftCore = core;
        },

        createAmbientParticles() {
            const count = 500;
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 80;
                positions[i * 3 + 1] = Math.random() * 30;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.1,
                color: 0x6c5ce7,
                transparent: true,
                opacity: 0.4,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            this.ambientParticles = new THREE.Points(geo, mat);
            this.scene.add(this.ambientParticles);
        },

        update(dt) {
            const time = this.clock.getElapsedTime();

            // Rift animation
            if (this.rift) {
                this.rift.rotation.z += 0.003;
                this.rift.material.opacity = 0.2 + Math.sin(time * 1.5) * 0.1;
            }
            if (this.riftCore) {
                this.riftCore.scale.setScalar(1 + Math.sin(time * 2) * 0.15);
            }
            if (this.riftLight) {
                this.riftLight.intensity = 1 + Math.sin(time * 2) * 0.5;
            }

            // Ambient particles float
            if (this.ambientParticles) {
                const pos = this.ambientParticles.geometry.attributes.position;
                for (let i = 0; i < pos.count; i++) {
                    pos.array[i * 3 + 1] += 0.01;
                    if (pos.array[i * 3 + 1] > 30) pos.array[i * 3 + 1] = 0;
                }
                pos.needsUpdate = true;
            }
        },

        render() {
            this.renderer.render(this.scene, this.camera);
        },

        getScene() { return this.scene; },
        getCamera() { return this.camera; },
        getRenderer() { return this.renderer; }
    };

    window.game = window.game || {};
    window.game.world = World;
})();
