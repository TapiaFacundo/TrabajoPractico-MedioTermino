import { BAND_TOP, BAND_BOTTOM } from "./constants.js";

// NPC peligroso del último nivel: patrulla la vereda y quita vidas al tocar al jugador.
export default class Enemy {
  constructor(level) {
    this.level = level;
  }

  static preload(scene) {
    scene.load.spritesheet("correr_malo", "assets/correr_malo.png", {
      frameWidth: 32,
      frameHeight: 32,
    });
    scene.load.spritesheet("pegar_malo", "assets/pegar_malo.png", {
      frameWidth: 32,
      frameHeight: 32,
    });
  }

  create() {
    if (!this.level.anims.exists("enemy_walk")) {
      this.level.anims.create({
        key: "enemy_walk",
        frames: this.level.anims.generateFrameNumbers("correr_malo", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    const midBand = (BAND_TOP + BAND_BOTTOM) / 2;
    this.sprite = this.level.physics.add.sprite(
      this.level.scale.width - 80,
      midBand,
      "correr_malo",
    );
    this.sprite.setScale(2.7);
    this.sprite.setOrigin(0.5, 0.875);
    this.sprite.dir = -1; // arranca yendo a la izquierda
    this.sprite.speed = 90;
    this.sprite.play("enemy_walk");
    this.canHit = true; // para no restar vida en cada frame mientras toca
  }

  update() {
    const e = this.sprite;
    e.x += e.dir * e.speed * (1 / 60);
    if (e.x < 40) e.dir = 1;
    if (e.x > this.level.scale.width - 40) e.dir = -1;
    e.setFlipX(e.dir === -1);
    e.setDepth(e.y);

    // Contacto con el jugador: le quita una vida (con cooldown).
    const player = this.level.player;
    const dx = Math.abs(e.x - player.x);
    const dy = Math.abs(e.y - player.y);
    if (dx < 28 && dy < 18 && this.canHit) {
      this.canHit = false;
      this.level.loseLife();

      // Empujón al jugador para separarlo, y cooldown de 1 segundo.
      player.x += e.dir * 60;
      this.level.time.delayedCall(1000, () => {
        this.canHit = true;
      });
    }
  }
}