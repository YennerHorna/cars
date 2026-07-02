var juego = new Phaser.Game(290, 540, Phaser.CANVAS, "bloque_juego");

juego.state.add("Portada", Portada);
juego.state.add("Juego", Juego);
juego.state.add("Terminado", Terminado);
juego.state.start("Portada");

function iniciarJuego() {
    var botonPlay = document.getElementById("boton_play");
    var botonReiniciar = document.getElementById("boton_reiniciar");

    if (botonPlay) {
        botonPlay.style.display = "none";
    }

    if (botonReiniciar) {
        botonReiniciar.style.display = "none";
    }

    juego.state.start("Juego");
}

function reiniciarJuego() {
    iniciarJuego();
}
