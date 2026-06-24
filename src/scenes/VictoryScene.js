export default class VictoryScene extends Phaser.Scene {
  constructor() {
    super("VictoryScene");
  }

  create() {
    const { width, height } = this.scale;
    const score = this.registry.get("score") ?? 0;
    const lives = this.registry.get("lives") ?? 0;

    this.cameras.main.setBackgroundColor("#102a12");

    this.add
      .text(width / 2, height / 2 - 90, "¡GANASTE!", {
        fontFamily: "monospace",
        fontSize: "64px",
        color: "#6bd968",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 - 10, "Puntaje final: " + score, {
        fontFamily: "monospace",
        fontSize: "26px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 25, "Vidas restantes: " + lives, {
        fontFamily: "monospace",
        fontSize: "22px",
        color: "#cccccc",
      })
      .setOrigin(0.5);

    const btn = this.add
      .text(width / 2, height / 2 + 95, "Jugar de nuevo", {
        fontFamily: "monospace",
        fontSize: "24px",
        color: "#102a12",
        backgroundColor: "#6bd968",
        padding: { x: 18, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    btn.on("pointerdown", () => this.jugarDeNuevo());
  }

  jugarDeNuevo() {
    this.registry.set("score", 0);
    this.registry.set("lives", 3);
    this.scene.start("MenuScene");
  }
}