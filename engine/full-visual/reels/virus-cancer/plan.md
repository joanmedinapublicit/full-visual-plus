# Plan visual: virus contra el cáncer (una apertura: el creador se queda con la 1)

aprobado: 2026-10-14, por el creador en el chat ("vale")

Se lee solo la columna de la derecha y debe contar el guion. "Cae en" = un evento justo en la palabra; "termina en" =
algo que se construye y acaba en la palabra. Tiempos de la apertura 1 (63,3 s); las otras solo cambian el hook y
desplazan el resto menos de 1 s. Datos: `workspace/projects/2026-10-14-full-visual-virus-cancer/research.md`.

## Para todo el reel

- **El estilo, solo en este vídeo:** dibujo
  plano con brillo, sin contornos negros, colores saturados sobre violeta muy oscuro, profundidad con células
  desenfocadas al fondo y partículas de luz flotando. Todo respira: las células laten, los virus giran despacio.
- **El reparto, siempre el mismo dibujo:** células de cáncer azules con núcleo magenta; células sanas amarillas;
  el sarampión, una bola verde con pinchos; el segundo virus, una bala azul con pinchos; las defensas, células
  naranjas con patitas; los anticuerpos, pequeñas "Y" blancas; Beata, dibujada con bata y gafas, con su nombre.
- **La cosa continua: su tumor.** Un racimo de células azules. Recibe el pinchazo en el hook, una de sus células se
  ve por dentro (3-4), lo atacan las defensas (5), encoge y se despega del músculo (7) y ya no vuelve (8).
