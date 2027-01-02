// Las escenas: [toma, segundos, lo que piensa el pibe, opciones]. Sin chistes y sin gloria: lo que cuesta cada paso.
// l: lugar. m: música (solo, peligro, caida, plata). ti: título que aparece. po: luces de patrullero. tr: rayo.
Noir.E={
  intro:{n:'La terminal',l:'honda',y:{bag:'#3a332c',bp:1},S:[
    ['negro',3.2,'Tres de la mañana y no para de llover desde el martes.'],
    ['lejos',6.2,'Me fui de casa con la mochila y lo que tenía puesto.'],
    ['pies',4.6,'Dormí en la terminal, en una obra, en un auto abandonado. Donde se podía.'],
    ['perfil',6,'Si no tenés nada, te cagan a palos igual. De aburridos.',{l:'cable'}],
    ['ellos',5.6,'Acá cada esquina tiene dueño. Y si no sabés de quién es, te lo hacen saber.',{po:1,l:'calle',q:['inspector','guardia','inspector','guardia']}],
    ['cara',4.6,'Me cansé de cruzarme de vereda. Ahora que se crucen ellos.'],
    ['espalda',6.5,'',{tr:1,ti:['La Docta','ZONA LIBERADA'],tt:900,l:'norte'}]]},
  // una por misión de La Fita: se ve al arrancarla
  q1:{n:'Dejá tu marca',S:[['arriba',4.4,'Quedaron cinco tirados y nadie vio nada. El Centro es así.',{q:'inspector',n:'otro'}],['espalda',4.8,'Me queda media lata. Con eso alcanza para que sepan que estuve.',{l:'cable'}]]},
  q2:{n:'Una vuelta',l:'cable',S:[['pies',3.8,'Firmé con un nombre inventado. Me gustó más que el mío.'],['perfil',4.8,'Me metí en un bar a secarme un rato. Ni me miraron.',{p:'brindar'}]]},
  q3:{n:'El que suelda de noche',l:'larga',S:[['trato',5,'En Güemes hay uno que suelda de noche. Le llevás lo tuyo y no te pregunta nada.'],['cara',3.8,'Mejor así. Yo tampoco hablo.']]},
  q4:{n:'Para que no tiemble',l:'honda',S:[['cara',4.4,'Una cosa es tenerlo guardado. Otra es salir sabiendo que lo vas a usar.'],['perfil',4.6,'Me tomé uno antes de salir, para que no me temblara la mano.',{p:'brindar'}]]},
  q5:{n:'La galería',m:'peligro',S:[['ellos',5,'Son diez guardias y hay una sola puerta.',{q:['guardia','guardia','guardia'],mv:.3}],['cara',4,'De ahí me sacaron a patadas de pendejo. Me acuerdo de la cara de cada uno.']]},
  q6:{n:'Luz prendida',l:'plaza',S:[['nadie',4.4,'Dejan una luz prendida para que pienses que hay gente. Siempre la misma.'],['pies',4.4,'No me da orgullo. Pero hace dos días que no como.']]},
  q7:{n:'El Comisario',m:'peligro',l:'norte',S:[['ellos',5.2,'El Comisario anda preguntando por mí. Con nombre y apellido.',{po:1,q:['urbano','comisario','urbano']}],['frente',4.8,'Siempre salí corriendo. Hoy no me muevo.']]},
  q8:{n:'Nueva Córdoba',l:'larga',S:[['arriba',4.6,'Cayó el Comisario y al otro día ya había otro sentado en la silla.',{q:'comisario',n:'otro'}],['lejos',5,'Nueva Córdoba es puro edificio. De noche no se ve ni un pedazo de cielo.']]},
  q9:{n:'Ocho paredes',l:'cable',S:[['espalda',4.8,'Ocho paredes en una noche. Que mañana las vean todos.'],['pies',3.8,'Es lo único que tengo para dejar.']]},
  q10:{n:'Ya me saludan',m:'peligro',S:[['frente',4.4,'Ahora me saludan en la calle. Mala señal: ya saben quién soy.'],['ellos',5.2,'Y cuando saben quién sos, no vienen de a uno.',{q:['rival','cordobes','sanjuanino','rival','esquina']}]]},
  q11:{n:'La oficina de arriba',m:'peligro',l:'larga',S:[['espalda',5,'A estos los maneja alguien que nunca baja a la calle.'],['cara',4.2,'Dicen que el Intendente no duerme. Algo habrá hecho.',{q:'intendente',n:'otro'}]]},
  q12:{n:'Lo que hay abajo',m:'peligro',l:'plaza',S:[['nadie',4.2,'Abajo de la plaza hay túneles. Lo que no quieren que se vea, lo bajan ahí.'],['pies',4.2,'Bajé con una linterna y cagado de miedo.']]},
  q13:{n:'Barro en los pies',l:'honda',S:[['pies',4,'Salí con barro hasta las rodillas y el olor no se me va.'],['ellos',5,'Los que antes me corrían ahora me miran de lejos.',{q:['cordobes','cordobes','cordobes'],mv:0}]]},
  q14:{n:'La Torre',m:'peligro',l:'norte',S:[['espalda',5.4,'Desde la pieza de mi vieja se ve la torre. De chico pensaba que ahí vivía gente bien.',{tr:1}],['cara',4.4,'En cada piso hay uno que sabe y se hace el boludo.']]},
  q15:{n:'El último',m:'peligro',l:'calle',S:[['ellos',5.6,'Al Coronel la ciudad le importa tres carajos. No quiere que la tenga otro.',{q:['militar','coronel','militar'],po:1}],['frente',4.8,'Ya no le tengo que pedir permiso a nadie.']]},
  fin:{n:'Sigue lloviendo',l:'honda',m:'solo',S:[['lejos',6,'Andan diciendo que la ciudad es mía. Las pelotas. No es de nadie.'],['perfil',5.6,'Me puse a contar los que ya no están y no terminé.'],['espalda',5.4,'En la terminal hay un pibe nuevo, con una mochila. Me vi clavado.',{l:'calle'}],['negro',5,'Y sigue lloviendo.',{ti:['La Docta',''],tt:2600}]]},
  // cosas que pasan una sola vez
  casa:{n:'Una llave',l:'plaza',m:'plata',S:[['espalda',4.8,'Es chiquita y se llueve, pero la llave la tengo yo.'],['cara',4.2,'La primera noche dormí con las zapatillas puestas, de costumbre.',{pe:1}]]},
  auto:{n:'De quién era',l:'larga',m:'plata',S:[['nadie',4.2,'No pregunté de quién era. Tampoco me dijeron.'],['perfil',4.6,'En la guantera quedó una foto de una familia. La dejé ahí.']]},
  fierro:{n:'Pesa menos',l:'cable',m:'peligro',S:[['trato',4.8,'Pensé que iba a ser más pesado.',{q:'rival'}],['cara',4.2,'Con esto en la cintura caminás distinto. Se te nota.']]},
  transa:{n:'El que compra',l:'honda',m:'peligro',S:[['trato',5.2,'Vender es una pavada. Lo jodido es cuando el que compra es un pibe del barrio.'],['arriba',4.6,'A uno me lo crucé a la semana, tirado en la vereda. No me conoció.',{q:'fisura',n:'otro',p:'floor'}],['perfil',4.2,'Esa noche conté la plata y no me pude dormir.']]},
  plata1:{n:'Billetes',l:'cable',m:'plata',S:[['perfil',4.8,'Nunca había tenido tantos billetes juntos.'],['pies',3.8,'Me compré unas llantas nuevas y revoleé las viejas a un cable.']]},
  plata2:{n:'El que cuenta',l:'larga',m:'plata',S:[['frente',4.6,'Con esta plata mi vieja no limpiaba más casas.'],['cara',4.2,'Le mandé la mitad. Me la devolvió sin decirme nada.']]},
  plata3:{n:'Arriba',l:'norte',m:'plata',S:[['espalda',5,'De acá arriba la gente ni se ve.'],['cara',4.2,'Ahora entiendo por qué los de arriba no bajan nunca.']]},
  preso:{n:'Calabozo',l:'calle',m:'caida',S:[['cara',5,'Te sacan los cordones y el cinto, y te meten con otros diez.',{pe:1,g:2.2}],['negro',3,'A la mañana te largan como si nada.']]},
  callejon:{n:'El callejón',l:'honda',m:'peligro',S:[['perfil',4.4,'Me agarraron de atrás, como a un gil.'],['espalda',4.4,'Desde esa noche voy por el medio de la calle y miro para atrás.',{l:'larga'}]]}};
