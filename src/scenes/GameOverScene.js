export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super("GameOverScene");
  }

  create() {
    const { width, height } = this.scale;
    const score = this.registry.get("score") ?? 0;

    this.cameras.main.setBackgroundColor("#1a1a1a");

    this.add
      .text(width / 2, height / 2 - 80, "GAME OVER", {
        fontFamily: "monospace",
        fontSize: "64px",
        color: "#ff4444",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2, "Puntaje final: " + score, {
        fontFamily: "monospace",
        fontSize: "26px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    const btn = this.add
      .text(width / 2, height / 2 + 80, "Volver al menú", {
        fontFamily: "monospace",
        fontSize: "24px",
        color: "#1a1a1a",
        backgroundColor: "#ffffff",
        padding: { x: 18, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    btn.on("pointerdown", () => this.volverAlMenu());
  }

  volverAlMenu() {
    this.registry.set("score", 0); // reinicio el estado para una nueva partida
    this.registry.set("lives", 3);
    this.scene.start("MenuScene");
  }
}