- **Etiquetas:** una pastilla de color con el nombre de la cosa. Cada número real lleva su fuente en gris.
- **Lo que no cambia:** subtítulo de la casa (Figtree, blanco y gris, recuadro azul), una palabra cada vez, cada
  cambio en su palabra, transición en bloque hacia arriba entre escenas. **Fondo:** violeta muy oscuro (#1B0C3A) en todas.
  **Elementos fijos:** ninguno (la barra "¿Funcionó? · al final" se probó y el creador la quitó). **Sonido:** solo efectos, sin música, solo donde pasa algo en la imagen y nunca en un cambio de escena (`sound/mix.mjs`).

## Los cuatro hooks

### 1a. Apertura 1, versión 2, 0,0 a 5,4 s (la que se queda el creador, 2026-10-14: "me quedo con el 1")
"Esta viróloga se inyectó en su propio tumor virus que había cultivado ella misma en su laboratorio."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | la punta de una aguja enorme con una gota verde llena de virus diminutos, bajando hacia un tumor cuyas células la miran con ojitos nerviosos |
| (0,6 s) | la gota toca la piel y sus virus esperan encima; la aguja aprieta y hunde la célula |
| inyectó | cae en: la piel revienta, la aguja entra y los virus se lanzan dentro con cara de ir a por todas |
| propio | empieza: el plano se aleja de las células al pecho y del pecho a Beata, con bata y gafas, clavándose la jeringa en su propio pecho (el gran golpe del hook) |
| tumor | cae en: el brillo magenta de su pecho pasa a verde con un anillo |
| cultivado | cae en: en la otra mano, un matraz con sus virus burbujeando |
| misma | cae en: Beata te mira |
| laboratorio | cae en: su laboratorio aparece alrededor |

### 1b. Apertura 2, 0,0 a 6,2 s
"El sarampión, ese del que te vacunaron de pequeño, le ayudó a una científica a encoger su propio tumor."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | un virus del sarampión enorme, girando, cae hacia el tumor que espera abajo |
| sarampión | cae en: se planta en el centro, con su etiqueta "Sarampión" |
| vacunaron | cae en: a su lado, un vial de vacuna infantil con su etiqueta |
| científica | cae en: la mano con guante y la jeringa cargada de ese virus |
| encoger | cae en: el virus se lanza contra el tumor y el tumor encoge de golpe |

### 1c. Apertura 3, 0,0 a 5,5 s
"Al sarampión le chiflan las células del cáncer de mama, y una viróloga lo usó contra el suyo."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | un enjambre de virus verdes ya se lanza contra una pared de células de cáncer que llena la parte de abajo |
| chiflan | cae en: los virus se pegan a las células y salen corazoncitos (el chiste del hook) |
| cáncer | cae en: la etiqueta "Cáncer de mama" sobre la pared de células |
| viróloga | cae en: entra la mano con guante y la jeringa |
| suyo | cae en: la aguja se clava y suelta otra nube de virus |

### 1d. Apertura 4, 0,0 a 5,9 s
"El cáncer de esta viróloga volvía en menos de 2 años, hasta que lo atacó con sus propios virus."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | el tumor brotando: sus células se dividen rápido y el racimo crece |
| 2 | cae en: un contador de años salta 2016, 2018, 2020 y el tumor vuelve a crecer en cada salto |
| atacó | cae en: una nube de virus verdes entra en tromba |
| virus | cae en: las células tocadas se ponen verdes y la primera revienta |

## El cuerpo (igual en las cuatro)

### 2. `beata`, 5,6 a 11,8 s
"Se llama Beata Halassy, viróloga en Zagreb, y en 2020 el cáncer de mama le volvió por segunda vez."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | Beata, grande, en su laboratorio: bata, gafas, matraces con líquido verde detrás |
| Halassy | cae en: su nombre se escribe en una pastilla |
| Zagreb | cae en: debajo, "Viróloga · Universidad de Zagreb" |
| 2020 | termina en: una línea de tiempo se dibuja: 2016 cáncer, 2018 vuelve, 2020 |
| segunda | cae en: el punto de 2020 se enciende en magenta con el tumor dibujado |

### 3. `puertas`, 11,8 a 17,6 s
"Lo curioso es que las células de ese cáncer están llenas de puertas que usa el sarampión para colarse."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | una sola célula de ese tumor, enorme, latiendo, con su etiqueta "Célula de cáncer de mama" |
| puertas | termina en: por toda su piel brotan puertecitas (sus receptores reales, CD46 y nectina-4) |
| sarampión | cae en: un virus verde baja flotando hacia ella |
| colarse | cae en: se engancha a una puerta y la piel se lo traga |

### 4. `palomita`, 17,6 a 23,5 s
"Ya dentro, se copia hasta que la célula revienta como una palomita, y las copias saltan a la siguiente."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | la misma célula, con el virus ya dentro |
| copia | termina en: dentro hay 2, 4, 8... cada vez más virus y la célula se va poniendo verde y se hincha |
| revienta | cae en: estalla en trozos con un fogonazo (el golpe de la escena) |
| palomita | cae en: los trozos quedan esponjosos, como una palomita |
| saltan | cae en: las copias salen disparadas hacia las células vecinas |
| siguiente | cae en: una se cuela en la de al lado, que empieza a ponerse verde |

### 5. `alarma`, 23,5 a 28,9 s
"Y encima, cada explosión hace saltar la alarma, y las defensas por fin van a por el tumor."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | el tumor entero, con células verdes reventando aquí y allá |
| explosión | cae en: otra célula estalla |
| alarma | cae en: de cada estallido salen anillos rojos de alarma |
| defensas | cae en: entran las defensas naranjas por los lados, con su etiqueta |
| tumor | cae en: se pegan al tumor; un contador sube de 10 % a 45 % "defensas dentro del tumor" (Vaccines, 2024) |

### 6. `calendario`, 28,9 a 39,1 s
"Así que, con sus médicos vigilando, se inyectó sarampión cada 3 o 4 días durante 3 semanas. Y luego cambió a otro virus, para que su cuerpo no aprendiera a frenar el primero."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | un calendario de 3 semanas, con Beata pequeña a un lado |
| médicos | cae en: arriba asoman dos médicos con un monitor |
| sarampión | cae en: la primera jeringa verde cae en su día |
| semanas | termina en: van cayendo jeringas cada 3 o 4 días, 7 en total |
| virus | cae en: el virus del calendario se transforma: de bola verde a bala azul, con su etiqueta |
| frenar | cae en: unos anticuerpos (las "Y") rodean al sarampión y lo bloquean |
| primero | cae en: el sarampión se apaga en gris; la bala azul pasa libre |

### 7. `encoge`, 39,1 a 46,1 s
"En 2 meses, el tumor se quedó en poco más de un tercio y se despegó del músculo, así que se lo quitaron con una operación sencilla."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | el tumor clavado en el músculo (una capa roja a rayas debajo), con su contador "2,47 cm³" |
| tercio | termina en: el tumor encoge y el contador baja a 0,91 cm³ (Vaccines, 2024) |
| despegó | cae en: sus raíces se sueltan del músculo y el tumor se levanta |
| quitaron | cae en: unas pinzas lo cogen y lo sacan por arriba |
| sencilla | cae en: el músculo queda limpio, con un check |

### 8. `anos`, 46,1 a 53,1 s
"Antes, el cáncer le volvía en menos de 2 años. Esta vez, casi 4 años después, seguía sin rastro de él."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | la línea de tiempo de la escena 2: 2016, 2018, 2020 |
| 2 | cae en: entre los puntos, dos tramos cortos con "22 meses" y "21 meses" |
| 4 | termina en: después de la operación crece un tramo largo y su contador sube hasta "45 meses" |
| rastro | cae en: al final del tramo, una célula sana amarilla y "sin rastro" (Vaccines, 2024) |

### 9. `aviso`, 53,1 a 59,3 s
"Eso sí, luego hizo un año de tratamiento convencional, y ella avisa: esto no debe ser lo primero que pruebes."

| Palabra | Qué cambia |
|---|---|
| primer fotograma | Beata otra vez, con un gotero a su lado |
| año | cae en: la bolsa del gotero se etiqueta "1 año de tratamiento" |
| avisa | cae en: entra la página real de su estudio en Vaccines |
| no | cae en: se subraya su frase: "no debería ser el primer enfoque" |
| primero | cae en: la frase queda marcada en amarillo |

### 10. `cta`, 59,3 a 63,3 s
"Envíaselo a ese amigo que cree que todos los virus son malos."

| Palabra | Qué cambia |
|---|---|
| Envíaselo | cae en: este reel en la pantalla de Instagram; un dedo pulsa el avión de papel y sube la hoja de compartir |
| amigo | cae en: el dedo elige a un amigo |
| virus | cae en: su foto de perfil es un virus verde con cara de malo |
| malos | cae en: el dedo pulsa "Enviar" y sale "Enviado" |

## Lo primero que construyo

Los cuatro hooks y el pasaje más difícil del cuerpo: `puertas` y `palomita` (11,8 a 23,5 s), la célula por dentro.
Lo reviso tres veces como mínimo y te lo enseño junto. Solo cuando lo aceptes hago el resto.
