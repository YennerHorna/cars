var fondo;
var carro;
var cursores;
var enemigos;
var timer;
var timerPuntos;
var puntos;
var vidas;
var textoPuntos;
var corazones;
var nivelPausado;
var nivel;
var puntosNivel;
var velocidadEnemigos;
var escalaCarros = 0.18;
var nombreJugador = "@yenner horna";
var musicaFondo;
var sonidoExplosion;

function ajustarColisionCarro(sprite) {
    sprite.body.setSize(115, 255, 30, 80);
}

function dibujarCorazon(grafico, x, y, color) {
    var tamano = 4;
    var forma = [
        "01100110",
        "11111111",
        "11111111",
        "01111110",
        "00111100",
        "00011000"
    ];
    var borde = [
        "01100110",
        "11111111",
        "11111111",
        "11111111",
        "01111110",
        "00111100",
        "00011000"
    ];
    var inicioX = x - 16;
    var inicioY = y - 14;

    grafico.clear();

    grafico.beginFill(0x000000, 1);
    for (var by = 0; by < borde.length; by++) {
        for (var bx = 0; bx < borde[by].length; bx++) {
            if (borde[by].charAt(bx) === "1") {
                grafico.drawRect(inicioX + bx * tamano, inicioY + by * tamano, tamano, tamano);
            }
        }
    }
    grafico.endFill();

    grafico.beginFill(color, 1);
    for (var fy = 0; fy < forma.length; fy++) {
        for (var fx = 0; fx < forma[fy].length; fx++) {
            if (forma[fy].charAt(fx) === "1") {
                grafico.drawRect(inicioX + fx * tamano, inicioY + (fy + 1) * tamano, tamano, tamano);
            }
        }
    }
    grafico.endFill();

    grafico.beginFill(0xffffff, color === 0xe82b2b ? 1 : 0.15);
    grafico.drawRect(inicioX + tamano, inicioY + tamano * 2, tamano, tamano);
    grafico.endFill();
}

var Portada = {

    preload: function(){
        juego.load.image("bg", "img/bg.png");
    },

    create: function(){
        fondo = juego.add.tileSprite(0, 0, 290, 540, "bg");

        var panel = juego.add.graphics(0, 0);
        panel.beginFill(0x000000, 0.65);
        panel.drawRoundedRect(25, 105, 240, 315, 14);
        panel.endFill();

        var nombreJuego = juego.add.text(juego.width / 2, 170, "RUNNER\nCARS", {
            font: "32px Arial",
            fill: "#ffffff",
            align: "center",
            wordWrap: true,
            wordWrapWidth: 210
        });
        nombreJuego.anchor.setTo(0.5);

        var autor = juego.add.text(juego.width / 2, 390, nombreJugador, {
            font: "16px Arial",
            fill: "#ffffff",
            align: "center",
            wordWrap: true,
            wordWrapWidth: 205
        });
        autor.anchor.setTo(0.5);

        var teclaEspacio = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);
        teclaEspacio.onDown.add(function(){
            iniciarJuego();
        }, this);
    }

};

