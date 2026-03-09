/* ═══════════════════════════════════════════════════════
   PARTY MODULE — Tough Fighter & Agile Girl companions
   Based on user's character references
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Party = {
        members: [],

        init(scene) {
            this.members = [];

            const bots = [
                {
                    name: 'DRAKE',
                    emoji: '💪',
                    attack: 14,
                    hp: 90,
                    maxHp: 90,
                    // Tough Fighter: cream shirt, red tie, dark pants
                    build: 'fighter'
                },
                {
                    name: 'LUNA',
                    emoji: '🎀',
                    attack: 10,
                    hp: 70,
                    maxHp: 70,
                    // Agile Girl: blue top, green capris, dark hair, red headband
                    build: 'agile'
                }
            ];

            bots.forEach((cfg, i) => {
                const group = new THREE.Group();

                if (cfg.build === 'fighter') {
                    // === TOUGH FIGHTER — Drake ===

                    // Shoes (black)
                    const shoeGeo = new THREE.BoxGeometry(0.22, 0.12, 0.3);
                    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
                    const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
                    lShoe.position.set(-0.14, 0.06, 0);
                    group.add(lShoe);
                    const rShoe = new THREE.Mesh(shoeGeo, shoeMat.clone());
                    rShoe.position.set(0.14, 0.06, 0);
                    group.add(rShoe);

                    // Legs (dark navy pants)
                    const legGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
                    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1a1a3e });
                    const lLeg = new THREE.Mesh(legGeo, pantsMat);
                    lLeg.position.set(-0.12, 0.45, 0);
                    group.add(lLeg);
                    const rLeg = new THREE.Mesh(legGeo, pantsMat.clone());
                    rLeg.position.set(0.12, 0.45, 0);
                    group.add(rLeg);

                    // Torso (cream/tan shirt — broad)
                    const torsoGeo = new THREE.CylinderGeometry(0.32, 0.25, 0.6, 12);
                    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd4c5a0, metalness: 0.1, roughness: 0.6 });
                    const torso = new THREE.Mesh(torsoGeo, shirtMat);
                    torso.position.y = 1.05;
                    torso.castShadow = true;
                    group.add(torso);

                    // Suspender straps (maroon)
                    const strapGeo = new THREE.BoxGeometry(0.04, 0.55, 0.03);
                    const strapMat = new THREE.MeshStandardMaterial({ color: 0x8B2222 });
                    const lStrap = new THREE.Mesh(strapGeo, strapMat);
                    lStrap.position.set(-0.12, 1.05, 0.2);
                    group.add(lStrap);
                    const rStrap = new THREE.Mesh(strapGeo, strapMat.clone());
                    rStrap.position.set(0.12, 1.05, 0.2);
                    group.add(rStrap);

                    // Tie (red/coral)
                    const tieGeo = new THREE.BoxGeometry(0.06, 0.3, 0.02);
                    const tieMat = new THREE.MeshStandardMaterial({ color: 0xcc5533 });
                    const tie = new THREE.Mesh(tieGeo, tieMat);
                    tie.position.set(0, 1.1, 0.22);
                    group.add(tie);

                    // Arms (broader)
                    const armGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.5, 8);
                    const armMat = new THREE.MeshStandardMaterial({ color: 0xd4c5a0 });
                    const lArm = new THREE.Mesh(armGeo, armMat);
                    lArm.position.set(-0.38, 1.0, 0);
                    group.add(lArm);
                    const rArm = new THREE.Mesh(armGeo, armMat.clone());
                    rArm.position.set(0.38, 1.0, 0);
                    group.add(rArm);

                    // Fists
                    const fistGeo = new THREE.SphereGeometry(0.08, 8, 8);
                    const fistMat = new THREE.MeshStandardMaterial({ color: 0xeebb99 });
                    const lFist = new THREE.Mesh(fistGeo, fistMat);
                    lFist.position.set(-0.38, 0.72, 0);
                    group.add(lFist);
                    const rFist = new THREE.Mesh(fistGeo, fistMat.clone());
                    rFist.position.set(0.38, 0.72, 0);
                    group.add(rFist);

                    // Head (square-jawed)
                    const headGeo = new THREE.BoxGeometry(0.4, 0.42, 0.35);
                    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a574 });
                    const head = new THREE.Mesh(headGeo, skinMat);
                    head.position.y = 1.58;
                    group.add(head);

                    // Hair (dark brown, slicked)
                    const hairGeo = new THREE.BoxGeometry(0.42, 0.12, 0.37);
                    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a });
                    const hair = new THREE.Mesh(hairGeo, hairMat);
                    hair.position.y = 1.82;
                    group.add(hair);

                    // Eyes
                    const eyeGeo = new THREE.SphereGeometry(0.03, 6, 6);
                    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
                    const lEye = new THREE.Mesh(eyeGeo, eyeMat);
                    lEye.position.set(-0.08, 1.6, 0.18);
                    group.add(lEye);
                    const rEye = new THREE.Mesh(eyeGeo, eyeMat.clone());
                    rEye.position.set(0.08, 1.6, 0.18);
                    group.add(rEye);

                    cfg.bodyMesh = torso;

                } else {
                    // === AGILE GIRL — Luna ===

                    // Shoes (yellow flats)
                    const shoeGeo = new THREE.BoxGeometry(0.18, 0.08, 0.25);
                    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xddaa44 });
                    const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
                    lShoe.position.set(-0.1, 0.04, 0);
                    group.add(lShoe);
                    const rShoe = new THREE.Mesh(shoeGeo, shoeMat.clone());
                    rShoe.position.set(0.1, 0.04, 0);
                    group.add(rShoe);

                    // Legs (green capris)
                    const legGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.55, 8);
                    const capriMat = new THREE.MeshStandardMaterial({ color: 0x7aaa55 });
                    const lLeg = new THREE.Mesh(legGeo, capriMat);
                    lLeg.position.set(-0.09, 0.38, 0);
                    group.add(lLeg);
                    const rLeg = new THREE.Mesh(legGeo, capriMat.clone());
                    rLeg.position.set(0.09, 0.38, 0);
                    group.add(rLeg);

                    // Torso (blue crop top)
                    const torsoGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.45, 12);
                    const topMat = new THREE.MeshStandardMaterial({ color: 0x5577bb, metalness: 0.1, roughness: 0.5 });
                    const torso = new THREE.Mesh(torsoGeo, topMat);
                    torso.position.y = 0.95;
                    torso.castShadow = true;
                    group.add(torso);

                    // Shoulder straps
                    const strapGeo = new THREE.BoxGeometry(0.03, 0.2, 0.03);
                    const strapMat = new THREE.MeshStandardMaterial({ color: 0x5577bb });
                    const lStrap = new THREE.Mesh(strapGeo, strapMat);
                    lStrap.position.set(-0.1, 1.2, 0.1);
                    group.add(lStrap);
                    const rStrap = new THREE.Mesh(strapGeo, strapMat.clone());
                    rStrap.position.set(0.1, 1.2, 0.1);
                    group.add(rStrap);

                    // Arms (slender)
                    const armGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8);
                    const armMat = new THREE.MeshStandardMaterial({ color: 0xeebb99 });
                    const lArm = new THREE.Mesh(armGeo, armMat);
                    lArm.position.set(-0.27, 0.9, 0);
                    group.add(lArm);
                    const rArm = new THREE.Mesh(armGeo, armMat.clone());
                    rArm.position.set(0.27, 0.9, 0);
                    group.add(rArm);

                    // Head
                    const headGeo = new THREE.SphereGeometry(0.25, 16, 16);
                    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdd9b5 });
                    const head = new THREE.Mesh(headGeo, skinMat);
                    head.position.y = 1.48;
                    head.scale.set(1, 1.05, 0.95);
                    group.add(head);

                    // Hair (dark, wavy bob)
                    const hairGeo = new THREE.SphereGeometry(0.26, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.6);
                    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111122 });
                    const hair = new THREE.Mesh(hairGeo, hairMat);
                    hair.position.y = 1.52;
                    hair.scale.set(1.1, 1.0, 1.1);
                    group.add(hair);
                    // Side hair
                    const sideGeo = new THREE.SphereGeometry(0.15, 8, 8);
                    const lSide = new THREE.Mesh(sideGeo, hairMat.clone());
                    lSide.position.set(-0.2, 1.4, 0);
                    lSide.scale.set(0.7, 1.2, 0.8);
                    group.add(lSide);
                    const rSide = new THREE.Mesh(sideGeo, hairMat.clone());
                    rSide.position.set(0.2, 1.4, 0);
                    rSide.scale.set(0.7, 1.2, 0.8);
                    group.add(rSide);

                    // Red headband
                    const bandGeo = new THREE.TorusGeometry(0.26, 0.025, 4, 16, Math.PI);
                    const bandMat = new THREE.MeshStandardMaterial({ color: 0xcc2233 });
                    const band = new THREE.Mesh(bandGeo, bandMat);
                    band.position.set(0, 1.6, 0);
                    band.rotation.x = -0.3;
                    group.add(band);
                    // Bow
                    const bowGeo = new THREE.BoxGeometry(0.1, 0.06, 0.03);
                    const bow = new THREE.Mesh(bowGeo, bandMat.clone());
                    bow.position.set(0.15, 1.63, -0.1);
                    group.add(bow);

                    // Eyes (large, expressive)
                    const eyeGeo = new THREE.SphereGeometry(0.04, 8, 8);
                    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x553322 });
                    const lEye = new THREE.Mesh(eyeGeo, eyeMat);
                    lEye.position.set(-0.08, 1.5, 0.22);
                    group.add(lEye);
                    const rEye = new THREE.Mesh(eyeGeo, eyeMat.clone());
                    rEye.position.set(0.08, 1.5, 0.22);
                    group.add(rEye);

                    cfg.bodyMesh = torso;
                }

                // Position offset
                const offset = i === 0 ? new THREE.Vector3(-2.5, 0, 1.5) : new THREE.Vector3(2.5, 0, 1.5);
                group.position.set(offset.x, 0, offset.z + 10);

                scene.add(group);

                this.members.push({
                    ...cfg,
                    mesh: group,
                    bodyMesh: cfg.bodyMesh,
                    alive: true,
                    offset,
                    attackTimer: 0
                });
            });
        },

        update(dt, heroPos) {
            this.members.forEach(bot => {
                if (!bot.alive || !bot.mesh) return;

                const targetPos = new THREE.Vector3(
                    heroPos.x + bot.offset.x,
                    0,
                    heroPos.z + bot.offset.z
                );

                bot.mesh.position.lerp(targetPos, 0.04);

                const time = Date.now() * 0.001;
                const hero = window.game.hero;
                if (hero && hero.mesh) {
                    bot.mesh.rotation.y = hero.mesh.rotation.y;
                }
            });
        },

        takeDamage(index, amount) {
            const bot = this.members[index];
            if (!bot || !bot.alive) return;

            bot.hp -= amount;
            if (bot.hp <= 0) {
                bot.hp = 0;
                bot.alive = false;
                if (bot.mesh) {
                    bot.mesh.scale.set(0.5, 0.5, 0.5);
                    setTimeout(() => {
                        if (bot.mesh && bot.mesh.parent) bot.mesh.parent.remove(bot.mesh);
                    }, 500);
                }
            }

            if (bot.bodyMesh) {
                const origColor = bot.bodyMesh.material.color.getHex();
                bot.bodyMesh.material.color.setHex(0xff4444);
                setTimeout(() => {
                    if (bot.bodyMesh) bot.bodyMesh.material.color.setHex(origColor);
                }, 150);
            }
        },

        healAll(amount) {
            this.members.forEach(bot => {
                if (bot.alive) bot.hp = Math.min(bot.maxHp, bot.hp + amount);
            });
        },

        reset() {
            this.members.forEach(m => {
                if (m.mesh && m.mesh.parent) m.mesh.parent.remove(m.mesh);
            });
            this.members = [];
        }
    };

    window.game = window.game || {};
    window.game.party = Party;
})();
