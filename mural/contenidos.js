/* ============================================================================
   MURAL DE LA PORTADA · CONTENIDOS
   Este es el único archivo que se edita para publicar en el mural de index.html.
   La primera tarjeta de la lista es la primera que se ve.

   PARA PUBLICAR ALGO NUEVO
   1. Sube la imagen a   ImagenesPlataformas/mural/   (horizontal 16:9, ideal 1280 x 720).
   2. Copia un bloque { ... }, pégalo de primero y cambia sus textos.

   CAMPOS
   tipo     Etiqueta de color: Video, Software, Mejora, Investigación, Ingeniería, Formación o Noticia.
   titulo   Título corto.
   texto    Una o dos frases.
   imagen   Imagen de la tarjeta.
   destino  A dónde lleva. Puede ser:
              una página del Hub      "../Modales Plataforma/CentroDeObras.html"
              otra página de internet "https://..."  (abre en pestaña aparte)
              una ficha de la portada "ficha:1" (Isoflux), "ficha:2" (reguladores), "ficha:vr",
                                      "ficha:4" (vaporización), "ficha:5" (Voronoi)
              un programa del Campus  "programa:201", "programa:202" o "programa:203"
   boton    Texto del botón que lleva al destino.

   OPCIONALES
   video    Video completo: un .mp4 (menos de 100 MB) o un enlace de YouTube. Al hacer clic
            se abre el reproductor, y desde allí el botón lleva al destino.
   vista    Clip corto sin sonido (.mp4, unos 10 s) que se mueve dentro de la tarjeta.
   fecha    "AAAA-MM-DD".
   credito  Créditos que se muestran debajo del video.
   oculto   true para guardar la tarjeta sin mostrarla.
   ============================================================================ */
window.MURAL = [
    {
        tipo: "Video",
        titulo: "Tu proyecto, ubicado en el mapa",
        texto: "SofI.A. muestra cómo llevar la red de Isoflux a su sitio real, girarla con sus medidas y abrirla en Google Earth.",
        fecha: "2026-12-29",
        imagen: "../ImagenesPlataformas/mural/isoflux-mapa.webp",
        vista: "../Videos Plataforma/mural/isoflux-mapa-vista.mp4",
        video: "../Videos Plataforma/mural/isoflux-mapa.mp4",
        destino: "ficha:1",
        boton: "Conocer Isoflux",
        credito: "Mapa © colaboradores de OpenStreetMap. Voz creada con grabaciones de OpenSLR 72 (CC BY-SA 4.0)."
    },
    {
        tipo: "Mejora",
        titulo: "Isoflux 46: vaporizadores a escala real",
        texto: "Siete tipos de vaporizador de GLP con sus medidas, y tanques y calderas que ahora se apoyan sobre el piso.",
        fecha: "2026-12-30",
        imagen: "../ImagenesPlataformas/mural/isoflux-46-vaporizadores.webp",
        destino: "ficha:1",
        boton: "Conocer Isoflux"
    },
    {
        tipo: "Software",
        titulo: "Centro de Obras",
        texto: "Todas las obras en una sola pantalla: avance, fechas de entrega, planos, campo y calidad. Se ingresa con la cuenta Pioneer's.",
        fecha: "2026-12-30",
        imagen: "../ImagenesPlataformas/mural/centro-de-obras.webp",
        destino: "../Modales Plataforma/CentroDeObras.html",
        boton: "Abrir el Centro de Obras"
    },
    {
        tipo: "Video",
        titulo: "Inducción a Isoflux",
        texto: "Una red de gas completa en diez pasos, desde ubicar el tanque hasta ponerla en marcha. Grabado con la versión 44.",
        fecha: "2026-12-28",
        imagen: "../ImagenesPlataformas/mural/induccion-isoflux.webp",
        vista: "../Videos Plataforma/mural/induccion-isoflux-vista.mp4",
        video: "../Videos Plataforma/mural/induccion-isoflux.mp4",
        destino: "programa:201",
        boton: "Ver el programa de formación"
    },
    {
        tipo: "Ingeniería",
        titulo: "Zonas de influencia con Voronoi",
        texto: "Cómo asignar cada usuario a su punto de suministro más cercano a partir de coordenadas tomadas en campo.",
        imagen: "../ImagenesPlataformas/web/img_voronoi_banner.webp",
        destino: "ficha:5",
        boton: "Ver la herramienta"
    }
];
