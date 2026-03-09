/* ═══════════════════════════════════════════════════════
   CREATURES MODULE — Enemy system with 3 stages + Boss
   Boss: Armored Titan (based on user's Blender model)
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── Base Creature Class ───
    class Creature {
        constructor(config) {
            this.name = config.name || 'Unknown';
            this.stage = config.stage || 1;
            this.maxHp = config.hp || 50;
            this.hp = this.maxHp;
            this.attack = config.attack || 5;
            this.defense = config.defense || 2;
            this.speed = config.speed || 0.03;
            this.powerLevel = config.powerLevel || 10;
            this.xpReward = config.xpReward || 20;
            this.powerReward = config.powerReward || 5;
            this.color = config.color || 0xff4444;
            this.emissive = config.emissive || 0x330000;
            this.size = config.size || 1;
            this.isBoss = config.isBoss || false;
            this.soulDrain = config.soulDrain || false;

            this.alive = true;
            this.mesh = null;
            this.targetPos = new THREE.Vector3();
            this.state = 'patrol';
            this.attackCooldown = 0;
            this.attackRate = config.attackRate || 1.5;
            this.detectionRange = config.detectionRange || 15;
            this.attackRange = config.attackRange || 2.5;
            this.patrolAngle = Math.random() * Math.PI * 2;
            this.patrolCenter = new THREE.Vector3();
            this.hitFlash = 0;
        }

        createMesh(scene) {
            const group = new THREE.Group();

            let bodyGeo;
            if (this.isBoss) {
                bodyGeo = new THREE.DodecahedronGeometry(this.size * 1.5, 1);
            } else if (this.stage === 3) {
                bodyGeo = new THREE.OctahedronGeometry(this.size * 1.2, 0);
            } else if (this.stage === 2) {
                bodyGeo = new THREE.TetrahedronGeometry(this.size * 1.1, 1);
            } else {
                bodyGeo = new THREE.BoxGeometry(this.size, this.size * 1.2, this.size);
            }

            const bodyMat = new THREE.MeshStandardMaterial({
                color: this.color,
                emissive: new THREE.Color(this.emissive),
                emissiveIntensity: 0.5,
                metalness: 0.7,
                roughness: 0.3
            });

            const body = new THREE.Mesh(bodyGeo, bodyMat);
            body.castShadow = true;
            group.add(body);
            this.bodyMesh = body;

            // Eyes
            const eyeGeo = new THREE.SphereGeometry(this.size * 0.15, 8, 8);
            const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
            const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
            leftEye.position.set(-this.size * 0.25, this.size * 0.3, this.size * 0.4);
            group.add(leftEye);
            const rightEye = new THREE.Mesh(eyeGeo, eyeMat.clone());
            rightEye.position.set(this.size * 0.25, this.size * 0.3, this.size * 0.4);
            group.add(rightEye);

            // Aura for higher stages
            if (this.stage >= 2 || this.isBoss) {
                const auraGeo = new THREE.SphereGeometry(this.size * 2, 16, 16);
                const auraMat = new THREE.MeshBasicMaterial({
                    color: this.color, transparent: true, opacity: 0.08, wireframe: true
                });
                const aura = new THREE.Mesh(auraGeo, auraMat);
                group.add(aura);
                this.aura = aura;
            }

            if (this.isBoss) {
                const light = new THREE.PointLight(this.color, 2, 15);
                group.add(light);
                this.bossLight = light;
            }

            group.position.set(
                (Math.random() - 0.5) * 30,
                this.size * 0.6 + 0.5,
                (Math.random() - 0.5) * 30
            );

            this.mesh = group;
            this.patrolCenter.copy(group.position);
            scene.add(group);
            return group;
        }

        update(dt, heroPos, heroLevel) {
            if (!this.alive || !this.mesh) return;

            this.attackCooldown = Math.max(0, this.attackCooldown - dt);
            const distToHero = this.mesh.position.distanceTo(heroPos);

            switch (this.state) {
                case 'patrol':
                    this.patrolAngle += this.speed * 0.5;
                    const px = this.patrolCenter.x + Math.cos(this.patrolAngle) * 5;
                    const pz = this.patrolCenter.z + Math.sin(this.patrolAngle) * 5;
                    this.targetPos.set(px, this.mesh.position.y, pz);
                    this.moveToward(this.targetPos, dt);
                    if (distToHero < this.detectionRange) {
                        this.state = 'chase';
                    }
                    break;

                case 'chase':
                    this.targetPos.copy(heroPos);
                    this.moveToward(this.targetPos, dt);
                    if (distToHero < this.attackRange) {
                        this.state = 'attack';
                    } else if (distToHero > this.detectionRange * 1.5) {
                        this.state = 'patrol';
                    }
                    break;

                case 'attack':
                    this.mesh.lookAt(heroPos.x, this.mesh.position.y, heroPos.z);
                    if (distToHero > this.attackRange * 1.5) {
                        this.state = 'chase';
                    }
                    break;
            }

            const time = Date.now() * 0.001;
            if (this.bodyMesh) {
                this.bodyMesh.rotation.y += this.speed * 0.5;
                if (!this.isBoss) {
                    this.bodyMesh.position.y = Math.sin(time * 2 + this.patrolAngle) * 0.2;
                }
            }
            if (this.aura) {
                this.aura.rotation.x += 0.01;
                this.aura.rotation.z += 0.005;
            }

            // Boss core pulsing
            if (this.isBoss && this._core) {
                this._core.scale.setScalar(1 + Math.sin(time * 4) * 0.2);
            }

            if (this.hitFlash > 0) {
                this.hitFlash -= dt;
                if (this.bodyMesh) this.bodyMesh.material.emissiveIntensity = 2;
            } else if (this.bodyMesh) {
                this.bodyMesh.material.emissiveIntensity = 0.5;
            }
        }

        moveToward(target, dt) {
            const dir = new THREE.Vector3().subVectors(target, this.mesh.position);
            dir.y = 0;
            const dist = dir.length();
            if (dist > 0.5) {
                dir.normalize().multiplyScalar(this.speed);
                this.mesh.position.add(dir);
                this.mesh.lookAt(target.x, this.mesh.position.y, target.z);
            }
        }

        takeDamage(amount) {
            this.hp -= amount;
            this.hitFlash = 0.2;
            if (this.hp <= 0) {
                this.hp = 0;
                this.die();
                return true;
            }
            return false;
        }

        die() {
            this.alive = false;
            this.state = 'dead';
            if (this.mesh) {
                const deathAnim = () => {
                    if (!this.mesh) return;
                    this.mesh.scale.multiplyScalar(0.92);
                    this.mesh.position.y += 0.05;
                    if (this.mesh.scale.x > 0.05) {
                        requestAnimationFrame(deathAnim);
                    } else {
                        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
                        this.mesh = null;
                    }
                };
                deathAnim();
            }
        }

        canAttack() {
            return this.state === 'attack' && this.attackCooldown <= 0 && this.alive;
        }

        performAttack() {
            this.attackCooldown = this.attackRate;
            return this.attack;
        }

        trySoulDrain(heroLevel) {
            if (this.soulDrain && heroLevel < this.powerLevel) {
                return Math.floor(this.powerLevel - heroLevel) * 2;
            }
            return 0;
        }
    }

    // ─── Creature Factory ───
    const Creatures = {
        all: [],
        bossSpawned: false,

        spawnStage1(scene, count) {
            const names = ['Shadow Grunt', 'Void Imp', 'Dark Scout', 'Night Crawler'];
            for (let i = 0; i < count; i++) {
                const c = new Creature({
                    name: names[Math.floor(Math.random() * names.length)],
                    stage: 1,
                    hp: 40 + Math.random() * 30,
                    attack: 5 + Math.floor(Math.random() * 5),
                    defense: 2,
                    speed: 0.03 + Math.random() * 0.02,
                    powerLevel: 5 + Math.floor(Math.random() * 5),
                    xpReward: 15 + Math.floor(Math.random() * 10),
                    powerReward: 3 + Math.floor(Math.random() * 3),
                    color: 0x555577,
                    emissive: 0x222244,
                    size: 0.7 + Math.random() * 0.3,
                    detectionRange: 12,
                    attackRange: 2.2,
                    attackRate: 2
                });
                c.createMesh(scene);
                this.all.push(c);
            }
        },

        spawnStage2(scene, count) {
            const names = ['Void Warden', 'Dark Sentinel', 'Rift Guardian', 'Shadow Knight'];
            for (let i = 0; i < count; i++) {
                const c = new Creature({
                    name: names[Math.floor(Math.random() * names.length)],
                    stage: 2,
                    hp: 100 + Math.random() * 50,
                    attack: 12 + Math.floor(Math.random() * 8),
                    defense: 5,
                    speed: 0.04 + Math.random() * 0.02,
                    powerLevel: 15 + Math.floor(Math.random() * 10),
                    xpReward: 40 + Math.floor(Math.random() * 20),
                    powerReward: 8 + Math.floor(Math.random() * 5),
                    color: 0x884444,
                    emissive: 0x441111,
                    size: 1.0 + Math.random() * 0.3,
                    detectionRange: 18,
                    attackRange: 3,
                    attackRate: 1.5,
                    soulDrain: true
                });
                c.createMesh(scene);
                this.all.push(c);
            }
        },

        spawnStage3(scene) {
            const servants = [
                {
                    name: 'WRAITH LORD — Soul Harvester',
                    hp: 250, attack: 22, defense: 10,
                    powerLevel: 35, xpReward: 100, powerReward: 20,
                    color: 0xaa2222, emissive: 0x660000, size: 1.5
                },
                {
                    name: 'VOID COMMANDER — Dark Enforcer',
                    hp: 300, attack: 20, defense: 15,
                    powerLevel: 40, xpReward: 120, powerReward: 25,
                    color: 0x6644aa, emissive: 0x331177, size: 1.6
                },
                {
                    name: 'SHADOW GENERAL — Dimension Breaker',
                    hp: 280, attack: 25, defense: 12,
                    powerLevel: 38, xpReward: 110, powerReward: 22,
                    color: 0x226644, emissive: 0x113322, size: 1.4
                }
            ];

            servants.forEach(cfg => {
                const c = new Creature({
                    ...cfg,
                    stage: 3,
                    speed: 0.05,
                    detectionRange: 25,
                    attackRange: 3.5,
                    attackRate: 1.2,
                    soulDrain: true
                });
                c.createMesh(scene);
                this.all.push(c);
            });
        },

        spawnBoss(scene) {
            if (this.bossSpawned) return;
            this.bossSpawned = true;

            const boss = new Creature({
                name: 'EREBUS — The Armored Titan',
                stage: 4,
                hp: 800,
                attack: 35,
                defense: 20,
                speed: 0.035,
                powerLevel: 80,
                xpReward: 500,
                powerReward: 100,
                color: 0xaaaaaa,
                emissive: 0x880000,
                size: 3,
                isBoss: true,
                detectionRange: 40,
                attackRange: 5,
                attackRate: 1,
                soulDrain: true
            });

            // ═══ CUSTOM ARMORED TITAN BOSS MESH ═══
            const group = new THREE.Group();
            const armorColor = 0xaaaaaa;
            const armorDark = 0x555566;
            const glowRed = 0xff2200;
            const crackMat = new THREE.MeshBasicMaterial({
                color: glowRed, transparent: true, opacity: 0.8
            });

            // Legs
            const legGeo = new THREE.CylinderGeometry(0.5, 0.4, 2.5, 8);
            const armorMat = new THREE.MeshStandardMaterial({
                color: armorColor, metalness: 0.9, roughness: 0.2
            });
            const darkMat = new THREE.MeshStandardMaterial({
                color: armorDark, metalness: 0.8, roughness: 0.3
            });
            const lLeg = new THREE.Mesh(legGeo, armorMat.clone());
            lLeg.position.set(-0.8, 1.25, 0);
            lLeg.castShadow = true;
            group.add(lLeg);
            const rLeg = new THREE.Mesh(legGeo, armorMat.clone());
            rLeg.position.set(0.8, 1.25, 0);
            rLeg.castShadow = true;
            group.add(rLeg);

            // Knee armor
            const kneeGeo = new THREE.BoxGeometry(0.5, 0.4, 0.5);
            const lKnee = new THREE.Mesh(kneeGeo, darkMat.clone());
            lKnee.position.set(-0.8, 1.5, 0.25);
            group.add(lKnee);
            const rKnee = new THREE.Mesh(kneeGeo, darkMat.clone());
            rKnee.position.set(0.8, 1.5, 0.25);
            group.add(rKnee);

            // Red glow cracks
            const crackGeo = new THREE.BoxGeometry(0.05, 1.5, 0.05);
            for (let i = 0; i < 4; i++) {
                const crack = new THREE.Mesh(crackGeo, crackMat.clone());
                crack.position.set(
                    (i < 2 ? -0.8 : 0.8) + (Math.random() - 0.5) * 0.3,
                    1.2, 0.2 + Math.random() * 0.2
                );
                group.add(crack);
            }

            // Torso
            const torsoGeo = new THREE.CylinderGeometry(1.3, 0.9, 2.5, 12);
            const torsoMat = new THREE.MeshStandardMaterial({
                color: armorColor, metalness: 0.85, roughness: 0.15,
                emissive: new THREE.Color(0x220000), emissiveIntensity: 0.3
            });
            const torso = new THREE.Mesh(torsoGeo, torsoMat);
            torso.position.y = 3.8;
            torso.castShadow = true;
            group.add(torso);
            boss.bodyMesh = torso;

            // Chest plate
            const chestGeo = new THREE.BoxGeometry(1.8, 1.5, 0.4);
            const chest = new THREE.Mesh(chestGeo, new THREE.MeshStandardMaterial({
                color: 0x888899, metalness: 0.9, roughness: 0.1
            }));
            chest.position.set(0, 3.9, 0.55);
            group.add(chest);

            // Red energy core
            const coreMat = new THREE.MeshBasicMaterial({
                color: glowRed, transparent: true, opacity: 0.9
            });
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), coreMat);
            core.position.set(0, 3.9, 0.7);
            group.add(core);
            boss._core = core;

            // Chest veins
            for (let i = 0; i < 6; i++) {
                const vein = new THREE.Mesh(
                    new THREE.BoxGeometry(0.04, 0.5 + Math.random() * 0.5, 0.04),
                    crackMat.clone()
                );
                vein.position.set((Math.random() - 0.5) * 1.2, 3.5 + Math.random() * 0.8, 0.6);
                vein.rotation.z = (Math.random() - 0.5) * 0.5;
                group.add(vein);
            }

            // Shoulder armor
            const shoulderGeo = new THREE.DodecahedronGeometry(0.7, 0);
            const shoulderMat = new THREE.MeshStandardMaterial({
                color: armorDark, metalness: 0.85, roughness: 0.2,
                emissive: new THREE.Color(0x330000), emissiveIntensity: 0.4
            });
            [-1.5, 1.5].forEach(x => {
                const s = new THREE.Mesh(shoulderGeo, shoulderMat.clone());
                s.position.set(x, 4.6, 0);
                s.scale.set(1.2, 0.8, 1);
                group.add(s);
                // Spikes
                for (let i = 0; i < 3; i++) {
                    const spike = new THREE.Mesh(
                        new THREE.ConeGeometry(0.15, 0.5, 6),
                        darkMat.clone()
                    );
                    spike.position.set(x + (i - 1) * 0.3, 5.0, 0);
                    group.add(spike);
                }
            });

            // Arms
            const armGeo = new THREE.CylinderGeometry(0.35, 0.4, 2, 8);
            const lArm = new THREE.Mesh(armGeo, armorMat.clone());
            lArm.position.set(-1.7, 3.5, 0);
            lArm.rotation.z = 0.2;
            group.add(lArm);
            const rArm = new THREE.Mesh(armGeo, armorMat.clone());
            rArm.position.set(1.7, 3.5, 0);
            rArm.rotation.z = -0.2;
            group.add(rArm);

            // Armored fists
            const fistGeo = new THREE.BoxGeometry(0.6, 0.6, 0.5);
            const lFist = new THREE.Mesh(fistGeo, darkMat.clone());
            lFist.position.set(-1.8, 2.4, 0);
            group.add(lFist);
            const rFist = new THREE.Mesh(fistGeo, darkMat.clone());
            rFist.position.set(1.8, 2.4, 0);
            group.add(rFist);

            // Fist glow
            const fGlowGeo = new THREE.SphereGeometry(0.15, 8, 8);
            [[-1.8, 2.4, 0.25], [1.8, 2.4, 0.25]].forEach(pos => {
                const g = new THREE.Mesh(fGlowGeo, coreMat.clone());
                g.position.set(pos[0], pos[1], pos[2]);
                group.add(g);
            });

            // Head (sinister, multi-eyed)
            const headGeo = new THREE.DodecahedronGeometry(0.6, 1);
            const headMat = new THREE.MeshStandardMaterial({
                color: armorColor, metalness: 0.9, roughness: 0.15,
                emissive: new THREE.Color(0x220000), emissiveIntensity: 0.3
            });
            const head = new THREE.Mesh(headGeo, headMat);
            head.position.y = 5.5;
            head.scale.set(1.2, 1.1, 1);
            group.add(head);

            // 4 red eyes
            const eyeGeo = new THREE.SphereGeometry(0.1, 8, 8);
            const eyeMat = new THREE.MeshBasicMaterial({ color: glowRed });
            [[-0.25, 5.6, 0.5], [0.25, 5.6, 0.5], [-0.15, 5.45, 0.55], [0.15, 5.45, 0.55]].forEach(p => {
                const eye = new THREE.Mesh(eyeGeo, eyeMat.clone());
                eye.position.set(p[0], p[1], p[2]);
                group.add(eye);
            });

            // Horns
            const hornGeo = new THREE.ConeGeometry(0.12, 0.6, 6);
            const lHorn = new THREE.Mesh(hornGeo, darkMat.clone());
            lHorn.position.set(-0.4, 5.9, 0);
            lHorn.rotation.z = 0.4;
            group.add(lHorn);
            const rHorn = new THREE.Mesh(hornGeo, darkMat.clone());
            rHorn.position.set(0.4, 5.9, 0);
            rHorn.rotation.z = -0.4;
            group.add(rHorn);

            // Aura
            const aura = new THREE.Mesh(
                new THREE.SphereGeometry(4, 16, 16),
                new THREE.MeshBasicMaterial({ color: glowRed, transparent: true, opacity: 0.06, wireframe: true })
            );
            aura.position.y = 3;
            group.add(aura);
            boss.aura = aura;

            // Boss light
            const light = new THREE.PointLight(glowRed, 3, 25);
            light.position.y = 4;
            group.add(light);
            boss.bossLight = light;

            group.position.set(0, 0, -20);
            boss.mesh = group;
            boss.patrolCenter.copy(group.position);
            scene.add(group);

            this.all.push(boss);
            return boss;
        },

        getAlive() {
            return this.all.filter(c => c.alive);
        },

        getAliveByStage(stage) {
            return this.all.filter(c => c.alive && c.stage === stage);
        },

        getBoss() {
            return this.all.find(c => c.isBoss && c.alive);
        },

        updateAll(dt, heroPos, heroLevel) {
            this.all.forEach(c => c.update(dt, heroPos, heroLevel));
        },

        reset() {
            this.all.forEach(c => {
                if (c.mesh && c.mesh.parent) c.mesh.parent.remove(c.mesh);
            });
            this.all = [];
            this.bossSpawned = false;
        }
    };

    window.game = window.game || {};
    window.game.creatures = Creatures;
    window.game.Creature = Creature;
})();
