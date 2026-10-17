# Review passes: ganchos y pasaje de las ondas (2026-10-16)

## Pasada 1 (stills del pasaje)
- Ambulancia, personas y piedra demasiado pequeñas para un móvil: fuente x1.5, personas x1.5, calle más ancha, círculos cada 80 px.
- La píldora "1.225 km/h" se partía en dos líneas y tapaba la ambulancia: una sola línea (nowrap).
- La píldora de velocidad no se leía sobre el fondo oscuro: borde visible.
- Cabezas vistas desde arriba parecían ojos: ahora pelo, sin cara.
- Subtítulo: 10 bloques no cabían en dos líneas a 74 px; partidos en bloques más cortos y comprobados renderizando los 52.

## Pasada 2 (vídeo, check.py render, tiras de 60 fps)
- Gancho 3: el caza ya había cruzado París en el fotograma 0 (el pre-roll lo movía); la fuente empieza ahora antes del mapa.
- Gancho 1: la persona aparecía 1 s antes del golpe; cámara más lenta para que se vea casi 2 s.
- Traspaso gancho → ondas: el "rise" subía el gancho por encima del subtítulo; ahora "zoom" (reel.json handovers).
- Gancho 1 demasiado tranquilo en el fotograma 0: ambulancia x2.2, Mach 0,97 desde el inicio, ondas más brillantes (la pared blanca ya está en el morro).

## Pasada 3 (tiras de los 4 ganchos)
- Gancho 2 flojo en el primer segundo: ambulancia x2.1, Mach 0,6, ondas más densas y brillantes.
- Ganchos 3 y 4, pasaje: sin saltos, sin apariciones de la nada, sin fotogramas vacíos en el traspaso; check.py render ok en los 4.
- Pendiente fuera de esta fase: el traspaso a "nasa" falla (8 fotogramas vacíos) porque esa escena aún no está construida.
