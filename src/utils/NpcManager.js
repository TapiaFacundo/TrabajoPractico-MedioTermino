import { BAND_TOP, BAND_BOTTOM } from "./constants.js";

const COLORS = ["azul", "verde", "amarillo", "rosa"];

// Maneja todo lo de los NPC: carga, creación, caminata y el empujón con su scoring.
export default class NpcManager {
  constructor(level) {
    this.level = level;
    this.colors = COLORS;
  }

  // Carga de sprites de NPC (caminar + pose de empujado).
  static preload(scene) {
    for (const color of COLORS) {
      scene.load.spritesheet("npc_" + color, "assets/npc_" + color + ".png", {
        frameWidth: 32,
        frameHeight: 32,
      });
      scene.load.image(
        "npc_empuje_" + color,
        "assets/npc_empuje_" + color + ".png",
      );
    }
  }

  create() {
    // Una animación de caminar por color.
    for (const color of this.colors) {
      this.level.anims.create({
        key: "walk_" + color,
        frames: this.level.anims.generateFrameNumbers("npc_" + color, {
          start: 0,
          end: 3,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }

    this.group = this.level.physics.add.group();
    for (let i = 0; i < this.level.cfg.npcCount; i++) {
      this.spawn();
    }
  }

  spawn() {
    const x = Phaser.Math.Between(250, this.level.scale.width - 60);
    const y = Phaser.Math.Between(BAND_TOP, BAND_BOTTOM);
    const color = Phaser.Utils.Array.GetRandom(this.colors);

    const npc = this.group.create(x, y, "npc_" + color);
    npc.setScale(2.5);
    npc.setOrigin(0.5, 0.9375); // anclo por los pies (fila 30 de 32)
    npc.color = color;
    npc.dir = Math.random() < 0.5 ? -1 : 1;
    npc.speed = Phaser.Math.Between(30, 55);
    npc.play("walk_" + color);
  }

  update() {
    for (const npc of this.group.getChildren()) {
      npc.x += npc.dir * npc.speed * (1 / 60);
      if (npc.x < 40) npc.dir = 1;
      if (npc.x > this.level.scale.width - 40) npc.dir = -1;
      npc.setFlipX(npc.dir === 1);
      npc.setDepth(npc.y);
    }
  }

  getChildren() {
    return this.group.getChildren();
  }

  // Busca el NPC más cercano a (x, y) y lo empuja hacia "dir".
  pushNearest(x, y, dir) {
    let target = null;
    let best = 90;
    for (const npc of this.group.getChildren()) {
      const d = Phaser.Math.Distance.Between(x, y, npc.x, npc.y);
      if (d < best) {
        best = d;
        target = npc;
      }
    }
    if (target) this.push(target, dir);
  }

  push(npc, dir) {
    const destX = Phaser.Math.Clamp(
      npc.x + dir * 140,
      30,
      this.level.scale.width - 30,
    );
    const estabaEnPeligro = !!this.level.hazards.warningAt(npc.x, 25);

    npc.anims.stop();
    npc.setTexture("npc_empuje_" + npc.color);
    npc.setFlipX(dir === -1);

    this.level.tweens.add({
      targets: npc,
      x: destX,
      duration: 200,
      ease: "Quad.out",
      onComplete: () => {
        const quedoEnPeligro = !!this.level.hazards.warningAt(npc.x);
        if (estabaEnPeligro && !quedoEnPeligro) {
          this.level.addScore(100);
          this.level.saved++;
          this.level.refreshHud();
          if (this.level.saved >= this.level.cfg.requiredSaves) {
            this.level.endLevel(true);
          }
        } else if (quedoEnPeligro) {
          this.level.addScore(-50);
        } else {
          this.level.addScore(-25);
        }

        // Se queda un toque en la pose de empujado antes de levantarse.
        this.level.time.delayedCall(250, () => {
          npc.play("walk_" + npc.color);
        });
      },
    });
  }
}