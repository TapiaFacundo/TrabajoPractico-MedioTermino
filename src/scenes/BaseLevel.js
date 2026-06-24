import { LEVELS } from "../config/levels.js";
import { BAND_TOP, BAND_BOTTOM } from "../utils/constants.js";

export default class BaseLevel extends Phaser.Scene {
  preload() {
    this.load.image("fondo", "assets/fondo.png");
    this.load.spritesheet("correr", "assets/correr.png", {
      frameWidth: 32,
      frameHeight: 32,
    });

    // Los 4 colores de NPC caminando (4 cuadros cada uno).
    for (const color of ["azul", "verde", "amarillo", "rosa"]) {
      this.load.spritesheet("npc_" + color, "assets/npc_" + color + ".png", {
        frameWidth: 32,
        frameHeight: 32,
      });
    }
  }

  create() {
    this.cfg = LEVELS[this.scene.key];

    // El fondo es 960x540 igual que el juego, así que lo centro y queda calzado.
    this.add.image(this.scale.width / 2, this.scale.height / 2, "fondo");
    // Animación de caminar del jugador (los 6 cuadros de correr.png).
    this.anims.create({
      key: "player_walk",
      frames: this.anims.generateFrameNumbers("correr", { start: 0, end: 5 }),
      frameRate: 10,
      repeat: -1,
    });

    // El jugador arranca a la izquierda, parado sobre la vereda.
    const midBand = (BAND_TOP + BAND_BOTTOM) / 2;
    this.player = this.physics.add.sprite(120, midBand, "correr");
    this.player.setScale(2.5);
    this.player.setOrigin(0.5, 0.875); // anclo por los pies (fila 28 de 32)
    this.player.setCollideWorldBounds(true);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D");

    // Una animación de caminar por cada color (4 cuadros: 0 a 3).
    this.npcColors = ["azul", "verde", "amarillo", "rosa"];
    for (const color of this.npcColors) {
      this.anims.create({
        key: "walk_" + color,
        frames: this.anims.generateFrameNumbers("npc_" + color, {
          start: 0,
          end: 3,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }

    // Creo los NPC del nivel, repartidos por la vereda, cada uno de un color al azar.
    this.npcs = this.physics.add.group();
    for (let i = 0; i < this.cfg.npcCount; i++) {
      this.spawnNpc();
    }
  }

  update() {
    const speed = 220;
    const body = this.player.body;
    body.setVelocity(0);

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

    // Mantengo al jugador dentro de la banda de la vereda.
    this.player.y = Phaser.Math.Clamp(this.player.y, BAND_TOP, BAND_BOTTOM);
    this.player.setDepth(this.player.y);
    
    // Animación: camina si se mueve, queda quieto si no.
    const moving = left || right || up || down;
    if (moving) {
      this.player.anims.play("player_walk", true);
    } else {
      this.player.anims.stop();
      this.player.setFrame(0);
    }

    // Los NPC caminan solos de un lado a otro de la vereda.
    for (const npc of this.npcs.getChildren()) {
      npc.x += npc.dir * npc.speed * (1 / 60);
      if (npc.x < 40) npc.dir = 1;
      if (npc.x > this.scale.width - 40) npc.dir = -1;
      npc.setFlipX(npc.dir === 1);
      npc.setDepth(npc.y);
    }
  }

  spawnNpc() {
    const x = Phaser.Math.Between(250, this.scale.width - 60);
    const y = Phaser.Math.Between(BAND_TOP, BAND_BOTTOM);
    const color = Phaser.Utils.Array.GetRandom(this.npcColors);

    const npc = this.npcs.create(x, y, "npc_" + color);
    npc.setScale(2.5);
    npc.setOrigin(0.5, 0.9375); // anclo por los pies (fila 30 de 32)
    npc.color = color;
    npc.dir = Math.random() < 0.5 ? -1 : 1; // arranca yendo izq o der
    npc.speed = Phaser.Math.Between(30, 55);
    npc.play("walk_" + color);
  }
}
