export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2 - 90, 'CAÍDA LIBRE', {
        fontFamily: 'monospace',
        fontSize: '56px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 - 30, 'Empujalos antes de que les caiga algo encima', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#b8c0ff',
      })
      .setOrigin(0.5);

    const btn = this.add
      .text(width / 2, height / 2 + 60, '▶  JUGAR', {
        fontFamily: 'monospace',
        fontSize: '30px',
        color: '#15161f',
        backgroundColor: '#6bd968',
        padding: { x: 22, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => console.log('Botón JUGAR clickeado'));
  }
}