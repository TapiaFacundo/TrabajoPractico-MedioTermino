# Movete Pelado

Juego 2D desarrollado en Phaser.js para el Trabajo Práctico Integrador de medio término.

**Autor:** Facundo Tapia

## Descripción

Movete Pelado es un juego de acción en vista lateral ambientado en la vereda de un
edificio. Desde los balcones y ventanas se desprenden objetos (aires acondicionados,
macetas, radios) que están por caer sobre los peatones distraídos. El jugador controla
a un personaje que debe empujar a esas personas fuera de la zona de peligro antes de
que el objeto impacte.

## Concepto: "Está mal, pero no tan mal"

Empujar a una persona por la calle está mal. Pero en este juego no está tan mal:
es la única forma de sacarla del lugar donde está por caerle un objeto encima.
La acción parece brusca y cuestionable, pero dentro del contexto del juego salva
a la persona de un daño mayor. El juego refuerza esta idea con su sistema de puntos:
premia el empujón justificado y a tiempo, y penaliza empujar sin necesidad o empujar
hacia el peligro.

## Controles

- **Flechas** o **WASD**: mover al personaje por la vereda (en las cuatro direcciones).
- **Barra espaciadora**: empujar al peatón más cercano hacia el lado que estás mirando.

## Objetivo

Salvar la cantidad mínima de peatones que pide cada nivel, sin quedarte sin vidas.
El puntaje y las vidas se mantienen a lo largo de los tres niveles.

## Mecánica principal

Cuando un objeto está por caer, aparece una marca roja parpadeante en el suelo como
aviso. Tenés unos segundos para llegar hasta el peatón en peligro y empujarlo fuera
de esa zona antes del impacto. El empujón es la mecánica central y está directamente
ligada al concepto del juego.

## Los tres niveles

El juego tiene tres niveles con dificultad progresiva (más peatones, más rescates
requeridos, peligros más frecuentes y menos tiempo de reacción):

- **Nivel 1:** introducción a la mecánica. Hay que salvar a 3 peatones.
- **Nivel 2:** más peatones y peligros más seguidos. Hay que salvar a 5.
- **Nivel 3:** el más difícil. Hay que salvar a 6 peatones y, además, aparece un
  NPC enemigo que patrulla la vereda.

## Sistema de puntos

Suman puntos:
- Salvar a un peatón empujándolo fuera del peligro a tiempo: **+100**

Restan puntos:
- Empujón innecesario (empujar a alguien que no estaba en peligro): **−25**
- Empujar a un peatón hacia otra zona de peligro: **−50**
- Dejar que un objeto le caiga encima a un peatón: **−50**

El puntaje nunca baja de 0.

## Vidas

El jugador empieza con **3 vidas**, que se mantienen entre niveles. Perdés una vida si:
- Te cae un objeto encima.
- Te toca el NPC enemigo del nivel 3.

Si te quedás sin vidas, aparece la pantalla de Game Over.

## Los NPC (peatones)

Los peatones caminan solos por la vereda, en distintos colores. No están controlados
por el jugador. Cuando un objeto está por caer cerca de uno, el jugador debe empujarlo
para salvarlo. Un rescate solo cuenta como tal si fue el jugador quien lo sacó del
peligro a tiempo.

## El NPC enemigo (Nivel 3)

En el último nivel aparece un NPC peligroso (un "pelado malo") no controlado por el
jugador, que patrulla la vereda de un lado a otro. Si toca al jugador, le quita una
vida (con un breve tiempo de invulnerabilidad para no encadenar golpes). Se lo puede
esquivar moviéndose hacia adelante o atrás en la vereda para salirse de su línea.

## Cómo jugar

El juego está publicado en:

(https://tapiafacundo.github.io/TrabajoPractico-MedioTermino/)

## Cómo ejecutarlo localmente

El proyecto usa módulos ES, así que necesita un servidor local (no se puede abrir el
`index.html` directamente con doble clic).

Opción 1 — con Visual Studio Code:
1. Instalá la extensión **Live Server**.
2. Abrí el proyecto y hacé clic derecho sobre `index.html` → "Open with Live Server".

Opción 2 — con Node.js:
1. Pararte en la carpeta del proyecto en la terminal.
2. Ejecutar `npx serve`.
3. Abrir la dirección que indique la terminal.

## Tecnologías utilizadas

- **Phaser 4.2.0** (motor de juego 2D)
- **JavaScript** (módulos ES)
- **HTML5 / CSS**

## Estructura del proyecto

```
.
├── index.html
├── README.md
├── assets/              # sprites, fondo y objetos
└── src/
    ├── main.js          # configuración y arranque del juego
    ├── config/
    │   └── levels.js    # configuración de cada nivel
    ├── scenes/          # escenas (menú, niveles, game over, victoria)
    └── utils/           # lógica separada (NPC, peligros, enemigo, HUD)
```