// Las escenas: [toma, segundos, lo que piensa el pibe, opciones]. Sin chistes y sin gloria: lo que cuesta cada paso.
// l: lugar. m: música (solo, peligro, caida, plata). ti: título que aparece. po: luces de patrullero. tr: rayo.
Noir.E={
  intro:{n:'La terminal',l:'honda',y:{bag:'#3a332c',bp:1},S:[
    ['negro',3.2,'Tres de la mañana. Llueve desde el martes.'],
    ['lejos',6.2,'Me fui de casa con una mochila y lo puesto.'],
    ['pies',4.6,'Dormí en la terminal. Después en una obra. Después en un auto sin vidrios.'],
    ['perfil',6,'Nadie te roba cuando no tenés nada. Te pegan igual.',{l:'cable'}],
    ['ellos',5.6,'Acá todo tiene dueño. La esquina, la pared, el que duerme en la vereda.',{po:1,l:'calle',q:['inspector','guardia','inspector','guardia']}],
    ['cara',4.6,'Yo también quiero que alguien me tenga miedo.'],
    ['espalda',6.5,'',{tr:1,ti:['La Docta','ZONA LIBERADA'],tt:900,l:'norte'}]]},
  // una por misión de La Fita: se ve al arrancarla
  q1:{n:'Dejá tu marca',S:[['arriba',4.4,'Cinco tipos en el piso. Nadie vio nada. Así funciona el Centro.',{q:'inspector',n:'otro'}],['espalda',4.8,'Me queda media lata. La pared no pregunta de dónde venís.',{l:'cable'}]]},
  q2:{n:'Una vuelta',l:'cable',S:[['pies',3.8,'Firmé con un nombre que no es el mío. Es el primero que elijo.'],['perfil',4.8,'Entré a un bar a secarme. Nadie levantó la cabeza.',{p:'brindar'}]]},
  q3:{n:'El que suelda de noche',l:'larga',S:[['trato',5,'Hay un tipo en Güemes que suelda de noche. No pregunta para qué.'],['cara',3.8,'Yo tampoco le cuento.']]},
  q4:{n:'Para que no tiemble',l:'honda',S:[['cara',4.4,'El hierro pesa distinto cuando sabés que lo vas a usar.'],['perfil',4.6,'Un trago. No es para festejar. Es para que no me tiemble la mano.',{p:'brindar'}]]},
  q5:{n:'La galería',m:'peligro',S:[['ellos',5,'Diez guardias y una sola salida.',{q:['guardia','guardia','guardia'],mv:.3}],['cara',4,'De ahí me sacaron a patadas una vez. Me acuerdo de las caras.']]},
  q6:{n:'Luz prendida',l:'plaza',S:[['nadie',4.4,'En los barrios dejan la luz prendida para que parezca que hay alguien.'],['pies',4.4,'No estoy orgulloso. Tengo hambre.']]},
  q7:{n:'El Comisario',m:'peligro',l:'norte',S:[['ellos',5.2,'El Comisario averiguó mi nombre. El verdadero.',{po:1,q:['urbano','comisario','urbano']}],['frente',4.8,'Hasta ahora corrí. Esta noche espero.']]},
  q8:{n:'Nueva Córdoba',l:'larga',S:[['arriba',4.6,'Cayó uno. La vereda quedó igual de sucia.',{q:'comisario',n:'otro'}],['lejos',5,'En Nueva Córdoba los edificios tapan el cielo. Abajo siempre llueve un rato más.']]},
  q9:{n:'Ocho paredes',l:'cable',S:[['espalda',4.8,'Ocho paredes. Que cuando se levanten sepan que pasé.'],['pies',3.8,'El que no tiene nada, escribe.']]},
  q10:{n:'Ya me saludan',m:'peligro',S:[['frente',4.4,'Ahora me saludan. Es peor: quiere decir que me están mirando.'],['ellos',5.2,'Vienen de a varios. Ya no hay vuelta.',{q:['rival','cordobes','sanjuanino','rival','esquina']}]]},
  q11:{n:'La oficina de arriba',m:'peligro',l:'larga',S:[['espalda',5,'Arriba de todos hay una oficina. Arriba de la oficina, nadie sabe.'],['cara',4.2,'Dicen que el Intendente no duerme. Yo tampoco.',{q:'intendente',n:'otro'}]]},
  q12:{n:'Lo que hay abajo',m:'peligro',l:'plaza',S:[['nadie',4.2,'Abajo de la plaza hay otra ciudad. La usan para lo que no se muestra.'],['pies',4.2,'Bajé con una linterna y el miedo de siempre.']]},
  q13:{n:'Barro en los pies',l:'honda',S:[['pies',4,'Subí con barro en los pies. Todavía lo tengo.'],['ellos',5,'Los que mandaban me miran como yo los miraba.',{q:['cordobes','cordobes','cordobes'],mv:0}]]},
  q14:{n:'La Torre',m:'peligro',l:'norte',S:[['espalda',5.4,'La torre se ve desde la casa de mi vieja. Nunca se lo dije.',{tr:1}],['cara',4.4,'En cada piso hay alguien que cobró por callarse.']]},
  q15:{n:'El último',m:'peligro',l:'calle',S:[['ellos',5.6,'El Coronel no quiere la ciudad. Quiere que nadie la tenga.',{q:['militar','coronel','militar'],po:1}],['frente',4.8,'No me queda nadie a quien pedirle permiso.']]},
  fin:{n:'Llueve igual',l:'honda',m:'solo',S:[['lejos',6,'Dicen que la ciudad es mía. La ciudad no es de nadie.'],['perfil',5.6,'Conté los que faltan. Dejé de contar.'],['espalda',5.4,'Hay un pibe con una mochila parado donde empecé yo.',{l:'calle'}],['negro',5,'Llueve igual.',{ti:['La Docta',''],tt:2600}]]},
  // cosas que pasan una sola vez
  casa:{n:'Una llave',l:'plaza',m:'plata',S:[['espalda',4.8,'Cuatro paredes y una llave. Nunca tuve una llave.'],['cara',4.2,'La primera noche dormí vestido, por si había que correr.',{pe:1}]]},
  auto:{n:'De quién era',l:'larga',m:'plata',S:[['nadie',4.2,'No pregunté de quién era antes.'],['perfil',4.6,'En la guantera había una foto. La dejé donde estaba.']]},
  fierro:{n:'Pesa menos',l:'cable',m:'peligro',S:[['trato',4.8,'Pesa menos de lo que pensaba. Eso es lo que asusta.',{q:'rival'}],['cara',4.2,'Ahora el que cruza de vereda es el otro.']]},
  transa:{n:'El que compra',l:'honda',m:'peligro',S:[['trato',5.2,'Vender es fácil. Lo difícil es mirar a la cara al que compra.'],['arriba',4.6,'A uno lo volví a ver a la semana. No me reconoció.',{q:'fisura',n:'otro',p:'floor'}],['perfil',4.2,'Esa noche conté la plata dos veces. Daba lo mismo.']]},
  plata1:{n:'Billetes',l:'cable',m:'plata',S:[['perfil',4.8,'Primera vez que cuento plata sin contar monedas.'],['pies',3.8,'Me compré zapatillas. Las otras las dejé en un cable.']]},
  plata2:{n:'El que cuenta',l:'larga',m:'plata',S:[['frente',4.6,'Con esto mi vieja no hubiera limpiado más casas ajenas.'],['cara',4.2,'Le mandé la mitad. Me la devolvió.']]},
  plata3:{n:'Arriba',l:'norte',m:'plata',S:[['espalda',5,'Desde acá arriba no se ve la gente.'],['cara',4.2,'Debe ser por eso que nadie baja.']]},
  preso:{n:'Calabozo',l:'calle',m:'caida',S:[['cara',5,'Te sacan los cordones, el cinto y el nombre, en ese orden.',{pe:1,g:2.2}],['negro',3,'A la mañana te devuelven los cordones.']]},
  callejon:{n:'El callejón',l:'honda',m:'peligro',S:[['nadie',4,'El primero que te agarra te enseña a caminar por el medio de la calle.'],['cara',3.8,'Gracias, supongo.']]}};
