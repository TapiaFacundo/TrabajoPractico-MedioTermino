import { BAND_TOP, BAND_BOTTOM, COLUMN_HALF } from "./constants.js";

// Maneja los peligros: el aviso en el piso, la caída del objeto y el impacto.
// Separado del BaseLevel para no mezclar la lógica del nivel con la de los peligros.
export default class HazardSystem {
  constructor(level) {
    this.level = level;
    this.warnings = [];
    this.objectKeys = ["aire", "maceta", "radio"];
  }

  start() {
    this.timer = this.level.time.addEvent({
      delay: this.level.cfg.hazardInterval,
      loop: true,
      callback: this.spawn,
      callbackScope: this,
    });
  }

  // ¿Hay un peligro activo sobre esta x? La usa el empujón.
  warningAt(x, margen = 0) {
    return (
      this.warnings.find((w) => Math.abs(w.x - x) <= COLUMN_HALF + margen) ||
      null
    );
  }

  spawn() {
    const npcs = this.level.npcManager.getChildren();
    let x, y;

    // 85% de las veces apunto a un NPC al azar; si no, a un punto cualquiera.
    if (npcs.length > 0 && Math.random() < 0.85) {
      const target = Phaser.Utils.Array.GetRandom(npcs);
      x = target.x;
      y = target.y;
    } else {
      x = Phaser.Math.Between(60, this.level.scale.width - 60);
      y = Phaser.Math.Between(BAND_TOP, BAND_BOTTOM);
    }

    // Marca de aviso en el piso (elipse roja que parpadea).
    const mark = this.level.add.ellipse(
      x,
      y,
      COLUMN_HALF * 2,
      24,
      0xff0000,
      0.8,
    );
    mark.setStrokeStyle(3, 0xffffff, 0.9); // borde blanco para que resalte
    mark.setDepth(1);
    this.level.tweens.add({
      targets: mark,
      alpha: 0.35,
      yoyo: true,
      repeat: -1,
      duration: 300,
    });

    // NPCs que estaban en la zona al aparecer el aviso (candidatos a rescate).
    const amenazados = this.level.npcManager
      .getChildren()
      .filter((npc) => Math.abs(npc.x - x) <= COLUMN_HALF);

    const warning = { x, y, mark, amenazados };
    this.warnings.push(warning);

    // Cuando termina el aviso, cae el objeto sobre la marca.
    this.level.time.delayedCall(this.level.cfg.warningTime, () => {
      this.drop(warning);
    });
  }

  remove(warning) {
    this.warnings = this.warnings.filter((w) => w !== warning);
    warning.mark.destroy();
  }

  drop(warning) {
    // El objeto arranca arriba de la pantalla y cae hasta la marca.
    const key = Phaser.Utils.Array.GetRandom(this.objectKeys);
    const obj = this.level.add.image(warning.x, -40, key);
    obj.setScale(1.2);
    obj.setDepth(warning.y); // mismo criterio de profundidad que los personajes

    this.level.tweens.add({
      targets: obj,
      y: warning.y,
      duration: 600,
      ease: "Quad.in", // acelera al caer, como la gravedad
      onComplete: () => {
        this.impact(warning, obj);
      },
    });
  }

  impact(warning, obj) {
    this.level.cameras.main.shake(120, 0.006);
    this.level.tweens.add({
      targets: obj,
      scaleY: 0.6,
      alpha: 0,
      duration: 220,
      onComplete: () => obj.destroy(),
    });

    // 1) Daño: a quien esté FÍSICAMENTE en la zona cuando cae el objeto.
    for (const npc of this.level.npcManager.getChildren()) {
      if (Math.abs(npc.x - warning.x) <= COLUMN_HALF) {
        this.level.addScore(-50); // le pegó
        npc.setTint(0xff6666);
        this.level.time.delayedCall(300, () => npc.clearTint());
      }
    }

    // 2) Rescate: a los que YO saqué de este peligro y ya no están en la zona.
    for (const npc of warning.amenazados) {
      if (!npc.active) continue;
      const sigueEnZona = Math.abs(npc.x - warning.x) <= COLUMN_HALF;
      if (!sigueEnZona && npc.salvadoPorMi) {
        this.level.registrarRescate();
        npc.salvadoPorMi = false; // reseteo para el próximo peligro
      }
    }

    // El jugador también recibe el golpe si está en la zona.
    const player = this.level.player;
    if (Math.abs(player.x - warning.x) <= COLUMN_HALF) {
      this.level.loseLife();
    }

    this.remove(warning);
  }

  stop() {
    if (this.timer) this.timer.remove();
  }
}