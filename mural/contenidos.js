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
                                      "ficha:4" (vaporización), "ficha:5" (Voronoi),
                                      "ficha:6" (GLP fase líquida)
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
// Canal de YouTube: enlace que aparece debajo del mural
window.MURAL_CANAL = "https://www.youtube.com/channel/UCi2vuDM7xsn4WlyTQhDH7hA/videos";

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
        tipo: "Video",
        titulo: "De un boceto a mano a un plano",
        texto: "La I.A. lee el boceto, dibuja la red de gas en isométrico, la simula y propone alternativas.",
        fecha: "2026-11-27",
        imagen: "../ImagenesPlataformas/mural/yt-boceto-a-plano.webp",
        video: "https://youtu.be/lu_yxVZ-zKM",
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
        titulo: "El isométrico se dibuja mientras caminas",
        texto: "Isoflux AR mide la tubería con la cámara del celular y arma el plano durante el recorrido.",
        fecha: "2026-12-09",
        imagen: "../ImagenesPlataformas/mural/yt-isoflux-ar.webp",
        video: "https://youtu.be/4Ncqta0Zywc",
        destino: "ficha:1",
        boton: "Conocer Isoflux"
    },
    {
        tipo: "Mejora",
        titulo: "P.A.M.: plan de aseguramiento metrológico",
        texto: "Cada medidor, corrector o manómetro de la red lleva su hoja de vida y su plan de calibración dentro del modelo.",
        fecha: "2026-11-17",
        imagen: "../ImagenesPlataformas/mural/yt-pam.webp",
        video: "https://youtu.be/IMmZTY4WF24",
        destino: "ficha:1",
        boton: "Conocer Isoflux"
    },
    {
        tipo: "Video",
        titulo: "SofI.A. presenta la ventana de Psinapsis",
        texto: "Las novedades de Isoflux 44.7 a 44.9, contadas por SofI.A.",
        fecha: "2026-12-29",
        imagen: "../ImagenesPlataformas/mural/yt-psinapsis-sofia.webp",
        video: "https://youtu.be/qlX1JKf2ix4",
        destino: "ficha:1",
        boton: "Conocer Isoflux"
    },
    {
        tipo: "Ingeniería",
        titulo: "GLP en fase líquida, paso a paso",
        texto: "Recorrido por el modelador que dimensiona redes de gas licuado de petróleo en estado líquido.",
        fecha: "2026-11-11",
        imagen: "../ImagenesPlataformas/mural/yt-glp-liquido.webp",
        video: "https://youtu.be/T2hnEtYvv4c",
        destino: "ficha:6",
        boton: "Ver la herramienta"
    },
    {
        tipo: "Video",
        titulo: "Inducción a Isoflux",
        texto: "Una red de gas completa en diez pasos, desde ubicar el tanque hasta ponerla en marcha. Grabado con la versión 44.",
        fecha: "2026-12-28",
        imagen: "../ImagenesPlataformas/mural/induccion-isoflux.webp",
        vista: "../Videos Plataforma/mural/induccion-isoflux-vista.mp4",
        video: "https://youtu.be/mWWmzl1YRDo",
        destino: "programa:201",
        boton: "Ver el programa de formación"
    },
    {
        tipo: "Video",
        titulo: "Del plano a la realidad virtual",
        texto: "Recorrido inmersivo por una red modelada en Isoflux.",
        fecha: "2026-10-26",
        imagen: "../ImagenesPlataformas/web/img_logo_entalpia_vr.webp",
        video: "https://youtu.be/xqiJiSv_kpo",
        destino: "ficha:vr",
        boton: "Conocer Mundo VR"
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
