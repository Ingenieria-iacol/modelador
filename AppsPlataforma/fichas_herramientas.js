/* ============================================================================
   FICHAS DE LAS HERRAMIENTAS DE LABS · tutorial corto, curso y guía de uso
   Lo usa la tarjeta «Diseño, Modelado y Simulación». El nombre, la descripción,
   las funciones y el alcance NO van aquí: se leen de HERRAMIENTAS en catalogo.html.

   Cada ficha lleva la misma «clave» que la herramienta tiene en HERRAMIENTAS.
     clip     Nombre del video en Videos Plataforma/tutoriales/ (.mp4, sin sonido, menos de un
              minuto) y de su imagen en ImagenesPlataformas/web/tutoriales/ (.webp).
     pasos    [segundo en que empieza, "texto del paso"]
     nota     Aclaración que se muestra debajo de los pasos (opcional).
     video    Id del video completo en YouTube (opcional).
     cursos   Clases donde se aprende: programa (201, 202 o 203), código, nombre y práctica.
     sinCurso Texto cuando la herramienta no tiene aula en Classroom.
     guia     Secciones de «Saber más»: { t: título, p: [párrafos] } o { t: título, n: [pasos] }.
     manual   { texto, url } de un documento descargable (opcional).
   ============================================================================ */
window.AULAS = {
  201: { nombre: "Ingeniería en Software ENTALPIA", url: "https://classroom.google.com/c/ODk0MDc2NzkyMTkz" },
  202: { nombre: "Diseño y Modelado de Redes a Presión", url: "https://classroom.google.com/c/NzcwNjE5Nzk4NjU4" },
  203: { nombre: "Ingeniería en Vaporización de GLP ENTALPIA", url: "https://classroom.google.com/c/NzAwMzUxNjg0MDE3" }
};

