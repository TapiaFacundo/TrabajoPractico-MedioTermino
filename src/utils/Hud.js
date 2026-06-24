// Muestra el estado del juego en pantalla: nivel, puntaje, vidas y rescatados.
export default class Hud {
  constructor(level) {
    this.level = level;
    this.text = level.add
      .text(16, 14, "", {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setScrollFactor(0)
      .setDepth(1000); // siempre por encima de todo
  }

  update({ level, score, lives, saved, required }) {
    this.text.setText(
      `Nivel ${level}    Puntos: ${score}    Vidas: ${lives}    ` +
        `Rescatados: ${saved}/${required}`,
    );
  }
}