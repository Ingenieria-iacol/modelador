/* ============================================================================
   TECNOLOGÍAS BÁSICAS · Calculadoras, Ingeniería de proceso y Validaciones técnicas
   GRUPOS: las tarjetas de cada página, en orden. FICHAS: tutorial, curso y guía de cada una.
   Los campos de FICHAS se explican en fichas_herramientas.js, que se carga antes que este archivo.
   Para agregar una herramienta: una línea en su grupo y una ficha con la misma «clave».
   ============================================================================ */
// Cursos del Campus que no tienen aula en Classroom
AULAS[105] = { nombre: "Curso del Campus · NTC 3631" };
AULAS[106] = { nombre: "Curso del Campus · NTC 3833" };

window.GRUPOS = {
  calculadoras: [
    {"clave": "ventilacion", "nombre": "Calculadora de ventilación", "url": "../AppsPlataforma/Calculadora de ventilacion 3631 V_Libre.html", "imagen": "../ImagenesPlataformas/web/ImCalculadoraEspecializada.webp", "resumen": "Determina si el volumen de un recinto alcanza para la potencia de los artefactos a gas instalados, según la NTC 3631.", "descripcion": "Compara el volumen del recinto con la potencia instalada y dice si es un espacio confinado o no confinado, según el criterio de la NTC 3631. Con eso sabes si el recinto necesita aberturas permanentes de aire.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3631 y las condiciones reales del sitio."},
    {"clave": "unidades", "nombre": "Convertidor SIM", "url": "../AppsPlataforma/Convertidor de unidades Todas las unidades.html", "imagen": "../ImagenesPlataformas/web/ImagenConvertidorUniversalDeUnidades.webp", "resumen": "Convierte entre unidades de 12 magnitudes de uso frecuente en ingeniería de gas: presión, caudal, energía, potencia y más.", "descripcion": "Convierte valores de longitud, área, volumen, masa, presión, caudal, energía, potencia, velocidad, temperatura, tiempo y datos. Muestra el factor de equivalencia y funciona sin conexión.", "alcance": ""},
    {"clave": "convertidor-glp", "nombre": "Convertidor universal GLP", "url": "../AppsPlataforma/app_convertidor_universal_glp.html", "imagen": "../ImagenesPlataformas/web/Imagen004convertidorGLP.webp", "resumen": "Convierte GLP entre kilogramos, galones, metros cúbicos de vapor, BTU y kWh, y da su equivalente en gas natural.", "descripcion": "Pasa una cantidad de GLP a todas sus unidades de uso común y calcula cuánto gas natural entrega la misma energía. Muestra el desarrollo con tus valores.", "alcance": "Los poderes caloríficos son valores de referencia. Para facturación o diseño usa el poder calorífico certificado por tu proveedor."}
  ],
  proceso: [
    {"clave": "enginneria", "nombre": "EnginnerIA", "url": "../AppsPlataforma/Chat Bot.html", "imagen": "../ImagenesPlataformas/web/logoIngenieroIA.webp", "resumen": "Chatea con una inteligencia artificial entrenada en redes de gas y sistemas de combustión.", "descripcion": "Da acceso al Ingeniero Chatbot, un asistente conversacional especializado en redes de gas y sistemas de combustión.", "alcance": "Las respuestas del asistente son orientativas. Verifícalas contra la normativa vigente y con un profesional competente."},
    {"clave": "flowspec", "nombre": "FlowSpec", "url": "../AppsPlataforma/app_catalogo_reguladores.html", "imagen": "../ImagenesPlataformas/web/ImagenReguladores.webp", "resumen": "Preselecciona reguladores industriales a partir de la presión de entrada, la de salida y el caudal, en cualquier unidad.", "descripcion": "Filtra un catálogo corto de seis reguladores industriales, con salidas nominales de 50 a 1 400 mbar, y los ordena de menor a mayor capacidad. Para instalaciones residenciales o de GLP conviene usar el Selector de regulación, en Diseño, Modelado y Simulación.", "alcance": "Preselección orientativa. Confirma siempre con la curva de capacidad y la ficha técnica del fabricante."},
    {"clave": "centraldocs", "nombre": "CentralDocs", "url": "../AppsPlataforma/app_gestor_normativo.html", "imagen": "../ImagenesPlataformas/web/ImagenGestorNormativo.webp", "resumen": "Biblioteca de documentos técnicos y normativos: decretos, resoluciones, NTC, especificaciones y certificados.", "descripcion": "Reúne en un solo lugar los documentos técnicos y normativos de la biblioteca compartida, organizados por carpeta y con buscador.", "alcance": "Verifica siempre que la versión consultada sea la vigente."},
    {"clave": "codigos-error", "nombre": "Código de error CPD", "url": "../AppsPlataforma/appcodigoserrorcalentadores.html", "imagen": "../ImagenesPlataformas/web/ImgErroresCPD_CA.webp", "resumen": "Identifica la falla de un calentador a gas por su código de error y aprende a corregirla.", "descripcion": "Asistente de diagnóstico de calentadores a gas: interpreta el código de error según la marca y propone la causa y los pasos de solución. Usa la misma base de códigos del Modelador CPD.", "alcance": "Guía de asistencia: no reemplaza el manual del fabricante."}
  ],
  validaciones: [
    {"clave": "anexo-d", "nombre": "Ventilación de recintos hasta 260 msnm", "url": "../AppsPlataforma/AppEvaluaAnexoDNTC3631_V1Libre.html", "imagen": "../ImagenesPlataformas/web/ImgAnexoD_ntc3631.webp", "resumen": "NTC 3631, Anexo D: método alternativo para ventilar recintos ubicados hasta 260 metros sobre el nivel del mar.", "descripcion": "Verifica el suministro de aire para artefactos a gas en recintos ubicados a menos de 260 metros sobre el nivel del mar, por los métodos alternativos del Anexo D de la NTC 3631.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3631 y las condiciones reales del sitio."},
    {"clave": "evacuacion", "nombre": "Dimensionamiento y construcción de sistemas de evacuación", "url": "../AppsPlataforma/AppEvaluaNral4_NTC3833_V1Libre.html", "imagen": "../ImagenesPlataformas/web/ImgEvaluaNral4_NTC3833_V1Libre.webp", "resumen": "NTC 3833, numeral 4: evalúa las condiciones de un sistema de evacuación de productos de la combustión.", "descripcion": "Verifica los requisitos de dimensionamiento y construcción del sistema de evacuación de los productos de la combustión: ventilación, materiales, independencia y geometría del ducto.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3833 y las condiciones reales del sitio."},
    {"clave": "artefacto-instalado", "nombre": "Verificaciones del artefacto instalado", "url": "../AppsPlataforma/AppEvaluaNral5_NTC3833_V1Libre.html", "imagen": "../ImagenesPlataformas/web/ImgEvaluaNral5_NTC3833_V1Libre.webp", "resumen": "NTC 3833, numeral 5: guía la prueba de revoco y hermeticidad con el artefacto instalado.", "descripcion": "Guía paso a paso la verificación de revoco y hermeticidad del sistema de evacuación con el artefacto instalado y funcionando.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3833 y las condiciones reales del sitio."},
    {"clave": "terminales", "nombre": "Localización de extremos terminales", "url": "../AppsPlataforma/AppEvaluaNral6_NTC3833_V1Libre.html", "imagen": "../ImagenesPlataformas/web/ImgAppEvaluaNral6_NTC3833_V1Libre.webp", "resumen": "NTC 3833, numeral 6: determina si el punto de descarga del ducto cumple las distancias mínimas.", "descripcion": "Evalúa en tiempo real la localización del extremo terminal del ducto de evacuación según el tipo de artefacto.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3833 y las condiciones reales del sitio."},
    {"clave": "vacios", "nombre": "Inspector de vacíos internos", "url": "../AppsPlataforma/AppInspectorVaciosInternos_V1libre.html", "imagen": "../ImagenesPlataformas/web/ImgAppInspVaciosInternos_V1Libre.webp", "resumen": "Evalúa un vacío interno según su uso: evacuación, ventilación o ambas.", "descripcion": "Verifica las dimensiones mínimas de los vacíos internos, o patios de ventilación, usados para ventilar o para evacuar productos de la combustión, según el Anexo C de la NTC 3631.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3631 y las condiciones reales del sitio."},
    {"clave": "tipo-a", "nombre": "Ubicación de artefactos tipo A", "url": "../AppsPlataforma/AppNral3_NTC3833_ReqUbicaArtefTipoA.html", "imagen": "../ImagenesPlataformas/web/ImgNTC3833_ReqUbicaArtefTipoA.webp", "resumen": "Evalúa si un recinto admite artefactos a gas tipo A, sin conexión a ducto, según la NTC 3833.", "descripcion": "Compara la potencia conjunta de los artefactos tipo A con el volumen disponible y verifica el monóxido de carbono en el ambiente.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3833 y las condiciones reales del sitio."},
    {"clave": "inspector-ventilacion", "nombre": "Inspector de ventilación", "url": "../AppsPlataforma/Calculadora de ventilacion 3631 V_Pro.html", "imagen": "../ImagenesPlataformas/web/ImgCalculadoras.webp", "resumen": "Inspección completa de la ventilación de un recinto: volumen, rejillas, lista de verificación e informe firmado.", "descripcion": "Hace la inspección completa de ventilación de recintos con artefactos a gas según la NTC 3631: análisis de volumen, dimensionamiento de aberturas y lista de verificación, con informe firmado.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3631 y las condiciones reales del sitio."},
    {"clave": "monoespacio", "nombre": "Evalúa monoespacio", "url": "../AppsPlataforma/app_anexo_b_ntc_3631.html", "imagen": "../ImagenesPlataformas/web/ImgMonoespacioV1_Libre.webp", "resumen": "Evalúa artefactos a gas en apartaestudios y lofts según el Anexo B de la NTC 3631.", "descripcion": "Evalúa la instalación de artefactos a gas en monoespacios, como apartaestudios y lofts: potencia máxima por volumen, ubicación respecto al dormitorio y ventilación.", "alcance": "Resultado de apoyo técnico. Verifica siempre contra la versión vigente de la NTC 3631 y las condiciones reales del sitio."}
  ]
};

