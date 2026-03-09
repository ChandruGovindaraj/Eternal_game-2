/* ═══════════════════════════════════════════════════════
   HERO MODULE — Smart Kid character (glasses, hoodie)
   Based on user's character reference
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Hero = {
        mesh: null,
        maxHp: 100,
        hp: 100,
        attack: 10,
        defense: 5,
        level: 1,
        xp: 0,
        xpToNext: 50,
        power: 0,
        maxPower: 100,
        speed: 0.12,
        shielding: false,
        shieldCooldown: 0,
        attackCooldown: 0,
        specialCooldown: 0,
        soulBlastCooldown: 0,
        alive: true,
        keys: {},
        mouseDown: false,

        init(scene) {
            try {
                const group = new THREE.Group();

                // === SMART KID CHARACTER ===

                // Sneakers (white with blue/yellow accents)
                const shoeGeo = new THREE.BoxGeometry(0.25, 0.15, 0.35);
                const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.6 });
                const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
                leftShoe.position.set(-0.15, 0.08, 0.05);
                group.add(leftShoe);
                const rightShoe = new THREE.Mesh(shoeGeo, shoeMat.clone());
                rightShoe.position.set(0.15, 0.08, 0.05);
                group.add(rightShoe);
                // Shoe accents (yellow)
                const accentGeo = new THREE.BoxGeometry(0.26, 0.04, 0.12);
                const accentMat = new THREE.MeshStandardMaterial({ color: 0xf0c040, metalness: 0.1, roughness: 0.5 });
                const lAccent = new THREE.Mesh(accentGeo, accentMat);
                lAccent.position.set(-0.15, 0.04, 0.15);
                group.add(lAccent);
                const rAccent = new THREE.Mesh(accentGeo, accentMat.clone());
                rAccent.position.set(0.15, 0.04, 0.15);
                group.add(rAccent);

                // Legs (blue jeans)
                const legGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.7, 8);
                const jeansMat = new THREE.MeshStandardMaterial({ color: 0x4a7ab5, metalness: 0.1, roughness: 0.7 });
                const leftLeg = new THREE.Mesh(legGeo, jeansMat);
                leftLeg.position.set(-0.13, 0.5, 0);
                group.add(leftLeg);
                const rightLeg = new THREE.Mesh(legGeo, jeansMat.clone());
                rightLeg.position.set(0.13, 0.5, 0);
                group.add(rightLeg);

                // Torso — Grey hoodie with yellow/blue stripes
                const torsoGeo = new THREE.CylinderGeometry(0.28, 0.22, 0.65, 12);
                const hoodMat = new THREE.MeshStandardMaterial({ color: 0x777788, metalness: 0.15, roughness: 0.6 });
                const torso = new THREE.Mesh(torsoGeo, hoodMat);
                torso.position.y = 1.18;
                torso.castShadow = true;
                group.add(torso);
                this.bodyMesh = torso;

                // Stripe 1 (yellow)
                const stripeGeo = new THREE.CylinderGeometry(0.29, 0.27, 0.08, 12);
                const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf0c040, metalness: 0.1, roughness: 0.5 });
                const stripe1 = new THREE.Mesh(stripeGeo, yellowMat);
                stripe1.position.y = 1.08;
                group.add(stripe1);
                // Stripe 2 (blue)
                const blueMat = new THREE.MeshStandardMaterial({ color: 0x4a9adb, metalness: 0.1, roughness: 0.5 });
                const stripe2 = new THREE.Mesh(stripeGeo.clone(), blueMat);
                stripe2.position.y = 1.0;
                group.add(stripe2);

                // Arms
                const armGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.55, 8);
                const armMat = new THREE.MeshStandardMaterial({ color: 0x4a9adb, metalness: 0.1, roughness: 0.5 });
                const leftArm = new THREE.Mesh(armGeo, armMat);
                leftArm.position.set(-0.35, 1.1, 0);
                leftArm.rotation.z = 0.15;
                group.add(leftArm);
                const rightArm = new THREE.Mesh(armGeo, armMat.clone());
                rightArm.position.set(0.35, 1.1, 0);
                rightArm.rotation.z = -0.15;
                group.add(rightArm);

                // Messenger bag (brown strap + bag)
                const strapGeo = new THREE.BoxGeometry(0.04, 0.6, 0.04);
                const bagMat = new THREE.MeshStandardMaterial({ color: 0x8B6914, metalness: 0.2, roughness: 0.7 });
                const strap = new THREE.Mesh(strapGeo, bagMat);
                strap.position.set(0.15, 1.15, 0.1);
                strap.rotation.z = -0.5;
                group.add(strap);
                const bagGeo = new THREE.BoxGeometry(0.2, 0.15, 0.1);
                const bag = new THREE.Mesh(bagGeo, bagMat.clone());
                bag.position.set(0.25, 0.85, 0.12);
                group.add(bag);

                // Head (larger, cartoon-style)
                const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
                const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdd9b5, metalness: 0.1, roughness: 0.6 });
                const head = new THREE.Mesh(headGeo, skinMat);
                head.position.y = 1.75;
                head.scale.set(1, 1.1, 1);
                head.castShadow = true;
                group.add(head);

                // Hair (brown, spiky/fluffy on top)
                const hairGeo = new THREE.SphereGeometry(0.28, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
                const hairMat = new THREE.MeshStandardMaterial({ color: 0x6B3A2A, metalness: 0.1, roughness: 0.8 });
                const hair = new THREE.Mesh(hairGeo, hairMat);
                hair.position.y = 1.82;
                hair.scale.set(1.15, 1.0, 1.1);
                group.add(hair);
                // Hair spike
                const spikeGeo = new THREE.ConeGeometry(0.15, 0.25, 8);
                const spike = new THREE.Mesh(spikeGeo, hairMat.clone());
                spike.position.set(0.05, 2.08, -0.05);
                spike.rotation.z = 0.3;
                group.add(spike);

                // Glasses (blue frames)
                const frameGeo = new THREE.TorusGeometry(0.09, 0.015, 4, 12);
                const frameMat = new THREE.MeshStandardMaterial({ color: 0x2244aa, metalness: 0.6, roughness: 0.3 });
                const leftFrame = new THREE.Mesh(frameGeo, frameMat);
                leftFrame.position.set(-0.1, 1.77, 0.28);
                group.add(leftFrame);
                const rightFrame = new THREE.Mesh(frameGeo, frameMat.clone());
                rightFrame.position.set(0.1, 1.77, 0.28);
                group.add(rightFrame);
                // Bridge
                const bridgeGeo = new THREE.BoxGeometry(0.06, 0.02, 0.02);
                const bridge = new THREE.Mesh(bridgeGeo, frameMat.clone());
                bridge.position.set(0, 1.77, 0.28);
                group.add(bridge);

                // Eyes (blue, behind glasses)
                const eyeGeo = new THREE.SphereGeometry(0.045, 8, 8);
                const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4499ee });
                const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
                leftEye.position.set(-0.1, 1.76, 0.29);
                group.add(leftEye);
                const rightEye = new THREE.Mesh(eyeGeo, eyeMat.clone());
                rightEye.position.set(0.1, 1.76, 0.29);
                group.add(rightEye);
                // Pupils
                const pupilGeo = new THREE.SphereGeometry(0.02, 6, 6);
                const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
                const lPupil = new THREE.Mesh(pupilGeo, pupilMat);
                lPupil.position.set(-0.1, 1.76, 0.32);
                group.add(lPupil);
                const rPupil = new THREE.Mesh(pupilGeo, pupilMat.clone());
                rPupil.position.set(0.1, 1.76, 0.32);
                group.add(rPupil);

                // Smile
                const smileGeo = new THREE.TorusGeometry(0.06, 0.01, 4, 12, Math.PI);
                const smileMat = new THREE.MeshBasicMaterial({ color: 0xcc6666 });
                const smile = new THREE.Mesh(smileGeo, smileMat);
                smile.position.set(0, 1.67, 0.28);
                smile.rotation.x = Math.PI;
                group.add(smile);

                // Shield visual (hidden by default)
                const shieldGeo = new THREE.SphereGeometry(1.2, 16, 16);
                const shieldMat = new THREE.MeshBasicMaterial({
                    color: 0x4499ee,
                    transparent: true,
                    opacity: 0,
                    wireframe: true
                });
                this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
                this.shieldMesh.position.y = 1;
                group.add(this.shieldMesh);

                // Hero aura
                const auraGeo = new THREE.SphereGeometry(1, 16, 16);
                const auraMat = new THREE.MeshBasicMaterial({
                    color: 0x4a9adb,
                    transparent: true,
                    opacity: 0.05,
                    wireframe: true
                });
                this.auraMesh = new THREE.Mesh(auraGeo, auraMat);
                this.auraMesh.position.y = 1;
                group.add(this.auraMesh);

                // Weapon — Tech gauntlet (on right arm)
                const gauntletGeo = new THREE.BoxGeometry(0.12, 0.2, 0.12);
                const gauntletMat = new THREE.MeshStandardMaterial({
                    color: 0x6c5ce7,
                    metalness: 0.8,
                    roughness: 0.2,
                    emissive: new THREE.Color(0x4400aa),
                    emissiveIntensity: 0.4
                });
                this.swordMesh = new THREE.Mesh(gauntletGeo, gauntletMat);
                this.swordMesh.position.set(0.35, 0.85, 0);
                group.add(this.swordMesh);

                group.position.set(0, 0, 10);
                this.mesh = group;
                scene.add(group);

                this.setupInput();
            } catch (e) {
                console.error('Hero init error:', e);
            }
        },

        setupInput() {
            window.addEventListener('keydown', (e) => {
                this.keys[e.key.toLowerCase()] = true;
            });
            window.addEventListener('keyup', (e) => {
                this.keys[e.key.toLowerCase()] = false;
            });
            window.addEventListener('mousedown', () => { this.mouseDown = true; });
            window.addEventListener('mouseup', () => { this.mouseDown = false; });
        },

        update(dt, camera) {
            if (!this.alive || !this.mesh) return;

            this.attackCooldown = Math.max(0, this.attackCooldown - dt);
            this.specialCooldown = Math.max(0, this.specialCooldown - dt);
            this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
            this.soulBlastCooldown = Math.max(0, this.soulBlastCooldown - dt);

            // Movement
            const moveDir = new THREE.Vector3();
            if (this.keys['w'] || this.keys['arrowup']) moveDir.z -= 1;
            if (this.keys['s'] || this.keys['arrowdown']) moveDir.z += 1;
            if (this.keys['a'] || this.keys['arrowleft']) moveDir.x -= 1;
            if (this.keys['d'] || this.keys['arrowright']) moveDir.x += 1;

            if (moveDir.length() > 0) {
                moveDir.normalize().multiplyScalar(this.speed);
                this.mesh.position.add(moveDir);
                const angle = Math.atan2(moveDir.x, moveDir.z);
                this.mesh.rotation.y = angle;
                const limit = 45;
                this.mesh.position.x = Math.max(-limit, Math.min(limit, this.mesh.position.x));
                this.mesh.position.z = Math.max(-limit, Math.min(limit, this.mesh.position.z));
            }

            // Shield (Shift)
            const wasShielding = this.shielding;
            this.shielding = !!this.keys['shift'] && this.shieldCooldown <= 0;

            if (this.shielding && !wasShielding) {
                if (window.game.audio) window.game.audio.playBlock();
            }

            if (this.shieldMesh) {
                this.shieldMesh.material.opacity = this.shielding ? 0.3 : 0;
                if (this.shielding) this.shieldMesh.rotation.y += 0.05;
            }

            // Attack (Space or click)
            if ((this.keys[' '] || this.mouseDown) && this.attackCooldown <= 0) {
                this.attackCooldown = 0.5;
                this.performAttack();
            }

            // Special power (E)
            if (this.keys['e'] && this.specialCooldown <= 0 && this.power >= 20) {
                this.specialCooldown = 3;
                this.power -= 20;
                this.performSpecial();
            }

            // Soul Blast (Q)
            if (this.keys['q'] && this.soulBlastCooldown <= 0 && this.power >= 50) {
                this.soulBlastCooldown = 8;
                this.power -= 50;
                this.performSoulBlast();
            }

            // Visual bob
            const time = Date.now() * 0.001;
            if (this.bodyMesh) {
                this.bodyMesh.position.y = 1.18 + Math.sin(time * 3) * 0.03;
            }

            // Aura glow based on power
            if (this.auraMesh) {
                const powerRatio = this.power / this.maxPower;
                this.auraMesh.material.opacity = 0.02 + powerRatio * 0.1;
                this.auraMesh.scale.setScalar(1 + powerRatio * 0.5);
                this.auraMesh.rotation.y += 0.02;
            }

            // Camera follow
            if (camera) {
                const targetCamPos = new THREE.Vector3(
                    this.mesh.position.x,
                    this.mesh.position.y + 8,
                    this.mesh.position.z + 12
                );
                camera.position.lerp(targetCamPos, 0.05);
                camera.lookAt(this.mesh.position.x, this.mesh.position.y + 1, this.mesh.position.z);
            }
        },

        performAttack() {
            if (window.game.audio) window.game.audio.playSwordSwing();
            if (this.swordMesh) {
                this.swordMesh.material.emissiveIntensity = 2;
                setTimeout(() => {
                    if (this.swordMesh) this.swordMesh.material.emissiveIntensity = 0.4;
                }, 200);
            }
            return { damage: this.attack + this.level * 2, range: 3 };
        },

        performSpecial() {
            if (window.game.audio) window.game.audio.playPowerUp();
            if (this.bodyMesh) {
                this.bodyMesh.material.emissive = new THREE.Color(0x4499ee);
                this.bodyMesh.material.emissiveIntensity = 2;
                setTimeout(() => {
                    if (this.bodyMesh) {
                        this.bodyMesh.material.emissive = new THREE.Color(0x000000);
                        this.bodyMesh.material.emissiveIntensity = 0;
                    }
                }, 500);
            }
            return { damage: this.attack * 3, range: 6, isSpecial: true };
        },

        performSoulBlast() {
            if (window.game.audio) window.game.audio.playSoulBlast();
            if (this.bodyMesh) {
                this.bodyMesh.material.emissive = new THREE.Color(0xfdcb6e);
                this.bodyMesh.material.emissiveIntensity = 3;
                setTimeout(() => {
                    if (this.bodyMesh) {
                        this.bodyMesh.material.emissive = new THREE.Color(0x000000);
                        this.bodyMesh.material.emissiveIntensity = 0;
                    }
                }, 800);
            }
            return { damage: this.attack * 6, range: 10, isSoulBlast: true };
        },

        takeDamage(amount) {
            let finalDamage = amount;
            if (this.shielding) {
                finalDamage = Math.floor(amount * 0.2);
                this.shieldCooldown = 0.5;
                if (window.game.audio) window.game.audio.playBlock();
            } else {
                if (window.game.audio) window.game.audio.playHit();
            }

            finalDamage = Math.max(1, finalDamage - this.defense);
            this.hp -= finalDamage;

            if (this.bodyMesh) {
                this.bodyMesh.material.emissive = new THREE.Color(0x880000);
                setTimeout(() => {
                    if (this.bodyMesh) this.bodyMesh.material.emissive = new THREE.Color(0x000000);
                }, 150);
            }

            if (this.hp <= 0) {
                this.hp = 0;
                this.die();
            }
            return finalDamage;
        },

        gainXP(amount) {
            this.xp += amount;
            while (this.xp >= this.xpToNext) {
                this.xp -= this.xpToNext;
                this.levelUp();
            }
        },

        gainPower(amount) {
            this.power = Math.min(this.maxPower, this.power + amount);
        },

        heal(amount) {
            this.hp = Math.min(this.maxHp, this.hp + amount);
        },

        levelUp() {
            if (window.game.audio) window.game.audio.playLevelUp();
            this.level++;
            this.maxHp += 20;
            this.hp = this.maxHp;
            this.attack += 3;
            this.defense += 1;
            this.xpToNext = Math.floor(this.xpToNext * 1.5);
            this.maxPower += 10;

            if (this.auraMesh) {
                this.auraMesh.material.color.setHex(0xfdcb6e);
                this.auraMesh.material.opacity = 0.4;
                setTimeout(() => {
                    if (this.auraMesh) {
                        this.auraMesh.material.color.setHex(0x4a9adb);
                        this.auraMesh.material.opacity = 0.05;
                    }
                }, 1000);
            }
        },

        die() { this.alive = false; },

        getPosition() {
            return this.mesh ? this.mesh.position.clone() : new THREE.Vector3();
        },

        reset() {
            this.hp = 100; this.maxHp = 100;
            this.attack = 10; this.defense = 5;
            this.level = 1; this.xp = 0; this.xpToNext = 50;
            this.power = 0; this.maxPower = 100;
            this.alive = true; this.shielding = false;
            this.attackCooldown = 0; this.specialCooldown = 0;
            this.shieldCooldown = 0; this.soulBlastCooldown = 0;
        }
    };

    window.game = window.game || {};
    window.game.hero = Hero;
})();