window.FICHAS = {
  isoflux: {
    clip: "isoflux", video: "mWWmzl1YRDo",
    pasos: [[0, "Ubica el tanque en el terreno"], [6.5, "Traza la tubería y sus ramales"], [19, "Inserta reguladores, medidores y válvulas"], [27.5, "Conecta los equipos de consumo"], [35.5, "Pon la red en marcha y lee caudal y presión"]],
    nota: "Grabado con la versión 44. Desde la 45 los menús de arriba están reorganizados; el dibujo se hace igual.",
    cursos: [
      { programa: 201, codigo: "ENT-110", nombre: "Interfaz y modelado isométrico con fluidez", practica: "Trazado de redes, componentes, propiedades y dibujo por voz." },
      { programa: 201, codigo: "ENT-120", nombre: "Hidráulica computacional de redes a presión", practica: "Cálculo de flujo, lectura de resultados y simulación de operación." },
      { programa: 202, codigo: "RDP-140", nombre: "Diseño hidráulico de redes ramificadas", practica: "Criterios de diseño aplicados sobre tu propia red." },
      { programa: 202, codigo: "RDP-150", nombre: "Redes malladas, métodos numéricos y simulación", practica: "Redes cerradas y simulación de la operación." }
    ],
    guia: [
      { t: "Cómo empezar", n: ["Ubica el tanque o la fuente en el dibujo.", "Traza la tubería. Los botones Subir, Nivel y Bajar definen hacia dónde va cada tramo.", "Haz clic sobre el tubo para sacar un ramal: Isoflux pone la te.", "Inserta las válvulas, los reguladores y el medidor sobre la tubería.", "Conecta los equipos en los extremos.", "Completa las propiedades de cada elemento.", "Calcula, y confirma presión, velocidad y caída en cada tramo.", "Revisa el despiece y descarga los entregables."] },
      { t: "Qué trae el manual técnico", p: ["Guía de operación paso a paso, fundamento matemático y algoritmos, metodología de soportería, plan de trabajo y mantenimiento, validación numérica y limitaciones. Son 47 páginas de la edición 33.6, así que las funciones más nuevas no aparecen allí; consúltalas en la Ayuda y en el registro de versiones dentro de Isoflux."] }
    ],
    manual: { texto: "Manual técnico, edición 33.6 (PDF)", url: "../AppsPlataforma/CadgasV2/Manual_Tecnico_Isoflux_V33.6.pdf" }
  },

  reguladores: {
    clip: "reguladores",
    pasos: [[0, "Elige el gas y las presiones"], [1.9, "Escribe la demanda"], [5.4, "Compara los reguladores que cumplen"], [9.1, "Simula el que elegiste"]],
    cursos: [
      { programa: 201, codigo: "ENT-132", nombre: "Selección de reguladores GN / GLP", practica: "Selecciona la regulación de un edificio con GLP y de un comercio con gas natural, y justifica marca, modelo y presiones de ajuste." },
      { programa: 202, codigo: "RDP-143", nombre: "Regulación, medición y etapas de presión", practica: "Elige los reguladores de primera y segunda etapa de tu red y verifica en Isoflux las presiones aguas abajo." },
      { programa: 203, codigo: "VAP-143", nombre: "Red de vapor y regulación", practica: "Selecciona los reguladores de una estación con vaporizador y verifica la presión mínima en cada equipo." }
    ],
    guia: [
      { t: "Cómo usarlo", n: ["Elige gas natural o GLP, y la etapa.", "Escribe la presión de entrada disponible y la de salida requerida.", "Escribe la demanda, o súmala por artefactos.", "Compara los reguladores que cumplen y su porcentaje de uso.", "Pulsa Simular para ver la cascada con la tubería aguas abajo."] },
      { t: "Presiones de referencia del catálogo", p: ["Gas natural, residencial interno: 16 a 23 mbar. GLP, residencial interno: 23 a 35 mbar. Gas natural comercial o industrial, segunda etapa: 17 a 25 mbar."] },
      { t: "Dentro de la herramienta", p: ["La pestaña Catálogo completo permite consultar cada referencia, y Conversiones y guía reúne los factores de conversión del catálogo Humcar 2023-2."] }
    ]
  },

  ia: {
    clip: "ia",
    pasos: [[0, "Conoce los 8 módulos del programa"], [2.5, "Revisa el contenido de cada asignatura"], [9.2, "Mira cómo se evalúa y qué entregas"]],
    sinCurso: "Este programa es en sí mismo un curso autodirigido y todavía no tiene aula en Google Classroom. Todo su contenido está en la página del programa.",
    guia: [
      { t: "Cómo está organizado", p: ["Son 8 módulos de 16 semanas y 160 créditos. Cada módulo termina con un proyecto integrador, y el último es el proyecto de grado con su sustentación."] },
      { t: "Cómo se evalúa", p: ["Quices, talleres, parcial y proyecto integrador, en escala de 0,0 a 5,0. La nota mínima es 3,5."] }
    ]
  },

  vaporizacion: {
    clip: "vaporizacion",
    pasos: [[0, "Escribe el tanque, el clima y la demanda"], [3.4, "Baja el nivel: el aviso dice si alcanza"], [8, "Vuelve a llenar y prueba con frío"], [13.2, "Mira el tanque con sus componentes"], [19.1, "Simula el comportamiento hora a hora"]],
    cursos: [
      { programa: 203, codigo: "VAP-120", nombre: "Vaporización natural de tanques", practica: "Área mojada, nivel y clima; simulación de 24 a 72 horas y baterías de tanques." },
      { programa: 203, codigo: "VAP-111", nombre: "Propiedades del propano, el butano y sus mezclas", practica: "Cambia el porcentaje de propano con el mismo tanque y clima, y explica la diferencia." },
      { programa: 202, codigo: "RDP-161", nombre: "GLP: equilibrio líquido–vapor y vaporización", practica: "Determina la capacidad de un tanque de 1 000 galones y decide si tu red necesita vaporizador." },
      { programa: 201, codigo: "ENT-133", nombre: "GLP: almacenamiento, vaporización y fase líquida", practica: "Dimensiona el almacenamiento de GLP de un conjunto residencial." }
    ],
    guia: [
      { t: "Cómo usarlo", n: ["Llena los datos de la izquierda: tanque, nivel, propano, temperatura y demanda.", "Lee el aviso de arriba: verde si el tanque alcanza, ámbar si queda justo y rojo si no alcanza.", "En Tanque 3D, arrastra para girar. Los números corresponden a los componentes que la NTC 3853 exige para ese volumen.", "En Simulador dinámico, revisa la presión y el nivel hora a hora.", "En Memoria de cálculo está cada ecuación con tus números."] },
      { t: "Normativa y cronograma", p: ["Muestra el estado de las resoluciones 40245 y 40246 y una ruta de certificación con fechas a partir de tu fecha de inicio. Verifica siempre la norma vigente con un organismo de inspección acreditado antes de construir u operar."] }
    ]
  },

  voronoi: {
    clip: "voronoi",
    pasos: [[0, "Escribe los datos del proyecto"], [2.2, "Importa tus puntos de campo"], [7.5, "Cada punto queda en la zona de su sitio más cercano"], [11.1, "Elige el método y los colores"], [14.8, "Revisa las áreas y exporta"]],
    nota: "Los puntos del video son datos de ejemplo. Mapa © colaboradores de OpenStreetMap.",
    cursos: [
      { programa: 201, codigo: "ENT-163", nombre: "Mundo VR y visualización avanzada", practica: "El diagrama de Voronoi hace parte de las herramientas de esta clase." }
    ],
    guia: [
      { t: "Cómo usarlo", n: ["Llena los datos del proyecto. Acompañan cada archivo exportado.", "Captura los puntos con el GPS del celular, o impórtalos de CSV, GeoJSON, KML, KMZ, GPX o enlaces de Google Maps.", "Define el límite: rectángulo, envolvente ampliada o tu propio polígono.", "Calcula con Voronoi clásico o con diagrama de potencia, que da más territorio a los sitios de mayor capacidad.", "Revisa áreas, vecinos y puntos asignados, y exporta."] },
      { t: "Para tomar buenos puntos", p: ["Hazlo al aire libre, con el celular quieto y la ubicación en alta precisión. Un celular suele dar entre 3 y 10 metros; para límites contractuales usa un receptor GNSS con corrección.", "Guarda el proyecto (.json) al terminar cada jornada."] },
      { t: "Cálculo", p: ["Las coordenadas se llevan a MAGNA-SIRGAS / Origen Nacional (EPSG:9377). El control de cierre compara la suma de las celdas con el área del límite."] },
      { t: "Privacidad", p: ["Los puntos se procesan en tu equipo. Si corresponden a viviendas o usuarios identificables, trátalos como datos personales."] }
    ]
  },

  glp: {
    clip: "glp", video: "T2hnEtYvv4c",
    pasos: [[0, "Arranca con la red de ejemplo"], [2.1, "Revisa el dictamen de la red"], [5.6, "Pon la red en marcha"], [11, "Sigue el tutor de diseño paso a paso"]],
    cursos: [
      { programa: 203, codigo: "VAP-130", nombre: "Vaporizadores forzados: tecnología, selección y dimensionamiento", practica: "Asigna un modelo de catálogo, con reserva N+1, y deja las verificaciones en verde o justificadas." },
      { programa: 203, codigo: "VAP-141", nombre: "Línea de líquido, presión de entrada y bomba", practica: "Corrige una red con vaporizador hasta eliminar el flash y cumplir el NPSH." },
      { programa: 202, codigo: "RDP-162", nombre: "Redes de GLP en fase líquida", practica: "Modela una línea tanque, bomba y vaporizador, y verifica NPSH y velocidades." },
      { programa: 201, codigo: "ENT-133", nombre: "GLP: almacenamiento, vaporización y fase líquida", practica: "Dimensiona el almacenamiento de GLP de un conjunto residencial." }
    ],
    guia: [
      { t: "Cómo empezar", n: ["Abre un ejemplo desde Archivo, o dibuja tu red con la paleta del diseñador.", "Completa la pestaña Proyecto y los datos de cada elemento.", "Lee el dictamen en Resultados: dice qué cumple y qué no.", "Pulsa Simulación para operar válvulas y bombas con la red en marcha.", "Genera el informe PDF consolidado."] },
      { t: "Lo que cambia al pasar de vapor a líquido", p: ["La presión la fija la temperatura, no un regulador. El líquido sale del tanque al borde de hervir, así que cualquier caída de presión en la succión puede formar vapor y hacer cavitar la bomba."] },
      { t: "Manual completo dentro de la herramienta", p: ["El botón Ayuda abre el manual de uso, el glosario y el registro de versiones, y permite descargarlo. Lee allí la sección 13, «Lo que debes saber antes de confiar en los números»."] }
    ]
  },

  cpd: {
    clip: "cpd",
    pasos: [[0, "Enciende el calentador"], [2.6, "Abre el gas y la llave de agua"], [8.2, "Lee la llama, el CO y la temperatura de salida"], [10.5, "Cierra el aire y mira cómo sube el CO"], [16.2, "Abre el aire y el CO vuelve a bajar"]],
    cursos: [
      { programa: 201, codigo: "ENT-142", nombre: "Validaciones técnicas especializadas", practica: "El calibrador de combustión y los códigos de error de calentadores son temas de esta clase." },
      { programa: 203, codigo: "VAP-161", nombre: "Puesta en marcha y mantenimiento", practica: "El simulador se usa como apoyo para entender la combustión." }
    ],
    guia: [
      { t: "Cómo usarlo", n: ["Pulsa Encender y abre la llave de agua.", "Ajusta la presión de red, la presión de gas, el regulador, la válvula de gas y el obturador de aire.", "Observa la llama, el CO, la relación aire/combustible (λ) y la eficiencia. La alarma de CO se activa sobre 200 ppm.", "Elige la marca del equipo: si una falla se sostiene 3 segundos, la pantalla muestra el código de esa marca.", "Pulsa Ver causa y solución, o Códigos de error, para consultar cualquier código."] },
      { t: "Fallas que reproduce", p: ["Hay agua y no llega gas: falla de encendido o pérdida de llama.", "λ menor de 0,85: aire de combustión insuficiente.", "Agua de salida por encima de 80 °C: sobrecalentamiento."] },
      { t: "Modelo de cálculo", p: ["ΔT = P térmica / (ṁ agua · cp), con cp = 4,186 kJ/kg·K. La potencia térmica es la potencia de gas por la eficiencia, que depende de λ."] }
    ]
  }
};