Object.assign(window.FICHAS, {
  "ventilacion": {
    clip: "ventilacion",
    pasos: [[0, "Escribe las medidas del recinto"], [2.7, "Escribe la potencia instalada"], [4.9, "Evalúa y lee el resultado"], [10.5, "Prueba con más potencia"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}, {"programa": 105, "nombre": "Métodos de ventilación NTC 3631", "practica": "Cálculo de aberturas, rejillas y volúmenes de aire para la combustión segura."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe la altura, la profundidad y la anchura del recinto, en metros.", "Escribe la potencia de los artefactos instalados, en kW. Tómala de la placa del fabricante.", "Pulsa Evaluar idoneidad de la potencia y lee el resultado.", "Descarga el informe con Informe PDF."]}, {"t": "Criterio", "p": ["Con 3,4 m³ o más por cada kW, el espacio es no confinado y el resultado es apto. Con menos, es confinado y requiere aire adicional por aberturas permanentes.", "Los artefactos de cámara estanca no se suman. Sí puedes sumar el volumen de recintos vecinos que se comuniquen por aberturas permanentes sin puertas."]}]
  },

  "unidades": {
    clip: "unidades",
    pasos: [[0, "Elige la magnitud"], [1.4, "Elige las unidades y escribe el valor"], [6.6, "Invierte la conversión con un clic"], [9.3, "Cambia de magnitud cuando quieras"]],
    cursos: [{"programa": 202, "codigo": "RDP-002", "nombre": "Nivelación: unidades, presiones y matemática aplicada", "practica": "Resuelve una hoja de 20 conversiones y comprueba cada una con el convertidor."}, {"programa": 202, "codigo": "RDP-111", "nombre": "Ecuación de estado y gas real", "practica": "Calcula densidad y caudal real de un tramo, y verifica con el convertidor."}, {"programa": 201, "codigo": "ENT-121", "nombre": "Fundamentos: fluidos, rangos de presión y ecuaciones", "practica": "El convertidor hace parte de las herramientas de esta clase."}],
    guia: [{"t": "Cómo usarlo", "n": ["Elige la magnitud.", "Escribe el valor y elige la unidad de origen y la de destino.", "Lee el resultado, que cambia mientras escribes.", "Usa el botón ⇄ para invertir la conversión."]}, {"t": "Factores de referencia", "p": ["1 psi = 6 894,757 Pa. 1 mmca = 9,80665 Pa. 1 ft³/h = 0,0283168 m³/h. 1 BTU = 1 055,056 J. Son factores del SI y de la guía NIST SP 811."]}]
  },

  "convertidor-glp": {
    clip: "convertidor-glp",
    pasos: [[0.5, "Escribe la cantidad y su unidad"], [3.8, "Realiza la conversión"], [10.8, "Compara con el gas natural"], [14.4, "Revisa el desarrollo paso a paso"]],
    cursos: [{"programa": 203, "codigo": "VAP-111", "nombre": "Propiedades del propano, el butano y sus mezclas", "practica": "El convertidor acompaña los cálculos de mezclas de esta clase."}, {"programa": 202, "codigo": "RDP-161", "nombre": "GLP: equilibrio líquido–vapor y vaporización", "practica": "Decide si la demanda de tu red exige vaporizador."}, {"programa": 201, "codigo": "ENT-133", "nombre": "GLP: almacenamiento, vaporización y fase líquida", "practica": "Dimensiona el almacenamiento de GLP de un conjunto residencial."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe la cantidad y elige su unidad.", "Pulsa Realizar conversiones para ver la tabla de equivalencias.", "Abre Método matemático si quieres ver el desarrollo.", "Descarga el informe con Informe PDF."]}, {"t": "Valores de referencia", "p": ["1 kg de GLP equivale a 13,385 kWh. 1 galón líquido, a 26,01 kWh. 1 m³ de vapor, a 27,84 kWh. Para gas natural se usan 11,70 kWh por m³."]}]
  },

  "enginneria": {
    clip: "enginneria",
    pasos: [[0, "Lee en qué te puede ayudar"], [2.4, "Consulta la guía si la necesitas"], [7.1, "Entra al chat: se abre en otra pestaña"]],
    sinCurso: "Esta herramienta todavía no tiene una clase en Google Classroom. Se usa conversando: la pestaña Saber más explica cómo entrar.",
    guia: [{"t": "Cómo usarlo", "n": ["Pulsa Acceder al Ingeniero: el asistente se abre en una pestaña nueva.", "Si no se abre, permite las ventanas emergentes para este sitio y vuelve a intentarlo.", "Escribe tu pregunta con los datos del caso: gas, presión, potencia y medidas."]}]
  },

  "flowspec": {
    clip: "flowspec",
    pasos: [[0.5, "Escribe la presión de entrada"], [1.9, "Escribe la presión de salida y el caudal"], [5.5, "Filtra el catálogo"], [8.2, "Compara los equipos que sirven"]],
    cursos: [{"programa": 201, "codigo": "ENT-132", "nombre": "Selección de reguladores GN / GLP", "practica": "Selecciona la regulación de un edificio y de un comercio, y justifica marca, modelo y presiones."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe la presión de entrada, la de salida y el caudal, cada uno con su unidad.", "Pulsa Filtrar. La bitácora muestra la conversión de unidades.", "Compara los equipos y genera el informe PDF."]}, {"t": "Criterios del filtro", "p": ["La presión de entrada debe estar en el rango del equipo, con 10 % de tolerancia. La de salida, entre 0,5 y 2 veces la nominal. La capacidad debe ser mayor o igual al caudal requerido."]}]
  },

  "centraldocs": {
    clip: "centraldocs",
    pasos: [[0.5, "Filtra por carpeta"], [3.9, "Busca por nombre o código"], [8.2, "Abre el documento que necesitas"]],
    cursos: [{"programa": 201, "codigo": "ENT-141", "nombre": "Auditor normativo y librería de normas", "practica": "Audita un proyecto y documenta las correcciones que aplicas y las que rechazas."}, {"programa": 203, "codigo": "VAP-151", "nombre": "Marco normativo", "practica": "Construye la matriz de requisitos de una estación con vaporizador."}],
    guia: [{"t": "Cómo usarlo", "n": ["Filtra por carpeta en el panel lateral.", "Busca por nombre o código. No importan las mayúsculas ni las tildes.", "Cambia entre cuadrícula y lista.", "Pulsa Abrir para ver el documento en una pestaña nueva."]}]
  },

  "codigos-error": {
    clip: "codigos-error",
    pasos: [[0.5, "Escribe los datos y empieza"], [5.1, "Elige la marca del equipo"], [7.7, "Escribe el código que muestra la pantalla"], [12.3, "Lee la causa y la solución"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Los códigos de error de calentadores son uno de los temas de esta clase."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos del proyecto y del equipo, y pulsa Iniciar diagnóstico.", "Elige la marca y escribe el código tal como aparece en la pantalla.", "Marca las condiciones que ya verificaste: presión dinámica, ventilación y puesta a tierra.", "Pulsa Diagnosticar, adjunta una foto si la tienes y genera el informe PDF."]}, {"t": "Presiones de referencia", "p": ["Presión dinámica mayor que 5\" de columna de agua para gas natural y mayor que 10\" para GLP."]}]
  },

  "anexo-d": {
    clip: "anexo-d",
    pasos: [[0, "Escribe las medidas del recinto"], [3.4, "Escribe la potencia agregada"], [7.1, "Elige el método de ventilación"], [9.2, "Marca lo que verificaste en sitio"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}, {"programa": 105, "nombre": "Métodos de ventilación NTC 3631", "practica": "Cálculo de aberturas, rejillas y volúmenes de aire para la combustión segura."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos del proyecto.", "Escribe las medidas de los recintos comunicados y la potencia agregada.", "Elige el método y marca cada condición que verificaste en sitio.", "El resultado pasa a Cumple solo cuando todas las condiciones están marcadas."]}, {"t": "Métodos", "p": ["D.1.1: una abertura permanente a más de 1 metro del piso, con 150 cm² por kW y comunicación con el exterior.", "D.1.2: espacio libre de puertas y ventanas que abren directamente al exterior.", "D.2: espacio libre de puertas comunicadas con recintos interiores de circulación."]}]
  },

  "evacuacion": {
    clip: "evacuacion",
    pasos: [[0, "Escribe los datos del proyecto"], [1.8, "Marca los requisitos verificados"], [6.1, "Elige la geometría del ducto"], [11.6, "Evalúa el cumplimiento"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}, {"programa": 106, "nombre": "Reentrenamiento en el Anexo C de la NTC 3833", "practica": "Cálculo de tiro: puntos por ganancia de cota y pérdidas del sistema de evacuación."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos del proyecto.", "Marca los requisitos generales que verificaste.", "Elige la geometría del ducto. Si es rectangular, escribe los lados y el diámetro circular requerido.", "Pulsa Evaluar cumplimiento y genera el informe PDF."]}, {"t": "Ducto rectangular", "p": ["La relación entre el lado mayor y el menor no debe pasar de 1,5, y el área debe ser al menos 10 % mayor que la del ducto circular equivalente.", "El diámetro circular se toma de las tablas de la norma; la herramienta no lo calcula."]}]
  },

  "artefacto-instalado": {
    clip: "artefacto-instalado",
    pasos: [[0.5, "Escribe los datos de la inspección"], [2.8, "Confirma la puesta en marcha"], [10.4, "Elige el método de prueba"], [15, "Registra la lectura y mira el dictamen"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos de la inspección.", "Confirma cada condición de puesta en marcha, con los artefactos a máxima potencia durante más de 5 minutos.", "Elige el método: espejo o tubo de humo, o analizador de gases.", "Registra el resultado y genera el informe PDF."]}, {"t": "Cuándo no cumple", "p": ["Con espejo o humo, si el espejo se empaña o el humo se desvía hacia el recinto. Con analizador, si el CO corregido en el ambiente es mayor que 0 ppm.", "Si detectas revoco, suspende el uso del artefacto y revisa la ductería."]}]
  },

  "terminales": {
    clip: "terminales",
    pasos: [[0, "Elige el tipo de artefacto"], [1.4, "Escribe las distancias medidas"], [7.6, "Lee el resultado al instante"], [11.8, "Si una distancia no alcanza, te lo dice"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}],
    guia: [{"t": "Cómo usarlo", "n": ["Elige el tipo de artefacto. Si es tipo C, escribe la potencia.", "Indica si el ducto se comparte con combustibles sólidos o líquidos.", "Escribe las distancias medidas, en metros. El resultado cambia mientras escribes.", "Escribe proyecto e inspector, y genera el informe PDF."]}, {"t": "Distancias mínimas, tipo B.1 y B.2 inducido", "p": ["Ventana superior: 1,20 m. Ventana inferior: 0,30 m. Puerta lateral: 1,20 m. Piso del recinto: 0,30 m."]}, {"t": "Distancias mínimas, tipo C", "p": ["Abertura de entrada de aire: 0,15 m con menos de 3 kW, 0,23 m entre 3 y 14,7 kW, y 0,30 m por encima. Altura sobre el suelo: 0,30 m, o 2,10 m si descarga sobre vía peatonal."]}]
  },

  "vacios": {
    clip: "vacios",
    pasos: [[0, "Escribe los pisos y el uso del vacío"], [2, "Escribe el área y el lado menor"], [4.8, "Marca la inspección visual"], [10.4, "Evalúa y revisa el reporte"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos del proyecto, el número de pisos y el uso del vacío.", "Para evacuación o uso mixto, escribe el número de artefactos.", "Escribe el área y el lado menor medidos.", "Marca la inspección visual y pulsa Evaluar para ver el reporte."]}, {"t": "Mínimos para ventilación", "p": ["De 1 a 6 pisos: área de 2,0 m² y lado menor de 1,0 m. De 7 pisos en adelante: área de 3,0 m² y lado menor de 1,0 m.", "Con evacuación, el área mínima depende del número de artefactos y la herramienta la calcula."]}]
  },

  "tipo-a": {
    clip: "tipo-a",
    pasos: [[0.5, "Escribe el volumen del recinto"], [4.3, "Agrega cada artefacto con su potencia"], [7.8, "Escribe el CO medido en el ambiente"], [9.9, "Lee el dictamen"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe el volumen del recinto y el de los recintos comunicados sin puertas.", "Agrega cada artefacto con su potencia en kW.", "Escribe la concentración de CO medida en el ambiente.", "Lee el dictamen y genera el informe PDF."]}, {"t": "Criterio", "p": ["La potencia conjunta no debe pasar de 207 W por m³ y el CO ambiente no debe pasar de 50 ppm. Se aprueba solo si se cumplen los dos."]}]
  },

  "inspector-ventilacion": {
    clip: "inspector-ventilacion",
    pasos: [[0.5, "Revisa los artefactos y su potencia"], [3, "Escribe las medidas del recinto"], [7.8, "Elige cómo se va a ventilar"], [10.6, "Ajusta las rejillas y lee el resultado"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}, {"programa": 105, "nombre": "Métodos de ventilación NTC 3631", "practica": "Cálculo de aberturas, rejillas y volúmenes de aire para la combustión segura."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe los datos del sitio. Se guardan en tu navegador.", "Registra los artefactos y su potencia.", "Escribe las medidas del recinto.", "Si resulta confinado, elige el método de ventilación y las medidas de cada rejilla.", "Completa la lista de verificación y genera el informe con PDF."]}, {"t": "Área mínima de cada abertura", "p": ["Aire interior: 22 cm² por kW, y nunca menos de 645 cm². Exterior vertical o directo: 6 cm² por kW. Exterior por conductos horizontales: 11 cm² por kW."]}]
  },

  "monoespacio": {
    clip: "monoespacio",
    pasos: [[0.5, "Escribe el área y la altura"], [4.7, "Escribe la potencia que vas a instalar"], [7.9, "Marca ubicación y ventilación"], [15.3, "Lee el dictamen"]],
    cursos: [{"programa": 201, "codigo": "ENT-142", "nombre": "Validaciones técnicas especializadas", "practica": "Valida la ventilación y la ubicación de los artefactos de una vivienda y anexa los informes."}, {"programa": 105, "nombre": "Métodos de ventilación NTC 3631", "practica": "Cálculo de aberturas, rejillas y volúmenes de aire para la combustión segura."}],
    guia: [{"t": "Cómo usarlo", "n": ["Escribe el área en planta y la altura.", "Escribe la potencia total que vas a instalar.", "Marca las condiciones de ubicación y ventilación que se cumplen.", "Lee el dictamen, que cambia mientras escribes, y genera el informe PDF."]}, {"t": "Condiciones", "p": ["La potencia no debe pasar del volumen dividido entre 3,4. Los artefactos van fuera del área del dormitorio, y los tipo A a 2 metros o más.", "Se requieren dos aberturas permanentes, superior e inferior, fuera del área del dormitorio."]}]
  }
});
