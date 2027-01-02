// Datos y reglas del juego. Todo lo que se balancea vive acá.
// VER sube con cada publicación, junto con el ?v= de index.html: quien tiene otra versión no comparte enemigos y se le avisa que recargue.
const VER=112;
const B=32; // tamaño de una manzana con su calle
// Tamaño de la ciudad en manzanas. Para agrandarla: ampliar estos límites y sumar la zona en zoneAt y ZONES.
const MAP={i0:-8,i1:12,j0:-7,j1:15};
let rs=1573;const reseed=n=>rs=n|0, RND=()=>{rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const ZONES={
  plaza:{n:'Plaza San Martín',safe:1,sub:'Zona segura',c:'#5fae6d'},
  guemes:{n:'Güemes',safe:1,sub:'Zona segura. Cafés, boliche, club y taller',c:'#d98a3d'},
  centro:{n:'Centro',lv:[1,6],c:'#8d7f94',mobs:['inspector','inspector','guardia','inspector','esquina']},
  canada:{n:'La Cañada',lv:[5,9],c:'#4f9aa0',mobs:['guardia','urbano','urbano','esquina']},
  nueva:{n:'Nueva Córdoba',lv:[8,13],c:'#b0573f',mobs:['urbano','jujeno','sureno','cordobes','moto','jujeno','sureno']},
  parque:{n:'Parque Sarmiento',lv:[12,17],c:'#3f7a4c',mobs:['moto','perro','cordobes','infante','sureno']},
  costanera:{n:'Costanera del Suquía',lv:[14,19],c:'#4a6f9c',mobs:['perro','infante','urbano']},
  alberdi:{n:'Barrio Alberdi',lv:[16,22],c:'#3b8fc4',mobs:['sanjuanino','sanjuanino','infante','sanjuanino','perro','esquina']},
  cuartel:{n:'General Paz',lv:[20,28],c:'#7b8450',mobs:['militar','militar','infante']},
  obs:{n:'Observatorio',lv:[9,15],c:'#a07a52',mobs:['esquina','esquina','cordobes','urbano']},
  uni:{n:'Ciudad Universitaria',lv:[13,19],c:'#6f9a5a',mobs:['jujeno','sureno','guardia','moto','cordobes']},
  altalb:{n:'Alto Alberdi',lv:[21,27],c:'#5a78b4',mobs:['esquina','cordobes','sanjuanino','perro','moto']},
  alta:{n:'Alta Córdoba',lv:[18,25],c:'#b48a4a',mobs:['sureno','cordobes','moto','urbano','jujeno']},
  estacion:{n:'Plaza de la Estación',safe:1,sub:'Zona segura. Kiosco y colectivo',c:'#5fae6d'},
  vicente:{n:'San Vicente',lv:[26,33],c:'#a8605a',mobs:['cordobes','esquina','militar','cordobes','infante']},
  cerro:{n:'Cerro de las Rosas',lv:[30,38],c:'#4f9a86',mobs:['militar','infante','moto','militar']},
  libertador:{n:'Villa El Libertador',lv:[36,44],c:'#c8783a',mobs:['cordobes','sureno','militar','moto','jujeno','esquina']},
  jardin:{n:'Barrio Jardín',lv:[42,50],c:'#5fa06a',mobs:['militar','infante','moto','cordobes','militar']},
  sancarlos:{n:'Camino San Carlos',lv:[46,58],c:'#7a94b4',mobs:['privada','comprador','maniqui','privada','comprador','militar']},
  galpon:{n:'El Galpón',lv:[18,60],c:'#7a3f8a',mobs:['fisura']},
  tuneles:{n:'Los Túneles',lv:[6,60],c:'#7a3f8a',mobs:['sombra']},
  torre:{n:'La Torre Tomada',lv:[8,60],sub:'Raid para 1 a 5 personas',c:'#7a3f8a',mobs:['guardia']},
  hospital:{n:'El Hospital Abandonado',lv:[14,60],sub:'Raid para 1 a 5 personas',c:'#7a3f8a',mobs:['enfermera']},
  estadio:{n:'El Estadio Olvidado',lv:[16,60],sub:'Raid para 1 a 5 personas',c:'#7a3f8a',mobs:['conscripto']}
};
// Lugares conocidos: cartel en la calle, marca en el mapa y, los que no son barrio, un aviso al llegar (r). El orden es el de sus carteles.
const LANDMARKS=[{n:'Catedral',x:-32,z:-5,r:14,sub:'Con el Cabildo y su recova al lado'},{n:'Paseo del Buen Pastor',x:0,z:96,r:13,dy:-24,sub:'Los chorros bailan toda la noche'},{n:'La Cañada',x:-96,z:0},{n:'Parque Sarmiento',x:112,z:112}];
function zoneAt(x,z){const i=Math.round(x/B),j=Math.round(z/B);
  if(x>600)return typeof T!='undefined'&&T?T.rk:z>100?'casa':'torre'; if(j>12)return'uritorco'; if(j==-3)return'costanera'; if(i>8)return j<-3?'aero':j<4?'ferro':'sierras'; if(j>10)return'sancarlos'; if(j>8)return i<=0?'libertador':'jardin'; if(j==-3)return'costanera';
  if(j<-3)return i==1&&j==-5?'estacion':i<=-3?'cerro':'alta';
  if(i>=6)return'vicente'; if(i<=-6)return'altalb'; if(j>=6)return i<=-3?'obs':'uni';
  if(!i&&!j)return'plaza'; if(i==-3)return'canada';
  if(i<=-4)return j>=2?'guemes':'alberdi'; if(i>=2&&j>=2)return'parque';
  if(i>=3)return'cuartel'; return j>=3?'nueva':'centro'}

// Habilidades: diez por clase. Las cinco primeras son las de siempre (niveles 1, 3, 6, 12 y 20) y las nuevas van al final
// (4, 9, 17, 28 y 40) para que P.up y P.bar, que guardan índices, sigan valiendo. La 11 (k:'ult') es la definitiva, en el 15.
// Combos: mk deja una marca en el enemigo (o en el piso, si es zona); pay le pega más al que tiene esa marca y la gasta.
// u: las dos mejoras para elegir; x cambia los números de la habilidad.
const CLASSES={
  pesado:{n:'Pesado',d:'Aguanta de todo y pega de cerca.',main:'fue',st:{fue:12,cal:6,agu:12,flo:5},range:2.2,w:'bate',
    sk:[{n:'Empujón',lv:1,mp:8,cd:4,k:'cone',m:1.7,r:4,push:4,mk:'mareo',u:[{n:'Topetazo',d:'Empuja el doble de lejos.',x:{push:8}},{n:'Mareo',d:'Aturde 1,5 s.',x:{stun:1.5}}]},
      {n:'Cadenazo',lv:3,mp:14,cd:6,k:'aoe',m:1.9,r:4.6,pay:{mk:'agarre',m:1.6,push:4,n:'Cadenazo al abrazado'},u:[{n:'Cadena larga',d:'Llega 40% más lejos.',x:{r:6.4}},{n:'Cadena pesada',d:'+35% de daño.',x:{m:2.6}}]},
      {n:'Plantarse',lv:6,mp:18,cd:20,k:'buff',b:{n:'Plantado',def:.6,t:10},u:[{n:'Raíz',d:'Dura 16 s.',x:{b:{n:'Plantado',def:.6,t:16}}},{n:'Bronca',d:'Además +20% de daño.',x:{b:{n:'Plantado',def:.6,dmg:.2,t:10}}}]},
      {n:'Pisotón',lv:12,mp:20,cd:10,k:'aoe',m:2.2,r:5,stun:1.2,u:[{n:'Sismo',d:'Aturde 2,5 s.',x:{stun:2.5}},{n:'Asfalto roto',d:'+40% de daño.',x:{m:3.1}}]},
      {n:'Topadora',lv:20,mp:26,cd:14,k:'dash',m:3.4,r:3.2,u:[{n:'Sin frenos',d:'Golpea en un radio de 5.',x:{r:5}},{n:'Aplanadora',d:'Espera 9 s en vez de 14.',x:{cd:9}}]},
      {n:'Cabezazo',lv:4,mp:10,cd:5,k:'hit',m:2.2,stun:.8,pay:{mk:'mareo',m:1.7,stun:1.6,n:'Cabezazo al mareado'},u:[{n:'Cabeza dura',d:'Aturde 1,6 s.',x:{stun:1.6}},{n:'Frente de fierro',d:'+40% de daño.',x:{m:3.1}}]},
      {n:'Abrazo de oso',lv:9,mp:15,cd:9,k:'aoe',m:1.5,r:3,stun:1.4,mk:'agarre',u:[{n:'Apretón',d:'Aturde 2,4 s.',x:{stun:2.4}},{n:'Abrazo grande',d:'Agarra en un radio de 4,2.',x:{r:4.2}}]},
      {n:'Mate cocido',lv:17,mp:18,cd:18,k:'heal',m:.3,u:[{n:'Con torta frita',d:'Cura 45% de la vida.',x:{m:.45}},{n:'Pava rápida',d:'Espera 11 s en vez de 18.',x:{cd:11}}]},
      {n:'Avalancha',lv:28,mp:28,cd:13,k:'leap',m:4.2,r:5,stun:1,u:[{n:'Avalancha ancha',d:'Golpea en un radio de 6,6.',x:{r:6.6}},{n:'Avalancha bruta',d:'+35% de daño.',x:{m:5.7}}]},
      {n:'Muralla de la Docta',lv:40,mp:34,cd:40,k:'buff',b:{n:'Muralla',def:.8,dmg:.3,t:12},u:[{n:'Muralla eterna',d:'Dura 20 s.',x:{b:{n:'Muralla',def:.8,dmg:.3,t:20}}},{n:'Muralla caliente',d:'+55% de daño en vez de 30%.',x:{b:{n:'Muralla',def:.8,dmg:.55,t:12}}}]},
      {n:'Terremoto en la Cañada',lv:15,mp:40,cd:75,k:'ult',m:6.5,r:8,stun:2.5,u:[{n:'Réplica',d:'Llega a un radio de 11.',x:{r:11}},{n:'Temblor seguido',d:'Espera 60 s en vez de 75.',x:{cd:60}}]}]},
  grafitero:{n:'Grafitero',d:'Controla la zona con aerosol.',main:'flo',st:{fue:5,cal:9,agu:8,flo:13},range:7,w:'aerosol',
    sk:[{n:'Tag explosivo',lv:1,mp:9,cd:3.5,k:'bomb',m:1.7,r:3.4,pay:{mk:'mojado',m:1.6,stun:1.2,n:'Charco que explota'},u:[{n:'Tag gordo',d:'Explota en un radio de 4,8.',x:{r:4.8}},{n:'Tag rápido',d:'Espera 2 s en vez de 3,5.',x:{cd:2}}]},
      {n:'Nube de aerosol',lv:3,mp:15,cd:8,k:'zone',m:.6,r:4,t:5,mk:'pintado',u:[{n:'Nube espesa',d:'Dura 9 s.',x:{t:9}},{n:'Nube picante',d:'+50% de daño.',x:{m:.9}}]},
      {n:'Charco resbaloso',lv:6,mp:16,cd:14,k:'zone',m:.35,r:5,t:7,slow:1,mk:'mojado',u:[{n:'Charco grande',d:'Radio 7.',x:{r:7}},{n:'Charco ácido',d:'Triple de daño.',x:{m:1.05}}]},
      {n:'Lluvia de latas',lv:12,mp:22,cd:9,k:'bomb',m:2.8,r:4.4,u:[{n:'Latas de más',d:'Explota en un radio de 6.',x:{r:6}},{n:'Pintura fresca',d:'Aturde 1,5 s.',x:{stun:1.5}}]},
      {n:'Mural tóxico',lv:20,mp:28,cd:16,k:'zone',m:1,r:6,t:8,slow:1,u:[{n:'Mural eterno',d:'Dura 14 s.',x:{t:14}},{n:'Mural ardiente',d:'+60% de daño.',x:{m:1.6}}]},
      {n:'Esténcil',lv:4,mp:11,cd:6,k:'bomb',m:1.3,r:2.6,stun:1,pay:{mk:'pintado',m:1.7,stun:2,n:'Esténcil sobre pintura'},u:[{n:'Esténcil grande',d:'Explota en un radio de 3,8.',x:{r:3.8}},{n:'Esténcil pegajoso',d:'Aturde 2 s.',x:{stun:2}}]},
      {n:'Pintada y raje',lv:9,mp:12,cd:7,k:'dash',m:1.5,r:2.6,u:[{n:'Raje ancho',d:'Golpea en un radio de 3,8.',x:{r:3.8}},{n:'Raje rápido',d:'Espera 4 s en vez de 7.',x:{cd:4}}]},
      {n:'Firma gigante',lv:17,mp:24,cd:14,k:'zone',m:1.1,r:5,t:6,u:[{n:'Firma que no se borra',d:'Dura 10 s.',x:{t:10}},{n:'Firma con brillo',d:'+60% de daño.',x:{m:1.75}}]},
      {n:'Lata de humo',lv:28,mp:20,cd:24,k:'buff',b:{n:'Humo',def:.4,spd:.3,t:8},u:[{n:'Humo espeso',d:'Para 65% del daño en vez de 40%.',x:{b:{n:'Humo',def:.65,spd:.3,t:8}}},{n:'Humo largo',d:'Dura 14 s.',x:{b:{n:'Humo',def:.4,spd:.3,t:14}}}]},
      {n:'Bombardeo de colores',lv:40,mp:34,cd:14,k:'bomb',m:4.6,r:6,stun:1,u:[{n:'Bombardeo total',d:'Explota en un radio de 8.',x:{r:8}},{n:'Colores que marean',d:'Aturde 2,2 s.',x:{stun:2.2}}]},
      {n:'Mural del fin del mundo',lv:15,mp:40,cd:75,k:'ult',m:6,r:9,stun:1.5,u:[{n:'Mural gigante',d:'Llega a un radio de 12.',x:{r:12}},{n:'Pintura que no seca',d:'Aturde 3 s.',x:{stun:3}}]}]},
  mc:{n:'MC',d:'Cura, aturde y acelera.',main:'flo',st:{fue:6,cal:8,agu:9,flo:12},range:6,w:'micro',
    sk:[{n:'Grito',lv:1,mp:10,cd:6,k:'aoe',m:1.2,r:5,stun:1.8,pay:{mk:'bardeado',m:1.7,stun:2.6,n:'Humillación pública'},u:[{n:'Grito largo',d:'Aturde 3 s.',x:{stun:3}},{n:'Grito fuerte',d:'+60% de daño.',x:{m:1.9}}]},
      {n:'Rima que cura',lv:3,mp:16,cd:11,k:'heal',m:.35,u:[{n:'Rima larga',d:'Cura 55% de la vida.',x:{m:.55}},{n:'Rima corta',d:'Espera 6 s en vez de 11.',x:{cd:6}}]},
      {n:'Beat',lv:6,mp:18,cd:20,k:'buff',b:{n:'Beat',spd:.25,as:.4,t:10},u:[{n:'Beat largo',d:'Dura 16 s.',x:{b:{n:'Beat',spd:.25,as:.4,t:16}}},{n:'Beat pesado',d:'Además +25% de daño.',x:{b:{n:'Beat',spd:.25,as:.4,dmg:.25,t:10}}}]},
      {n:'Freestyle',lv:12,mp:20,cd:9,k:'aoe',m:2.4,r:6,pay:{mk:'bailando',m:1.6,n:'Remix'},u:[{n:'Doble tempo',d:'Espera 5 s en vez de 9.',x:{cd:5}},{n:'Rima que marea',d:'Aturde 1,5 s.',x:{stun:1.5}}]},
      {n:'Hit del verano',lv:20,mp:28,cd:30,k:'buff',b:{n:'Hit del verano',dmg:.35,reg:.02,t:12},u:[{n:'Disco de oro',d:'+60% de daño en vez de 35%.',x:{b:{n:'Hit del verano',dmg:.6,reg:.02,t:12}}},{n:'Bis',d:'Dura 20 s.',x:{b:{n:'Hit del verano',dmg:.35,reg:.02,t:20}}}]},
      {n:'Bardeo',lv:4,mp:10,cd:5,k:'cone',m:1.4,r:4.5,push:3,mk:'bardeado',u:[{n:'Bardeo pesado',d:'Empuja el doble de lejos.',x:{push:6}},{n:'Bardeo que marea',d:'Aturde 1,2 s.',x:{stun:1.2}}]},
      {n:'Cuarteto',lv:9,mp:14,cd:7,k:'aoe',m:1.5,r:5.5,mk:'bailando',u:[{n:'Cuarteto largo',d:'Llega a un radio de 7.',x:{r:7}},{n:'Cuarteto pesado',d:'+50% de daño.',x:{m:2.25}}]},
      {n:'Coro de la tribuna',lv:17,mp:22,cd:20,k:'heal',m:.45,u:[{n:'Tribuna llena',d:'Cura 65% de la vida.',x:{m:.65}},{n:'Tribuna rápida',d:'Espera 13 s en vez de 20.',x:{cd:13}}]},
      {n:'Silencio, culiado',lv:28,mp:28,cd:16,k:'aoe',m:2,r:7,stun:2.2,u:[{n:'Silencio largo',d:'Aturde 3,4 s.',x:{stun:3.4}},{n:'Silencio que duele',d:'+50% de daño.',x:{m:3}}]},
      {n:'Noche de cuarteto',lv:40,mp:36,cd:40,k:'buff',b:{n:'Noche de cuarteto',dmg:.5,spd:.3,as:.4,reg:.03,t:12},u:[{n:'Hasta que salga el sol',d:'Dura 20 s.',x:{b:{n:'Noche de cuarteto',dmg:.5,spd:.3,as:.4,reg:.03,t:20}}},{n:'Noche pesada',d:'+80% de daño en vez de 50%.',x:{b:{n:'Noche de cuarteto',dmg:.8,spd:.3,as:.4,reg:.03,t:12}}}]},
      {n:'Recital en la Docta',lv:15,mp:40,cd:75,k:'ult',m:4.8,r:9,stun:2,hl:.4,u:[{n:'Bis del recital',d:'Cura 70% de la vida.',x:{hl:.7}},{n:'Gira corta',d:'Espera 60 s en vez de 75.',x:{cd:60}}]}]},
  skater:{n:'Skater',d:'Rápido y con golpes críticos.',main:'cal',st:{fue:8,cal:14,agu:8,flo:5},range:2.2,w:'tabla',
    sk:[{n:'Embestida',lv:1,mp:8,cd:4,k:'dash',m:1.6,r:2.4,u:[{n:'Embestida ancha',d:'Golpea en un radio de 3,6.',x:{r:3.6}},{n:'Embestida fuerte',d:'+50% de daño.',x:{m:2.4}}]},
      {n:'Tablazo',lv:3,mp:11,cd:4.5,k:'hit',m:2.8,crit:.5,pay:{mk:'volteado',m:1.7,stun:1,n:'Tablazo al caído'},u:[{n:'Tablazo seguro',d:'Siempre es crítico.',x:{crit:1}},{n:'Tablazo rápido',d:'Espera 2,5 s en vez de 4,5.',x:{cd:2.5}}]},
      {n:'Ollie',lv:6,mp:18,cd:9,k:'leap',m:2.3,r:4.6,mk:'volteado',u:[{n:'Ollie alto',d:'Aturde 1,5 s en vez de 0,6.',x:{stun:1.5}},{n:'Ollie ancho',d:'Golpea en un radio de 6,4.',x:{r:6.4}}]},
      {n:'Kickflip',lv:12,mp:18,cd:7,k:'hit',m:4.2,crit:.4,pay:{mk:'trabado',m:1.6,stun:1.5,n:'Kickflip al trabado'},u:[{n:'Kickflip doble',d:'+40% de daño.',x:{m:5.9}},{n:'Kickflip mareador',d:'Aturde 2 s.',x:{stun:2}}]},
      {n:'Grind',lv:20,mp:24,cd:12,k:'dash',m:3.6,r:3.6,u:[{n:'Grind largo',d:'Golpea en un radio de 5.',x:{r:5}},{n:'Grind veloz',d:'Espera 7 s en vez de 12.',x:{cd:7}}]},
      {n:'Manual',lv:4,mp:12,cd:16,k:'buff',b:{n:'Manual',spd:.35,as:.25,t:8},u:[{n:'Manual largo',d:'Dura 14 s.',x:{b:{n:'Manual',spd:.35,as:.25,t:14}}},{n:'Manual picante',d:'Además +20% de daño.',x:{b:{n:'Manual',spd:.35,as:.25,dmg:.2,t:8}}}]},
      {n:'Slide',lv:9,mp:12,cd:6,k:'dash',m:1.9,r:2.8,stun:.8,mk:'trabado',u:[{n:'Slide ancho',d:'Golpea en un radio de 4.',x:{r:4}},{n:'Slide fuerte',d:'+40% de daño.',x:{m:2.7}}]},
      {n:'Tail grab',lv:17,mp:20,cd:8,k:'hit',m:5,crit:.6,u:[{n:'Grab seguro',d:'Siempre es crítico.',x:{crit:1}},{n:'Grab pesado',d:'+30% de daño.',x:{m:6.5}}]},
      {n:'Drop',lv:28,mp:26,cd:12,k:'leap',m:4.8,r:5.4,stun:1,u:[{n:'Drop alto',d:'Aturde 2 s.',x:{stun:2}},{n:'Drop ancho',d:'Golpea en un radio de 7.',x:{r:7}}]},
      {n:'Línea perfecta',lv:40,mp:32,cd:12,k:'dash',m:6,r:4.4,u:[{n:'Línea larga',d:'Golpea en un radio de 6.',x:{r:6}},{n:'Línea veloz',d:'Espera 7 s en vez de 12.',x:{cd:7}}]},
      {n:'Vuelta olímpica',lv:15,mp:40,cd:75,k:'ult',m:7,r:7,stun:1,b:{n:'Vuelta olímpica',spd:.4,as:.3,t:8},u:[{n:'Vuelta larga',d:'Llega a un radio de 10.',x:{r:10}},{n:'Vuelta al palo',d:'+30% de daño.',x:{m:9.1}}]}]}
};
// Marcas de los combos: cómo se lee encima del enemigo
const MARKS={mareo:{n:'mareado',c:'#ffd23f'},agarre:{n:'abrazado',c:'#ff9a3c'},pintado:{n:'pintado',c:'#25e0c4'},mojado:{n:'mojado',c:'#7fc8ff'},bardeado:{n:'bardeado',c:'#ff3fa4'},bailando:{n:'bailando',c:'#8af58a'},volteado:{n:'volteado',c:'#ff5a8a'},trabado:{n:'trabado',c:'#a99bff'}};
const STATS={fue:'Fuerza',cal:'Calle',agu:'Aguante',flo:'Flow'};

// shield: golpes de frente que aguanta el escudo antes de romperse. leap salta, charge carga en línea, cover se cubre.
const MOBS={
  inspector:{n:'Inspector municipal',hp:.8,dm:.7,sp:2.6,r:1.9,say:['¡Papeles!','Multa para vos','¿Tenés habilitación?'],slow:1},
  guardia:{n:'Guardia de seguridad',hp:1.25,dm:.9,sp:2.2,r:2,say:['¡Circulando!','Acá no se puede estar','¡Refuerzos!'],call:1},
  urbano:{n:'Policía urbano',hp:1.1,dm:1,sp:3.1,r:2.1,say:['¡Alto ahí!','Contra la pared','¡Quieto!']},
  moto:{n:'Patrulla en moto',hp:1.1,dm:1.2,sp:4.4,r:2.6,say:['¡Pará la marcha!'],charge:1},
  infante:{n:'Infantería',hp:1.7,dm:1.1,sp:2.3,r:2.2,say:['¡Avancen!','¡Formación!'],shield:6},
  perro:{n:'Perro adiestrado',hp:.7,dm:1,sp:5,r:1.8,say:['¡Grrr!','¡Guau!'],leap:1},
  militar:{n:'Militar',hp:1.1,dm:1.15,sp:2.6,r:9,say:['¡Objetivo a la vista!','¡Cúbranme!'],shoot:1,cover:1},
  rival:{n:'Rival de otra banda',hp:1.15,dm:1.1,sp:3.5,r:2.2,say:['Este barrio es nuestro','¿Qué mirás?','Te equivocaste de esquina'],band:1},
  // Bandas por origen. Cada una con su orgullo, su ropa y su forma de hablar
  cordobes:{n:'Cordobés de ley',hp:1.45,dm:1.3,sp:3.6,r:2.2,band:1,crown:1,say:['¿Qué hacé, culiado?','Acá mandamo nosotro, culiado','¡Uh, qué hacé vo acá, bigote!','Te vua dejar má chato que tapita de fernet','Setenta treinta, papá. Aprendé','Culiado, ¡te fuiste al pasto!','Sos má malo que fernet sin hielo','¡Eeeh, cara de verga, volvé!']},
  sanjuanino:{n:'Sanjuanino',hp:1.2,dm:1.15,sp:3.3,r:2.2,band:1,say:['¡Oiga, chei! ¿Pa dónde va?','No se me haga el vivo, oiga','Acá se toma vino, no esa cosa negra','¡Que lo tiró, chei!','Con el Zonda no se jode','Una semita y lo agarro, vea','¿Y usté de quién es, oiga?']},
  jujeno:{n:'Jujeño',hp:1.25,dm:1.1,sp:3.4,r:2.2,band:1,say:['¿Quí hacís, chango?','Ahicito nomás te quedás','Más de tres mil metros aguanto, vos ni una cuadra','¡Jallalla, changos!','Despacito y por las piedras, chango','Este changuito se ha perdío','Yo bajé el Carnaval entero, ¿y vos?']},
  sureno:{n:'Sureño',hp:1.35,dm:1.05,sp:3,r:2.3,band:1,say:['¿Frío? Esto es verano, che','Con este vientito ni me despeino','Allá te vuela la chapa y seguimos tomando mate','Andá abrigándote, porteño','Mirá que vengo de la meseta, eh','Te dejo como cordero al palo']},
  esquina:{n:'Pibe de la esquina',hp:1.2,dm:1.2,sp:3.7,r:2.2,band:1,pas:1,say:['¿Qué mirá, gato?','Eh, amigo, ¿tené una moneda?','Seguí caminando nomá','¿Vo so de acá?','Lindas llantas, eh','Uh, mirá este personaje','¿Te perdiste, wacho?','Ni saluda el culiado']},
  // Criaturas de las raids
  fisura:{n:'Fisura mutante',hp:1.5,dm:1.2,sp:3.1,r:2.6,band:1,say:['¿Tené turbina?','¡Dameee!','Grrr, convidá','No duermo hace un mes']},
  fisuron:{n:'Fisura gigante',hp:2.3,dm:1.7,sp:2.3,r:3.2,band:1,say:['¡TENGO SED!','¡CONVIDÁ, CULIADO!']},
  sombra:{n:'Sombra del túnel',hp:1,dm:1.1,sp:3.3,r:2.2,band:1,say:['Uuuh','No debiste bajar']},
  rata:{n:'Rata de alcantarilla',hp:.6,dm:.8,sp:4.8,r:1.7,band:1,say:['¡Iiik!']},
  pelada:{n:'La Pelada de la Cañada',boss:1,hp:9,dm:1.35,sp:3,r:3,lv:6,band:1,say:['¿Me acompañás hasta la esquina?','¿Por qué corrés, corazón?']},
  capataz:{n:'El Sereno del Túnel',boss:1,hp:7,dm:1.3,sp:2.5,r:3,lv:6,band:1,say:['Acá abajo no se fuma']},
  mellizo:{n:'El Mellizo Fisura',boss:1,hp:7,dm:1.4,sp:3.3,r:3.3,lv:16,band:1,say:['¡Mi hermano también tiene hambre!']},
  mayor:{n:'El Fisura Mayor',boss:1,hp:9,dm:1.7,sp:2.7,r:4.6,rad:2.2,huge:1,tall:15.5,lv:18,band:1,say:['¡TODA LA TURBINA ES MÍA!','¡NO ME DEJAN DORMIR!','¡CULIAAADOOO!']},
  consola:{n:'Consola de cámaras',obj:1,hp:1.7,dm:0,sp:0,r:0,say:['Bip']},
  entrenador:{n:'El Entrenador',boss:1,hp:7,dm:1.3,sp:3.4,r:3,lv:10,say:['¡Busquen!','¡Ataquen, mis perros!']},
  muro:{n:'El Muro',boss:1,shield:14,hp:9,dm:1.5,sp:2.2,r:3.2,lv:10,say:['Nadie pasa','Por acá no']},
  patron:{n:'El Patrón de la Torre',boss:1,hp:9,dm:1.6,sp:2.9,r:3.4,lv:12,say:['Esta torre la pagué yo','Abajo hay lugar para todos','¿Sabés quién soy?']},
  comisario:{n:'El Comisario',boss:1,hp:9,dm:1.6,sp:3,r:3.2,lv:8,say:['Esta ciudad es mía']},
  intendente:{n:'El Intendente Fantasma',boss:1,hp:11,dm:1.65,sp:3.3,r:3.2,lv:17,say:['Voten por mí o desaparezcan']},
  coronel:{n:'El Coronel',boss:1,hp:13,dm:1.75,sp:3.1,r:3.4,lv:28,say:['¡Cuerpo a tierra!']},
  // El Hospital Abandonado (raid de Alta Córdoba): el personal que nunca terminó el turno
  enfermera:{n:'Enfermera de guardia',hp:1,dm:1.05,sp:3.3,r:2.1,slow:1,say:['¿Sacó turno, corazón?','Sentate y esperá, que ya te llaman','No duele nada, mentira']},
  camillero:{n:'Camillero sin franco',hp:1.45,dm:1.2,sp:2.5,r:2.5,charge:1,say:['¡Abran paso que viene la camilla!','¿Quién pidió traslado, culiado?','Treinta años sin franco, mirá']},
  paciente:{n:'Paciente que se escapó',hp:.65,dm:.85,sp:4.6,r:1.8,say:['¡Me dieron el alta, culiado!','¡A la cama no vuelvo ni loco!','¿Y el suero? Ni idea, bigote']},
  jefa:{n:'La Jefa de Guardia',boss:1,hp:10,dm:1.5,sp:2.9,r:3.3,lv:16,say:['¡Silencio, que esto es un hospital!','Acá la que manda soy yo, mi amor','¿Quién te firmó el alta a vos?']},
  // El Estadio Olvidado (raid de Alberdi): la tropa de El Coronel se quedó con la cancha
  conscripto:{n:'Conscripto del Coronel',hp:.7,dm:.85,sp:4.4,r:1.8,say:['¡Firme, culiado!','Yo vine por la colimba, no por esto','¿Y el franco cuándo, mi sargento?']},
  tambor:{n:'Tamborero de la tropa',hp:1.5,dm:1.2,sp:2.5,r:2.5,charge:1,say:['¡Bum, bum, a formar!','Sin bombo no hay batalla, bigote','¡Abran cancha que entra la banda!']},
  bengalero:{n:'Bengalero de la tribuna',hp:.95,dm:1.05,sp:2.7,r:9,shoot:1,say:['¡Ahí va la bengala!','Fuegos artificiales, papá','¡Cuidado que quema, culiado!']},
  sargento:{n:'El Sargento Bombo',boss:1,hp:10,dm:1.55,sp:2.8,r:3.4,lv:18,say:['¡El Coronel me dejó a cargo de la cancha!','¡Cuerpo a tierra, culiados!','Acá el único que hace goles soy yo']},
  zombi:{n:'Zombi del after',hp:.85,dm:1,sp:4.3,r:1.9,band:1,say:['Otro temaaa...','¿Queda hieeelo?','Cereeebro y cocaaa','No me quiero iiir','¿Qué día eees?','Convidaaá...']},
  zombon:{n:'Patovica zombi',hp:2.4,dm:1.45,sp:3.5,r:2.7,band:1,slow:1,say:['Vos no entraaás','¿Estás en liiista?','Grrraaa']},
  djcresta:{n:'DJ Cresta',boss:1,hp:8.5,dm:1.5,sp:3.4,r:3,lv:9,band:1,say:['¡El after no se termina nunca, culiado!','Hace tres días que no parpadeo','¡Subí el bajo, subí el bajooo!','¿Vos cerrás o abrís?','De acá no se va nadie']},
  // Camino San Carlos y el Shopping Vacío
  maniqui:{n:'Maniquí vivo',hp:1.05,dm:1.1,sp:4,r:2,band:1,say:['...','(te mira sin ojos)','(cambió de pose)','(gira la cabeza hacia vos)']},
  comprador:{n:'Comprador compulsivo',hp:1.3,dm:1.15,sp:3.6,r:2.2,charge:1,say:['¡Lo vi yo primero!','¿Hay cuotas?','¡Dos por uno, dos por uno!','¡Soltá esa campera!']},
  privada:{n:'Seguridad privada',hp:1.5,dm:1.15,sp:2.9,r:2.2,call:1,shield:5,say:['Propiedad privada, señor','Le voy a tener que pedir que se retire','Tengo todo filmado']},
  gerenta:{n:'La Gerenta General',boss:1,hp:10.5,dm:1.6,sp:3.1,r:3.3,lv:24,band:1,say:['¡Sin ticket no hay cambio!','El cliente nunca tiene razón','¡Abrimos los domingos!','Usted no es el perfil que buscamos']}
};

// Fases de los jefes de raid: a 2/3 y 1/3 de la vida cambian de mecánica, no solo de vida. [nombre, qué hace, mecánica]
// Mecánicas (raid.js, bossAct): golpe donde está cada uno, linea al frente, anillo alrededor del jefe, gas bajo cada uno,
// lluvia de golpes por todo el piso, jauria (llama refuerzos), carga en línea recta hasta uno, salto al lado de uno.
const FASES={
  entrenador:[['Correa corta','Muerde en línea al frente','linea'],['¡Busquen!','Suelta a toda la jauría','jauria'],['Sin correa','Se te tira encima en línea recta','carga']],
  muro:[['Paso firme','Golpea donde estás parado','golpe'],['Onda expansiva','Golpea el piso: alejate de él','anillo'],['Lacrimógenos','Tira gas donde estás','gas']],
  patron:[['¿Sabés quién soy?','Golpea donde estás parado','golpe'],['Guardaespaldas','Llama a sus militares','jauria'],['Lluvia de plomo','Disparan desde el helicóptero por toda la azotea','lluvia']],
  capataz:[['La ronda','Golpea donde estás parado','golpe'],['Humo de la caldera','Llena el túnel de humo','gas'],['El silbato','Te alcanza de un salto','salto']],
  pelada:[['¿Me acompañás?','Golpea donde estás parado','golpe'],['Aparecida','Desaparece y aparece al lado tuyo','salto'],['El llanto','Se viene abajo la cripta','lluvia']],
  mellizo:[['De a dos','Golpean donde estás parado','golpe'],['Hambre','Muerden en línea al frente','linea'],['Mi hermano','Se te tiran encima en línea recta','carga']],
  mayor:[['Pisotón','Hace temblar todo: alejate de él','anillo'],['Turbina','Larga gas verde donde estás','gas'],['¡CULIAAADOOO!','Cruza la nave a la carrera','carga']],
  jefa:[['La ronda de las tres','Empuja la camilla en línea al frente','linea'],['Código azul','Llama a toda la guardia','jauria'],['Apagón','Se corta la luz y aparece al lado tuyo','salto']],
  djcresta:[['Bajo asesino','Hace temblar el piso alrededor: alejate','anillo'],['¡Suban todos!','Llama a más zombis','jauria'],['Drop final','Se te tira encima de un salto','salto']],
  sargento:[['¡Cuerpo a tierra!','Golpea el piso: alejate de él','anillo'],['¡Refuerzos de la tribuna!','Llama a los conscriptos','jauria'],['Lluvia de bengalas','Le llueven bengalas a toda la cancha','lluvia']]};

const QUAL=[{n:'Común',c:'#e9dfcf',m:1},{n:'De marca',c:'#4fb4ff',m:1.3},{n:'Edición limitada',c:'#ffb52e',m:1.7},{n:'Legendario',c:'#ff5a8a',m:2.3}];
const GEAR={
  arma:['Bate','Cadena','Tabla','Llave cruz','Aerosol','Micrófono'],
  gorra:['Gorra plana','Piluso','Gorro de lana'],buzo:['Buzo XXL','Campera inflada','Remera larga'],
  pant:['Pantalón ancho','Jogging caído','Bermuda cargo'],zapas:['Zapatillas gordas','Botas de obra','Zapas de skate'],
  cadena:['Cadena gruesa','Medallón','Dije de barrio']};
// Forma que toma en el cuerpo cada prenda (actors.js, humanGeo)
const GLOOK={'Gorra plana':'flat',Piluso:'bucket','Gorro de lana':'beanie','Buzo XXL':'buzo','Campera inflada':'campera','Remera larga':'remera','Pantalón ancho':'ancho','Jogging caído':'jog','Bermuda cargo':'cargo',
  'Zapatillas gordas':'gordas','Botas de obra':'botas','Zapas de skate':'skate','Cadena gruesa':'gruesa','Medallón':'medallon','Dije de barrio':'dije'};
const WTYPE={Bate:'bate',Cadena:'cadena',Tabla:'tabla','Llave cruz':'llave',Aerosol:'aerosol','Micrófono':'micro'};
const SLOTN={arma:'Arma',gorra:'Gorra',buzo:'Buzo',pant:'Pantalón',zapas:'Zapatillas',cadena:'Cadena',alas:'Alas'};
const SLOTS=Object.keys(SLOTN);
const COLORS=['#c8322f','#e2742a','#e8b92f','#3f9a55','#22a39a','#2f6fc4','#6b4bb0','#c44a8c','#e8e2d6','#8a8790','#3a3742','#7a5236'];
const SUFFIX=['de la Docta','del Cañadón','de Alberdi','del Abasto','de medianoche','del Suquía'];

const ITEMS={
  criollo:{n:'Criollito',d:'Recupera 40% de la vida.',p:12},
  mate:{n:'Mate',d:'Recupera 50% del flow.',p:12},
  agua:{n:'Agua',d:'Baja 30 de resaca.',p:10},
  cafe:{n:'Café',d:'+10% de velocidad por 60 s.',p:18,b:{n:'Café',spd:.1,t:60}},
  fernet:{n:'Fernet',v:1,res:16,d:'+25% de daño y +20% de defensa. Se te mueve el piso.',p:40,b:{n:'Fernet',dmg:.25,def:.2,sway:1,t:45}},
  birra:{n:'Birra',v:1,res:9,d:'Recupera 25% de la vida y +10% de daño.',p:22,b:{n:'Birra',dmg:.1,sway:.4,t:30}},
  pucho:{n:'Pucho',v:1,res:5,d:'Baja una luz de búsqueda. Menos defensa un rato.',p:20,b:{n:'Pucho',def:-.15,t:25}},
  porro:{n:'Porro',v:1,res:12,d:'Regenera 3% de vida por segundo, pero vas más lento.',p:55,b:{n:'Porro',reg:.03,spd:-.25,haze:'g',t:25}},
  turbina:{n:'Turbina',v:1,res:26,d:'+35% de velocidad y +50% de ataque rápido. Después viene el bajón.',p:95,b:{n:'Turbina',spd:.35,as:.5,haze:'o',t:22,crash:1}},
  neon:{n:'Neón',v:1,res:30,d:'+60% de daño y todo brilla. Después viene el bajón.',p:120,b:{n:'Neón',dmg:.6,haze:'n',t:20,crash:1}},
  chapa:{n:'Chapa',d:'Para mejorar equipo en el taller.'},
  lata:{n:'Lata dorada',d:'Para fabricar alas en el taller.'}
};
Object.assign(ITEMS,{
  tabaco:{n:'Tabaco',d:'Para armar puchos.',p:9},flores:{n:'Flores',d:'Para armar un porro.',p:28},
  botella:{n:'Botella de fernet',d:'Con una coca salen 4 vasos.',p:90},coca:{n:'Coca',d:'Para el fernet. Sola, baja 10 de resaca.',p:14},
  caramelo:{n:'Caramelo cósmico',v:1,res:18,d:'La ciudad cambia de color y ves cosas que no están. +20% de flow.',p:85,b:{n:'Viaje',trip:1,reg:.005,t:60}}});
// Las dos pesadas. Pegan fuerte y cobran después: enganchan, dan abstinencia y te podés ir de mambo (enganche.js)
Object.assign(ITEMS,{
  merca:{n:'Merca',v:1,res:24,d:'Acelerado: +22% de velocidad y +35% de ataque rápido. El bajón es feo y engancha.',p:160,b:{n:'Acelerado',spd:.22,as:.35,t:40}},
  hero:{n:'Heroína',v:1,res:38,d:'No sentís los golpes (+45% de defensa), pero vas planchado y lento. Engancha enseguida y te puede matar.',p:290,b:{n:'Planchado',def:.45,spd:-.35,as:-.25,dmg:-.1,t:50}}});
// Lo que se arma a mano: qué gasta, qué sale, cuántos y con qué gesto
const RECIPES=[{n:'Enrolar un tabaco',i:{tabaco:1},o:'pucho',q:1,e:'armar',t:3},{n:'Enrolar un porro',i:{flores:1},o:'porro',q:1,e:'armar',t:4},{n:'Armar una vuelta de fernet',i:{botella:1,coca:1},o:'fernet',q:4,e:'mezclar',t:4}];
const EM=['','dance','paint','sit','laugh','wave','armar','fumar','brindar','mezclar','point','floor'];
const EMN={wave:'Saludar',laugh:'Cagarse de risa',dance:'Bailar',point:'Señalar',brindar:'Brindar',fumar:'Fumar',floor:'Sentarse en el piso'};
// Bares: nombres inventados con guiño. i, j es la manzana. Para sumar uno, agregar una línea
// Peso de los golpes: congelado (s), empuje y temblor. Pesado: multiplicador desde heavy.from.
const HIT={light:{stop:.045,push:.35,shake:.06},heavy:{from:1.5,stop:.065,push:.8,shake:.13},crit:{stop:.085,push:1.3,shake:.24}};
// Combo de tres golpes por arma: multiplicador de cada golpe. Cada fila suma 3, así el daño total es el de antes.
// COMBO_WIN: segundos para volver a pegar después de que termina la espera del golpe; si no, el combo vuelve al primero.
const COMBO={bate:[.8,.85,1.35],cadena:[.9,.9,1.2],tabla:[.85,.8,1.35],llave:[.85,.85,1.3],aerosol:[.9,.9,1.2],micro:[.9,.85,1.25]},COMBO_WIN=.45;
// Rodada (Shift): distancia, duración e invulnerable (s), y espera hasta la próxima.
const ROLL={d:4.2,t:.36,inv:.36,cd:1.4};
// Aviso de cada ataque enemigo (s): marca roja en el piso y "!" arriba antes de que pegue. Una rodada a tiempo lo esquiva.
const TELL={golpe:.5,tiro:.6,salto:.55,carga:.75};
// Perro: salta desde hasta r hacia donde estabas, vuela t segundos y muerde a quien quede a menos de hit del aterrizaje.
const LEAP={r:6.5,t:.4,hit:1.4};
// Moto: carga en línea recta d unidades a sp por segundo y atropella a quien quede a menos de w.
const CHARGE={d:13,sp:17,w:1.2};
// Militar: después de cada tiro se cubre entre t[0] y t[1] segundos; cubierto recibe dm del daño.
const COVER={t:[2,3.5],dm:.3};
// Enemigos por nivel: vida a + b·nivel + c·nivel², daño a + b·nivel (después, por tipo con hp y dm de MOBS).
const ENEMY={hp:[30,22,1.6],dm:[5,5.2]};
const BARS=[
  {n:'La Barba',i:-5,j:3,c:'#b8743a',who:'El Barba',say:['Pasá, culiado, hay lugar','Acá adentro no entra ni Dios a molestar']},
  {n:'La Barba',i:-4,j:7,c:'#b8743a',who:'El primo del Barba',say:['La segunda sucursal, papá','Sentate donde quieras']},
  {n:'La Barba',i:-7,j:0,c:'#b8743a',who:'La Barba mayor',say:['En Alto Alberdi también se toma bien']},
  {n:'Lúpulo Negro',i:-2,j:4,c:'#5a7a3a',who:'La Colo',say:['Tenemos doce canillas y ninguna es agua','¿Rubia, roja o negra?']},
  {n:'La Valquiria',i:1,j:3,c:'#5a4a8a',who:'Sigrid de Unquillo',say:['¡Salud, guerrero!','El que rompe un vaso, lava todos']},
  {n:'El Jangada',i:1,j:-1,c:'#2f7a8a',who:'El Jangada',say:['Lo mejor del Centro, culiado','Hoy toca una banda']},
  {n:'Alma de Diamante',i:-1,j:-4,c:'#8a2f6a',club:1,who:'La Diamante',say:['Cruzaste el río, ahora bailá','La pista está al fondo']}];
// Autos usados: cada uno se compra desde su nivel y queda para siempre (P.cars). El que usás es P.car.
// Manejo (dr): v velocidad tope, a aceleración, t giro (rad/s), g agarre (cuánto sigue la trompa en vez de patinar),
// arm daño que recibís adentro. sz: medio largo y medio ancho para los choques.
const CARS={unito:{n:'El Unito',lv:15,p:4000,c:'#c8322f',s:'Liviano y rápido',d:'Chiquito y cuadrado, lo metés en cualquier lado.',dr:{v:16,a:12,t:2.7,g:5,arm:.85},sz:[2.15,.95]},
  palito:{n:'El Palito',lv:20,p:5500,c:'#8b929e',s:'Gasolero de primera y cinco puertas',d:'El de todos los días: va al súper, a la cancha y al baile.',dr:{v:15,a:10,t:2.4,g:8,arm:.78},sz:[2.25,.98]},
  corsa2:{n:'El Corsario',lv:25,p:7000,c:'#6a4fd0',s:'Redondito, ágil y el más tuneado del barrio',d:'Nació para ponerle parlantes y bajarlo al piso.',dr:{v:17,a:13,t:2.6,g:7,arm:.76},sz:[2.3,.99]},
  dunita:{n:'El Dunita',lv:30,p:8000,c:'#2f6fc4',s:'Estable y con un baúl enorme',d:'Una caja con ruedas: entra la banda y el asado.',dr:{v:13,a:8,t:1.9,g:11,arm:.7},sz:[2.6,1.02]},
  doce:{n:'El Doce',lv:40,p:12000,c:'#4f9a86',s:'Lento pero duro como una piedra',d:'Más viejo que la Cañada y no lo para nadie.',dr:{v:10,a:5,t:1.6,g:8,arm:.45},sz:[2.8,1.04]}};
// El lote de Don Cacho, en Güemes: los tres en exhibición y el lugar en la vereda donde queda estacionado el tuyo.
const LOT={x:-128,z:64,show:[['unito',-135.4,65],['palito',-131.7,65],['corsa2',-128,65],['dunita',-124.3,65],['doce',-120.5,65]],park:[-123,77.2]};
// Tuneo en el lote, por auto (P.mods[auto]): pintura, polarizado y calco son índices (0 = de fábrica); bajo y bajos son 0 o 1.
// Cada cambio se paga; volver a lo de fábrica o sacar algo es gratis.
const PAINT=['','#17131c','#e8e2d6','#ffd23f','#ff5a8a','#25d0b5','#7a6bff','#ff9a3c'];
const GLASS=[['Sin polarizar','#1c2230'],['Humo','#060609'],['Violeta','#3a1d5c'],['Espejado','#9aa6bb']];
const STICK=['Sin calco','Raya','Lunares','Rayo','Llamas','Tribal','La Docta','Damero','351','Chorreado','Neón','Culiadazo'];
const MODP={c:600,t:300,s:400,low:1500,spk:2000};
const KIOSK={x:-86.4,z:-4,n:'Kiosco La Cañada'};
const VICES=Object.keys(ITEMS).filter(k=>ITEMS[k].v);
const UP=[1,1,1,.75,.75,.75,.55,.55,.4]; // probabilidad de pasar de +n a +n+1
const upFail=u=>u<3?u:u<6?u-1:u<8?u-2:4;
const WINGS={graf:{n:'Alas de graffiti',c:['#25d0b5','#ff5a8a','#ffd23f']},neon:{n:'Alas de neón',c:['#ff3fa4','#7af7ff','#ffffff']},chapa:{n:'Alas de chapa',c:['#c9ccd6','#ff9a3c','#7d8290']}};
const WING_LV=12;
// Conjuntos de raid: una pieza por lugar del equipo y solo caen en su raid. p: [tipo base, nombre]. b2 y b4 se suman en calc al tener 2 y 4 piezas puestas
const SETS={
  torre:{n:'La pilcha del Capanga',c:'#e8b92f',b2:{def:.15},d2:'+15% de defensa',b4:{dmg:.12,mhp:.1},d4:'+12% de daño y +10% de vida',
    p:{arma:['Llave cruz','La llave del Capanga'],gorra:['Gorra plana','Gorra de la azotea'],buzo:['Campera inflada','Campera del Capanga'],pant:['Bermuda cargo','Cargo de seguridad'],zapas:['Botas de obra','Borcegos de la Torre'],cadena:['Medallón','Llavero del Patrón']}},
  tuneles:{n:'La pilcha del Sereno',c:'#22a39a',b2:{spd:.1},d2:'+10% de velocidad',b4:{crit:.08,mmp:.15},d4:'+8% de crítico y +15% de flow',
    p:{arma:['Cadena','El cadenazo del Sereno'],gorra:['Piluso','Piluso de la bajada'],buzo:['Remera larga','Piloto del Sereno'],pant:['Jogging caído','Jogging de la cripta'],zapas:['Zapas de skate','Galochas del túnel'],cadena:['Dije de barrio','Estampita de la Pelada']}},
  galpon:{n:'La pilcha re fisura',c:'#c44a8c',b2:{as:.12},d2:'+12% de golpes por segundo',b4:{dmg:.15,spd:.06},d4:'+15% de daño y +6% de velocidad',
    p:{arma:['Micrófono','El micrófono re pasado'],gorra:['Gorro de lana','Gorro sin dormir'],buzo:['Buzo XXL','Buzo de abstinencia'],pant:['Pantalón ancho','Bermudón de los Mellizos'],zapas:['Zapatillas gordas','Zapas de tres noches'],cadena:['Cadena gruesa','Dije del Mayor']}},
  hospital:{n:'La pilcha de la guardia',c:'#3f9a55',b2:{mhp:.15},d2:'+15% de vida',b4:{def:.1,crit:.06},d4:'+10% de defensa y +6% de crítico',
    p:{arma:['Tabla','La tabla de la camilla'],gorra:['Gorro de lana','Gorro de quirófano'],buzo:['Remera larga','Ambo de la guardia'],pant:['Jogging caído','Pantalón de ambo'],zapas:['Zapas de skate','Zuecos del turno noche'],cadena:['Dije de barrio','Credencial vencida']}},
  after:{n:'La pilcha del After',c:'#3fd07a',b2:{as:.08},d2:'+8% de golpes por segundo',b4:{spd:.08,crit:.06},d4:'+8% de velocidad y +6% de crítico',
    p:{arma:['Micrófono','El micrófono de DJ Cresta'],gorra:['Gorro de lana','Gorro de las 9 AM'],buzo:['Remera larga','Remera transpirada'],pant:['Bermuda cargo','Bermuda del after'],zapas:['Zapas de skate','Zapas pegajosas'],cadena:['Dije de barrio','Pulsera del Space']}},
  estadio:{n:'La pilcha del Sargento',c:'#e2742a',b2:{dmg:.1},d2:'+10% de daño',b4:{as:.1,def:.08},d4:'+10% de golpes por segundo y +8% de defensa',
    p:{arma:['Bate','El bate del bombo'],gorra:['Gorra plana','Gorra de la tropa'],buzo:['Campera inflada','Campera de la popular'],pant:['Bermuda cargo','Cargo de la colimba'],zapas:['Botas de obra','Borcegos del Sargento'],cadena:['Medallón','Silbato del Sargento']}}};
// Experiencia: bajas necesarias por nivel (12 + 9·nivel^1,25) por lo que da un enemigo de tu nivel
const need=l=>Math.round((13+l*7.5)*(12+9*Math.pow(l,1.25))), MAXLV=60;

const QUESTS=[
  {t:'Primeros papeles',d:'Bajá 5 inspectores en el Centro',k:'kill:inspector',n:5,r:{xp:240,$:60,criollo:3}},
  {t:'Dejá tu marca',d:'Pintá 1 pared',k:'paint',n:1,r:{xp:270,$:50,chapa:4}},
  {t:'Una vuelta',d:'Armá un fernet. Botella y coca, en los bares',k:'craft:fernet',n:1,r:{xp:120,$:70,birra:2}},
  {t:'Taller clandestino',d:'Mejorá un ítem en Güemes',k:'up',n:1,r:{xp:360,chapa:5}},
  {t:'Previa',d:'Tomate un fernet',k:'use:fernet',n:1,r:{xp:300,$:80,fernet:2}},
  {t:'Limpiá la galería',d:'Bajá 10 guardias',k:'kill:guardia',n:10,r:{xp:1050,$:150,chapa:4}},
  {t:'A ver qué hay',d:'Revisá 5 muebles en casas de los barrios',k:'loot',n:5,r:{xp:500,$:150,chapa:4}},
  {t:'El dueño del Centro',d:'Vencé a El Comisario',k:'kill:comisario',n:1,r:{xp:2700,$:400,lata:2}},
  {t:'Noche en Nueva Córdoba',d:'Bajá 12 urbanos',k:'kill:urbano',n:12,r:{xp:2700,$:300,turbina:1}},
  {t:'Rey del barrio',d:'Pintá 8 paredes',k:'paint',n:8,r:{xp:3300,$:400,lata:3}},
  {t:'Guerra de bandas',d:'Bajá 12 rivales de cualquier banda',k:'kill:rival',n:12,r:{xp:6000,$:600,lata:3}},
  {t:'Campaña sucia',d:'Vencé a El Intendente Fantasma',k:'kill:intendente',n:1,r:{xp:12000,$:900,lata:4}},
  {t:'Lo que hay abajo',d:'Limpiá Los Túneles, desde Plaza San Martín',k:'raid:tuneles',n:1,r:{xp:6000,$:900,lata:2}},
  {t:'Reyes de la ciudad',d:'Bajá 10 cordobeses de ley',k:'kill:cordobes',n:10,r:{xp:9000,$:1200,fernet:5}},
  {t:'La Torre',d:'Limpiá La Torre Tomada, en Nueva Córdoba',k:'raid:torre',n:1,r:{xp:20000,$:2500,lata:5}},
  {t:'Zona liberada',d:'Vencé a El Coronel',k:'kill:coronel',n:1,r:{xp:27000,$:3000,lata:5}}
];

const NPCS=[
  {id:'ruedas',n:'Rueda Loca',job:'Bicis, skates y rollers',x:-137,z:77,look:{hood:'#25d0b5',pants:'#e8b92f',hat:'side',cap:'#ff5a8a',hair:'rasta'},say:['Sobre ruedas todo es bajada','Esa BMX saltó la Cañada, te lo juro','¿Viste el skate gigante? Lo hice con una puerta']},
  {id:'armero',n:'El Cabo',job:'Fierros y explosivos',x:-151,z:77,look:{hood:'#4a5430',pants:'#2b2631',hat:'beanie',shades:1,beard:1},say:['Vos no me viste','Todo lo que ves acá se cayó de un camión','Con esto no se jode, culiado']},
  {id:'kiosco',n:'El Rulo',job:'Kiosco La Cañada',x:-86.4,z:-1.7,look:{hood:'#e8b92f',pants:'#2f6fc4',hat:'bucket'},say:['La birra está fría, culiado','Sentate acá nomá, mirá el arroyo']},
  {id:'fita',n:'La Fita',job:'Misiones',x:5,z:7,look:{hood:'#e8b92f',pants:'#3a3742',hat:'none',hair:'rasta'},say:['¿Buscás laburo, culiado?','El Centro está hasta las manos de inspectores']},
  {id:'tito',n:'Tito',job:'Kiosco',x:-8,z:8,look:{hood:'#c8322f',pants:'#7a5236',hat:'beanie'},say:['Hay criollitos calentitos','Barato, barato']},
  {id:'tito',n:'Doña Marta',job:'Kiosco del andén',x:26,z:-152,look:{hood:'#c44a8c',pants:'#3a3742',hat:'none',hair:'bun',hairc:'#8a8790'},say:['Acá paran todos los que van al Cerro','¿Querés un criollito, corazón?']},
  {id:'raid',rk:'tuneles',n:'El Topo',job:'Bajada a Los Túneles',x:-13.5,z:3,look:{hood:'#5a4a3a',pants:'#3a3742',hat:'bucket',beard:1},say:['Abajo hay cosas más viejas que la ciudad','¿Oíste eso, culiado?']},
  {id:'raid',rk:'galpon',n:'El Tuerto Omar',job:'Portón del Galpón',x:238,z:67,look:{hood:'#8a8790',pants:'#7a5236',hat:'side',beard:1},say:['Adentro son enormes, no te miento','Se tomaron toda la turbina y mirá cómo quedaron']},
  {id:'raid',rk:'hospital',n:'Doña Coca',job:'Portón del hospital',x:-41.5,z:-138,look:{hood:'#3f9a55',pants:'#e8e2d6',hat:'none',hair:'bun',hairc:'#8a8790'},say:['Ahí adentro la guardia nunca cerró, mi amor','Treinta años cerrado y todavía suena el timbre, culiado','Andá con la banda, que la Jefa no te da ni un turno']},
  {id:'raid',rk:'estadio',n:'El Utilero Ramón',job:'Boletería del estadio',x:-145,z:-26,look:{hood:'#e2742a',pants:'#2f6fc4',hat:'flat',cap:'#2f6fc4',beard:1},say:['La tropa de El Coronel se quedó con la cancha, culiado','Treinta años lavando camisetas y ahora ni me dejan entrar','Andá con la banda, que el Sargento no cobra ni un penal']},
  {id:'raid',rk:'torre',n:'La Llave',job:'Entrada a La Torre',x:45.5,z:131,look:{hood:'#2a2a32',pants:'#c8322f',hat:'beanie',shades:1},say:['Adentro son seis pisos. No vayas solo','La Torre no perdona']},
  {id:'taller',n:'El Chispa',job:'Taller clandestino',x:-139,z:89,look:{hood:'#3a3742',pants:'#2f6fc4',hat:'back'},say:['Traeme chapas, culiado, y lo hago brillar','Con +7 ya no te mira nadie igual']},
  {id:'cafe',n:'Nilda',job:'Café La Vereda',x:-117,z:89,look:{hood:'#22a39a',pants:'#3a3742',hat:'none',hair:'bun'},say:['Sentate, ¿qué te sirvo?','Acá se charla tranquilo']},
  {id:'boliche',n:'DJ Persiana',job:'Boliche El Sótano',x:-117,z:103.500,look:{hood:'#6b4bb0',pants:'#e8e2d6',hat:'side'},say:['Esta noche no se duerme','Fernet hay, culiado. Siempre hay']},
  {id:'club',n:'Don Hugo',job:'Club Unión y Fernet',x:-139,z:103.500,look:{hood:'#2f6fc4',pants:'#8a8790',hat:'beanie'},say:['Pasá, el club es de todos','Hay catres atrás si querés dormir']},
  {id:'autos',n:'Don Cacho',job:'Usados Don Cacho',x:-119,z:73,look:{hood:'#e8b92f',pants:'#7a5236',hat:'flat',cap:'#c8322f',beard:1,shades:1},say:['Fierros con historia, culiado','Este no te deja a pie ni a palos','Lo usaba una viejita para ir a misa nomá']},
  {id:'dealer',n:'El Mosca',job:'Contacto',x:-134.5,z:94,look:{hood:'#3f9a55',pants:'#3a3742',hat:'side'},say:['Pst, ¿qué andás buscando?','Yo no te vendí nada']},
];
const EXTRAS=[[38,-164],[25,-168],[-6,-6],[7,-5],[-4,9],[9,2],[-125,90],[-122,99],[-131,104],[-136,100],[-123,93]];
const CHAT={
  g:['¿Todo piola, culiado?','Uh, alto fernet me tomé anoche','Cortala con el setenta treinta, yo le pongo mitá y mitá','Ando má seco que lengua de loro','¡Qué hacé, bigote!','Má perdido que turco en la neblina ando','Los sanjuaninos se plantaron en Alberdi, che','En Nueva Córdoba no sabé si te habla un jujeño o uno de Trelew','Ayer cayó la infantería en el parque','Anda diciendo la gente que el Comisario para por el Centro, al este','Me pintaron la persiana de nuevo','Culiado, ¡qué llanta tenés!','En Alberdi hay que ir en grupo','¿Un truquito?','Dicen que con diez latas doradas te hacés unas alas','El colectivo viene cuando quiere'],
};
const STOPS=[['plaza',14,14.6],['guemes',-111.5,80],['nueva',16,112],['parque',80,49],['alberdi',-112,0],['costanera',-16,-79],['cuartel',112,-16],['canada',-81,48],['obs',-112,208],['uni',48,208],['altalb',-208,48],['alta',-48,-144],['estacion',46,-146],['vicente',208,48],['cerro',-176,-176],['torre',52,140],['libertador',-48,304],['jardin',112,304],['galpon',243,80]];