var Juego = {

    preload: function(){
        juego.load.image("bg", "img/bg.png");
        juego.load.spritesheet("carro", "img/jugador.png", 175, 375, 3);
        juego.load.image("carroMalo", "img/enemigo1.png");
        juego.load.image("carroMalo2", "img/enemigo2.png");
        juego.load.image("gasolina", "img/gas.png");
        juego.load.spritesheet("explosion", "img/explosion.png", 108, 108, 14);
        juego.load.audio("musicaFondo", "music/fondo.mp3");
        juego.load.audio("sonidoExplosion", "music/explosion.mp3");
    },

    create: function(){
        juego.physics.startSystem(Phaser.Physics.ARCADE);
        puntos = 0;
        puntosNivel = 0;
        vidas = 3;
        nivel = 1;
        velocidadEnemigos = 240;
        nivelPausado = false;

        fondo = juego.add.tileSprite(0, 0, 290, 540, "bg");

        musicaFondo = juego.add.audio("musicaFondo");
        musicaFondo.loop = true;
        musicaFondo.volume = 0.35;
        musicaFondo.play();

        sonidoExplosion = juego.add.audio("sonidoExplosion");
        sonidoExplosion.volume = 0.7;

        carro = juego.add.sprite(juego.width / 2, 496, "carro");
        carro.anchor.setTo(0.5);
        carro.scale.setTo(escalaCarros);
        carro.frame = 1;
        juego.physics.arcade.enable(carro);
        ajustarColisionCarro(carro);

        enemigos = juego.add.group();
        enemigos.enableBody = true;
        enemigos.physicsBodyType = Phaser.Physics.ARCADE;
        enemigos.createMultiple(20, "carroMalo");
        enemigos.setAll("anchor.x", 0.5);
        enemigos.setAll("anchor.y", 0.5);
        enemigos.setAll("scale.x", escalaCarros);
        enemigos.setAll("scale.y", escalaCarros);
        enemigos.setAll("outOfBoundsKill", false);
        enemigos.setAll("checkWorldBounds", false);

        this.programarSiguienteEnemigo();

        timerPuntos = juego.time.events.loop(5000, this.sumarPunto, this);

        var fondoHud = juego.add.graphics(0, 0);
        fondoHud.beginFill(0x000000, 0.5);
        fondoHud.drawRoundedRect(10, 8, 270, 44, 7);
        fondoHud.endFill();

        textoPuntos = juego.add.text(12, 14, "Puntos: 0", {
            font: "18px Arial",
            fill: "#ffffff"
        });

        corazones = [
            juego.add.graphics(0, 0),
            juego.add.graphics(0, 0),
            juego.add.graphics(0, 0)
        ];
        this.actualizarCorazones();

        this.mostrarAvisoNivel();

        cursores = juego.input.keyboard.createCursorKeys();
    },

    update: function(){
        if (nivelPausado) {
            return;
        }

        fondo.tilePosition.y += 3;

        juego.physics.arcade.overlap(carro, enemigos, this.choqueEnemigo, null, this);

        this.limpiarObstaculos(enemigos);

        if (cursores.right.isDown && carro.position.x < 245){
            carro.frame = 2;
            carro.position.x += 5;
        } else if (cursores.left.isDown && carro.position.x > 45){
            carro.frame = 0;
            carro.position.x -= 5;
        } else {
            carro.frame = 1;
        }
    },

    crearCarroMalo: function(){
        var posicion = this.buscarPosicionLibre(enemigos);

        if (posicion === null) {
            this.programarSiguienteEnemigo();
            return;
        }

        var enemigo = enemigos.getFirstDead();

        if (!enemigo) {
            this.programarSiguienteEnemigo();
            return;
        }

        var texturaEnemigo = nivel === 1 ? "carroMalo" : this.elegirEnemigoNivelDos();

        enemigo.physicsBodyType = Phaser.Physics.ARCADE;
        enemigo.loadTexture(texturaEnemigo);
        enemigo.reset(posicion*73, 0);
        enemigo.body.enable = true;
        enemigo.body.velocity.y = this.calcularVelocidadEnemigo(texturaEnemigo);
        enemigo.anchor.setTo(0.5);
        this.ajustarEnemigo(enemigo, texturaEnemigo);
        this.programarSiguienteEnemigo();
    },

    calcularVelocidadEnemigo: function(textura){
        if (textura === "gasolina") {
            return 240 + juego.rnd.integerInRange(0, 45);
        }

        return velocidadEnemigos + juego.rnd.integerInRange(0, nivel === 1 ? 45 : 110);
    },

    elegirEnemigoNivelDos: function(){
        return juego.rnd.pick(["carroMalo2", "gasolina"]);
    },

    ajustarEnemigo: function(enemigo, textura){
        if (textura === "gasolina") {
            enemigo.scale.setTo(1);
            enemigo.body.setSize(86, 124, 0, 0);
            return;
        }

        enemigo.scale.setTo(escalaCarros);
        ajustarColisionCarro(enemigo);
    },

    programarSiguienteEnemigo: function(){
        if (nivelPausado) {
            return;
        }

        var retraso = nivel === 1
            ? juego.rnd.integerInRange(550, 2100)
            : juego.rnd.integerInRange(250, 1250);

        timer = juego.time.events.add(retraso, this.crearCarroMalo, this);

        if (nivel === 2 && juego.rnd.integerInRange(1, 100) <= 28) {
            juego.time.events.add(retraso + juego.rnd.integerInRange(160, 360), this.crearCarroMalo, this);
        }
    },

    buscarPosicionLibre: function(grupo){
        var posiciones = [1, 2, 3];
        var enemigosPorCarril = {
            1: 0,
            2: 0,
            3: 0
        };

        grupo.forEachAlive(function(objeto){
            var posicionOcupada = Math.round(objeto.position.x / 73);

            if (enemigosPorCarril[posicionOcupada] !== undefined) {
                enemigosPorCarril[posicionOcupada] += 1;
            }

            if (objeto.position.y < 80) {
                var indice = posiciones.indexOf(posicionOcupada);

                if (indice !== -1) {
                    posiciones.splice(indice, 1);
                }
            }
        }, this);

        for (var carril = 1; carril <= 3; carril++) {
            if (enemigosPorCarril[carril] >= 2) {
                var indiceCarril = posiciones.indexOf(carril);

                if (indiceCarril !== -1) {
                    posiciones.splice(indiceCarril, 1);
                }
            }
        }

        if (posiciones.length === 0) {
            return null;
        }

        return posiciones[Math.floor(Math.random()*posiciones.length)];
    },

    limpiarObstaculos: function(grupo){
        grupo.forEachAlive(function(obstaculo){
            if (obstaculo.y > juego.height + 80) {
                obstaculo.kill();
            }
        }, this);
    },

    mostrarExplosion: function(x, y){
        sonidoExplosion.play();

        var explosion = juego.add.sprite(x, y, "explosion");
        explosion.anchor.setTo(0.5);
        explosion.scale.setTo(0.45);
        explosion.frame = 1;
        explosion.bringToTop();
        explosion.animations.add("estallar", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
        explosion.animations.play("estallar", 60, false, true);
    },

    perderVida: function(){
        vidas -= 1;
        this.actualizarCorazones();

        if (vidas <= 0) {
            this.mostrarPerdida();
        }
    },

    actualizarCorazones: function(){
        for (var i = 0; i < corazones.length; i++) {
            dibujarCorazon(corazones[i], 202 + (i * 28), 28, i < vidas ? 0xe82b2b : 0x1a1a1a);
        }
    },

    choqueEnemigo: function(carro, enemigo){
        if (!enemigo.alive) {
            return;
        }

        enemigo.body.enable = false;
        this.mostrarExplosion(enemigo.x, enemigo.y);
        enemigo.kill();
        this.perderVida();
    },

    sumarPunto: function(){
        if (nivelPausado) {
            return;
        }

        puntos += 1;
        puntosNivel += 1;
        textoPuntos.text = "Puntos: " + puntos;

        if (puntosNivel >= 3) {
            if (nivel === 1) {
                this.iniciarSegundoNivel();
            } else {
                this.mostrarVictoria();
            }
        }
    },

    iniciarSegundoNivel: function(){
        nivel = 2;
        puntosNivel = 0;
        velocidadEnemigos = 500;

        enemigos.callAll("kill");

        juego.time.events.remove(timer);
        this.programarSiguienteEnemigo();

        this.mostrarAvisoNivel();
    },

    mostrarAvisoNivel: function(){
        var grupoAviso = juego.add.group();

        var panel = juego.add.graphics(0, 0);
        panel.beginFill(0x000000, 0.7);
        panel.drawRoundedRect(juego.width / 2 - 95, juego.height / 2 - 55, 190, 110, 12);
        panel.endFill();
        grupoAviso.add(panel);

        var etiqueta = juego.add.text(juego.width / 2, juego.height / 2 - 18, "NIVEL", {
            font: "22px Arial",
            fill: "#ffffff",
            align: "center"
        });
        etiqueta.anchor.setTo(0.5);
        grupoAviso.add(etiqueta);

        var numero = juego.add.text(juego.width / 2, juego.height / 2 + 24, nivel.toString(), {
            font: "38px Arial",
            fill: "#ffff00",
            align: "center"
        });
        numero.anchor.setTo(0.5);
        grupoAviso.add(numero);

        grupoAviso.alpha = 0;

        var aparecer = juego.add.tween(grupoAviso).to({ alpha: 1 }, 250, Phaser.Easing.Linear.None);
        var desaparecer = juego.add.tween(grupoAviso).to({ alpha: 0 }, 450, Phaser.Easing.Linear.None, false, 900);

        aparecer.onComplete.add(function(){
            desaparecer.start();
        }, this);

        desaparecer.onComplete.add(function(){
                grupoAviso.destroy();
        }, this);

        aparecer.start();
    },

    mostrarPerdida: function(){
        this.detenerJuego();
        this.mostrarMensajeFinal("VUELVE A INTENTARLO");
    },

    mostrarVictoria: function(){
        this.detenerJuego();
        this.mostrarMensajeFinal("GANASTE");
    },

    detenerJuego: function(){
        nivelPausado = true;
        juego.time.events.remove(timer);
        juego.time.events.remove(timerPuntos);
        musicaFondo.stop();

        enemigos.setAll("body.velocity.y", 0);
    },

    mostrarMensajeFinal: function(texto){
        var capa = juego.add.graphics(0, 0);
        capa.beginFill(0x000000, 0.55);
        capa.drawRect(0, 0, juego.width, juego.height);
        capa.endFill();

        var panel = juego.add.graphics(0, 0);
        panel.beginFill(0x000000, 0.7);
        panel.drawRoundedRect(25, 145, 240, 245, 14);
        panel.endFill();

        var mensaje = juego.add.text(juego.width / 2, 220, texto, {
            font: "25px Arial",
            fill: "#ffffff",
            align: "center",
            wordWrap: true,
            wordWrapWidth: 210
        });

        mensaje.anchor.setTo(0.5);

        var puntosFinales = juego.add.text(juego.width / 2, 280, "Puntos: " + puntos, {
            font: "18px Arial",
            fill: "#ffff00",
            align: "center",
            wordWrap: true,
            wordWrapWidth: 210
        });
        puntosFinales.anchor.setTo(0.5);

        var botonReiniciar = document.getElementById("boton_reiniciar");

        if (botonReiniciar) {
            botonReiniciar.style.display = "block";
        }
    }

};
