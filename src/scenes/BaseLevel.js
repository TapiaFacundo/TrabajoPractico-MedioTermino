import { LEVELS } from "../config/levels.js";
import { BAND_TOP, BAND_BOTTOM } from "../utils/constants.js";
import HazardSystem from "../utils/HazardSystem.js";
import NpcManager from "../utils/NpcManager.js";

export default class BaseLevel extends Phaser.Scene {
  preload() {
    this.load.image("fondo", "assets/fondo.png");
    this.load.spritesheet("correr", "assets/correr.png", {
      frameWidth: 32,
      frameHeight: 32,
    });
    this.load.spritesheet("pegar", "assets/pegar.png", {
      frameWidth: 32,
      frameHeight: 32,
    });

    // Objetos que caen (imágenes fijas de 64x64).
    for (const obj of ["aire", "maceta", "radio"]) {
      this.load.image(obj, "assets/" + obj + ".png");
    }

    NpcManager.preload(this);
  }

  create() {
    this.cfg = LEVELS[this.scene.key];
    this.score = 0;
    this.isPushing = false;

    // Fondo (960x540, calzado a la pantalla).
    this.add.image(this.scale.width / 2, this.scale.height / 2, "fondo");

    this.createPlayer();

    this.npcManager = new NpcManager(this);
    this.npcManager.create();

    this.hazards = new HazardSystem(this);
    this.hazards.start();
  }

  createPlayer() {
    this.anims.create({
      key: "player_walk",
      frames: this.anims.generateFrameNumbers("correr", { start: 0, end: 5 }),
      frameRate: 10,
      repeat: -1,
    });
    this.anims.create({
      key: "player_push",
      frames: this.anims.generateFrameNumbers("pegar", { start: 0, end: 6 }),
      frameRate: 18,
      repeat: 0,
    });

    const midBand = (BAND_TOP + BAND_BOTTOM) / 2;
    this.player = this.physics.add.sprite(120, midBand, "correr");
    this.player.setScale(2.5);
    this.player.setOrigin(0.5, 0.875); // anclo por los pies (fila 28 de 32)
    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D");
    this.input.keyboard.on("keydown-SPACE", () => this.tryPush());
  }

  update() {
    this.movePlayer();
    this.npcManager.update();
  }

  movePlayer() {
    const body = this.player.body;
    body.setVelocity(0);

    // Mientras empuja, no se mueve ni cambia de animación.
    if (!this.isPushing) {
      const speed = 220;
      const left = this.cursors.left.isDown || this.keys.A.isDown;
      const right = this.cursors.right.isDown || this.keys.D.isDown;
      const up = this.cursors.up.isDown || this.keys.W.isDown;
      const down = this.cursors.down.isDown || this.keys.S.isDown;

      if (left) {
        body.setVelocityX(-speed);
        this.player.setFlipX(true);
      } else if (right) {
        body.setVelocityX(speed);
        this.player.setFlipX(false);
      }
      if (up) body.setVelocityY(-speed);
      else if (down) body.setVelocityY(speed);

      const moving = left || right || up || down;
      if (moving) {
        this.player.anims.play("player_walk", true);
      } else {
        this.player.anims.stop();
        this.player.setTexture("correr", 0);
      }
    }

    // Profundidad del jugador (siempre).
    this.player.y = Phaser.Math.Clamp(this.player.y, BAND_TOP, BAND_BOTTOM);
    this.player.setDepth(this.player.y);
  }

  tryPush() {
    if (this.isPushing) return;
    this.isPushing = true;
    this.player.body.setVelocity(0);
    this.player.play("player_push");

    const dir = this.player.flipX ? -1 : 1; // hacia donde mira el jugador
    const hitFrame = 4; // cuadro donde conecta el golpe

    // El empujón se ejecuta en el cuadro del impacto, no al apretar.
    this.player.on(
      "animationupdate",
      function onFrame(anim, frame) {
        if (frame.index >= hitFrame + 1) {
          this.npcManager.pushNearest(this.player.x, this.player.y, dir);
          this.player.off("animationupdate", onFrame);
        }
      },
      this,
    );

    this.time.delayedCall(400, () => {
      this.isPushing = false;
    });
  }

  addScore(n) {
    this.score = Math.max(0, this.score + n); // no baja de 0
    console.log("Puntos:", this.score); // provisorio, hasta tener el HUD
  }
}