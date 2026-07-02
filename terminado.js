var Terminado = {
    
    preload: function(){
        
    },
    
    create: function(){
  		juego.stage.backgroundColor = "990000";

        var mensaje = juego.add.text(juego.width / 2, juego.height / 2, "VUELVE A INTENTARLO", {
            font: "28px Arial",
            fill: "#ffffff",
            align: "center"
        });

        mensaje.anchor.setTo(0.5);
    }
    
   
};
