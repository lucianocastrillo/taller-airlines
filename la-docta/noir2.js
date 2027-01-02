// Las escenas: [toma, segundos, lo que piensa el pibe, opciones]. Sin chistes y sin gloria: lo que cuesta cada paso.
// l: lugar. m: música (solo, peligro, caida, plata). ti: título que aparece. po: luces de patrullero. tr: rayo.
Noir.E={
  intro:{n:'La terminal',l:'honda',y:{bag:'#3a332c',bp:1},S:[
    ['negro',4.6,'Mi hermano me llamó a las tres de la mañana. Dijo una dirección de Córdoba y cortó.',{hu:1}],
    ['lejos',6.2,'Me tomé el primer colectivo. Llegué de noche, lloviendo, con una mochila y nada más.'],
    ['nadie',5.6,'En la dirección no había nadie. La puerta abierta, la luz prendida, la comida servida.',{ro:1,hu:1}],
    ['cara',5.6,'Los vecinos dijeron que ahí no vivía nadie. Me lo dijeron mirando para otro lado.',{pe:1}],
    ['ellos',6,'Acá mandan ellos. La policía les abre la puerta y el barrio baja la persiana.',{ro:1,l:'calle',q:['inspector','guardia','inspector','guardia'],mv:0}],
    ['perfil',7.2,'Una mujer me paró en la plaza. La Fita. Me dijo: a tu hermano lo vi. Pero eso no se cuenta gratis.',{l:'cable'}],
    ['espalda',7,'No me vuelvo hasta encontrarlo.',{tr:1,hu:1,ti:['La Docta','ZONA LIBERADA'],tt:1100,l:'norte'}]]},
  // una por misión de La Fita: se ve al arrancarla
  q1:{n:'Dejá tu marca',S:[['arriba',4.4,'Cinco en el piso y todas las persianas bajaron juntas. Como si alguien hubiera contado hasta tres.',{q:'inspector',n:'otro'}],['espalda',4.8,'Me queda media lata. Escribí un nombre en la pared. Ya estaba escrito abajo.',{l:'cable'}]]},
  q2:{n:'Una vuelta',l:'cable',S:[['pies',3.8,'Firmé con un nombre inventado. Al rato alguien me llamó así por la calle.'],['perfil',4.8,'Entré a un bar a secarme. Me sirvieron lo de siempre. Nunca había entrado.',{p:'brindar'}]]},
  q3:{n:'El que suelda de noche',l:'larga',S:[['trato',5,'En Güemes hay uno que suelda de noche, sin máscara. Dice que la luz ya no le hace nada.'],['cara',3.8,'Me miró las manos mucho tiempo. Después me devolvió lo mío, tibio.']]},
  q4:{n:'Para que no tiemble',l:'honda',S:[['cara',4.4,'Lo tuve guardado debajo de la cama. De noche se movía un poco.'],['perfil',4.6,'Tomé uno para que no me temblara la mano. Tembló el vaso.',{p:'brindar'}]]},
  q5:{n:'La galería',m:'peligro',S:[['ellos',5,'Diez guardias y una sola puerta. Adentro de la galería siempre suena la misma canción.',{q:['guardia','guardia','guardia'],mv:.3}],['cara',4,'De chico me sacaron a patadas de ahí. Son los mismos. No envejecieron.']]},
  q6:{n:'Luz prendida',l:'plaza',S:[['nadie',4.4,'Dejan una luz prendida para que pienses que hay alguien. Hay alguien.'],['pies',4.4,'Hace dos días que no como. En la mesa había un plato servido, caliente.']]},
  q7:{n:'El Comisario',m:'peligro',l:'norte',S:[['ellos',5.2,'El Comisario pregunta por mí en las casas. Muestra una foto. En la foto estoy durmiendo.',{po:1,q:['urbano','comisario','urbano']}],['frente',4.8,'Toda la vida salí corriendo. Hoy me quedo quieto y que llegue.']]},
  q8:{n:'Nueva Córdoba',l:'larga',S:[['arriba',4.6,'Cayó el Comisario. A la mañana había otro en la silla, con el mismo anillo.',{q:'comisario',n:'otro'}],['lejos',5,'En Nueva Córdoba los ascensores suben solos de noche. Se abren, esperan, se cierran.']]},
  q9:{n:'Ocho paredes',l:'cable',S:[['espalda',4.8,'Ocho paredes en una noche. Conté nueve.'],['pies',3.8,'La pintura no seca. Hace una semana que no seca.']]},
  q10:{n:'Ya me saludan',m:'peligro',S:[['frente',4.4,'Ahora me saludan. Todos con la misma sonrisa, como si se la hubieran prestado.'],['ellos',5.2,'Cuando saben quién sos, no vienen de a uno. Vienen despacio.',{q:['rival','cordobes','sanjuanino','rival','esquina']}]]},
  q11:{n:'La oficina de arriba',m:'peligro',l:'larga',S:[['espalda',5,'Arriba hay una oficina con las cortinas cerradas. Las cortinas respiran.'],['cara',4.2,'El Intendente no duerme. Se sienta en el borde de la cama y escucha el zumbido.',{q:'intendente',n:'otro'}]]},
  q12:{n:'Lo que hay abajo',m:'peligro',l:'plaza',S:[['nadie',4.2,'Abajo de la plaza hay un pasillo. Mide más que la plaza.'],['pies',4.2,'Bajé con una linterna. Al fondo había otra linterna, bajando.']]},
  q13:{n:'Barro en los pies',l:'honda',S:[['pies',4,'Salí con barro hasta las rodillas. Abajo no había barro.'],['ellos',5,'Los que me corrían ahora me miran de lejos. Uno se persignó.',{q:['cordobes','cordobes','cordobes'],mv:0}]]},
  q14:{n:'La Torre',m:'peligro',l:'norte',S:[['espalda',5.4,'Desde la pieza de mi vieja se veía la torre. Ella corría la cortina y decía: esa no la mires.',{tr:1}],['cara',4.4,'En cada piso hay un hombre que sabe. Te abre la puerta, te mira y no dice nada.']]},
  q15:{n:'El último',m:'peligro',l:'calle',S:[['ellos',5.6,'El Coronel habla bajito. Hay que acercarse para oírlo. Nadie vuelve igual de tan cerca.',{q:['militar','coronel','militar'],po:1}],['frente',4.8,'Me dijo que me estaba esperando. Que hacía frío donde él estaba.']]},
  fin:{n:'Sigue lloviendo',l:'honda',m:'solo',S:[['lejos',6,'Dicen que la ciudad es mía. La ciudad no dijo nada.'],['perfil',5.6,'Conté a los que ya no están. Me dio uno de más.'],['espalda',5.4,'En la terminal hay un pibe nuevo, con una mochila. Está por sonar el teléfono.',{l:'calle'}],['negro',5,'Es martes.',{ti:['La Docta',''],tt:2600}]]},
  // cosas que pasan una sola vez
  casa:{n:'Una llave',l:'plaza',m:'plata',S:[['espalda',4.8,'Es chiquita y se llueve. La llave estaba en mi bolsillo desde antes.'],['cara',4.2,'La primera noche dormí vestido. A las cuatro alguien se sentó en la punta de la cama.',{pe:1}]]},
  auto:{n:'De quién era',l:'larga',m:'plata',S:[['nadie',4.2,'No pregunté de quién era. La radio ya estaba prendida, muy bajito.'],['perfil',4.6,'En la guantera había una foto de una familia. Uno tenía la cara raspada.']]},
  fierro:{n:'Pesa menos',l:'cable',m:'peligro',S:[['trato',4.8,'Pensé que iba a ser más pesado. Él dijo: pesa después.',{q:'rival'}],['cara',4.2,'Con esto encima los perros se callan cuando pasás.']]},
  transa:{n:'El que compra',l:'honda',m:'peligro',S:[['trato',5.2,'Vender es fácil. Difícil es cuando el que compra tiene tu misma campera.'],['arriba',4.6,'A la semana lo vi tirado en la vereda. Abrió los ojos y me preguntó qué hora era. Le dije. Lloró.',{q:'fisura',n:'otro',p:'floor'}],['perfil',4.2,'Esa noche conté la plata. La conté otra vez. Siempre faltaba lo mismo.']]},
  plata1:{n:'Billetes',l:'cable',m:'plata',S:[['perfil',4.8,'Nunca había tenido tantos billetes juntos. Todos tenían el mismo número.'],['pies',3.8,'Colgué las zapatillas viejas de un cable. A la mañana caminaban un poco.']]},
  plata2:{n:'El que cuenta',l:'larga',m:'plata',S:[['frente',4.6,'Con esta plata mi vieja no limpiaba más casas. Limpió una, toda la vida. Nunca dijo de quién.'],['cara',4.2,'Le mandé la mitad. Volvió en el mismo sobre, doblada distinto.']]},
  plata3:{n:'Arriba',l:'norte',m:'plata',S:[['espalda',5,'De acá arriba no se ve a nadie. Pero todos miran para acá.'],['cara',4.2,'Ahora entiendo por qué los de arriba no bajan nunca. Abajo los están esperando.']]},
  preso:{n:'Calabozo',l:'calle',m:'caida',S:[['cara',5,'Éramos once en la celda. Uno no parpadeaba. A las cinco ya éramos diez.',{pe:1,g:2.2}],['negro',3,'A la mañana te abren la puerta y te dicen gracias.']]},
  callejon:{n:'El callejón',l:'honda',m:'peligro',S:[['perfil',4.4,'Me agarraron de atrás. Antes de pegarme, uno me pidió perdón.'],['espalda',4.4,'Desde esa noche camino por el medio de la calle. El que viene atrás también.',{l:'larga'}]]}};
