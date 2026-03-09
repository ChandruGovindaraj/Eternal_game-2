/* ═══════════════════════════════════════════════════════
   STORY MODULE — Narrative screens & cinematic text
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const Story = {
        currentChapter: 0,
        chapters: [
            {
                text: `In the beginning, there was only <span class="story-highlight">the Void</span> — an infinite darkness between dimensions.
                <br><br>A brilliant mind discovered how to open <span class="story-highlight">Gateways</span> — portals of pure energy that could bridge universes.
                <br><br>Glowing like a star, the first Void Gateway tore through reality...
                <br><br>And a new era began.`,
                delay: 0
            },
            {
                text: `Beyond the Gateway lay a world unlike any known to humankind.
                <br><br><span class="story-highlight">Terrestrial and non-terrestrial beings</span> — creatures of every form — lived in harmony across dimensions.
                <br><br>Humans joined this vast multiverse, discovering allies among species they never imagined.
                <br><br>For a time, peace reigned across the Voids.`,
                delay: 0
            },
            {
                text: `But from a <span class="story-highlight">suspicious dimension</span>, a dark force stirred.
                <br><br>Strange creatures of immense power burst through a rift, attacking the cities of the allied worlds.
                <br><br>Their power level was beyond comprehension. They hunted the weak, <span class="story-highlight">draining souls</span> to feed their master.
                <br><br>An evil unlike anything the multiverse had ever faced.`,
                delay: 0
            },
            {
                text: `<span class="story-highlight">Four Dark Lords</span> command this invasion:
                <br><br>⚔️ <span class="story-highlight">Stage 1 — The Shadow Horde</span>: Countless foot-soldiers that swarm and overwhelm.
                <br><br>🔥 <span class="story-highlight">Stage 2 — The Void Wardens</span>: Mid-grade warriors wielding dark energy.
                <br><br>💀 <span class="story-highlight">Stage 3 — The Three Servants</span>: Elite commanders who drain souls of the fallen.
                <br><br>👹 <span class="story-highlight">The Boss — Erebus, the Void Tyrant</span>: Supreme dark entity. Power beyond measure.`,
                delay: 0
            },
            {
                text: `But hope is not lost.
                <br><br>A <span class="story-highlight">Hero</span> rises — with loyal companions by their side.
                <br><br>Together with bot allies and warriors from across dimensions, they form a party of three.
                <br><br>They will fight through every stage, collect ancient powers, and face the darkness head-on.
                <br><br><span class="story-highlight">The battle for every Void begins now.</span>`,
                delay: 0
            }
        ],

        init() {
            this.currentChapter = 0;
        },

        show() {
            this.currentChapter = 0;
            this.renderChapter();
        },

        renderChapter() {
            const chapter = this.chapters[this.currentChapter];
            if (!chapter) {
                window.game.onStoryComplete();
                return;
            }

            const textEl = document.getElementById('story-text');
            const btnEl = document.getElementById('story-continue');

            textEl.innerHTML = '';
            textEl.style.opacity = 0;
            btnEl.style.opacity = 0;

            // Type-in effect
            setTimeout(() => {
                textEl.innerHTML = chapter.text;
                textEl.style.opacity = 1;
                textEl.style.transition = 'opacity 1s ease';
            }, 300);

            setTimeout(() => {
                btnEl.style.opacity = 1;
                btnEl.style.transition = 'opacity 0.5s ease';
                btnEl.querySelector('span').textContent =
                    this.currentChapter < this.chapters.length - 1 ? 'CONTINUE' : 'BEGIN THE BATTLE';
            }, 1500);
        },

        nextChapter() {
            if (window.game.audio) window.game.audio.playUiClick();
            this.currentChapter++;
            if (this.currentChapter >= this.chapters.length) {
                window.game.onStoryComplete();
            } else {
                this.renderChapter();
            }
        }
    };

    window.game = window.game || {};
    window.game.story = Story;
})();
