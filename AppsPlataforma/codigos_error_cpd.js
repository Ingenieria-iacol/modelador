/* Base de códigos de error de calentadores a gas.
   La usan ThermoDiag (appcodigoserrorcalentadores.html) y el simulador CPD (appcalibradorcombustion.html):
   un código nuevo se agrega solo aquí. */
window.CODIGOS_CPD = [
    {
        id: 'asian_11',
        platforms: ['Rinnai', 'Navien', 'Rheem', 'Noritz'],
        codes: ['11', 'E003'],
        symptom: 'Falla de Ignición (El equipo intenta encender pero no detecta llama)',
        rootCause: 'Insuficiencia de gas, aire en tubería, presión dinámica baja al abrir válvula.',
        solution: [
            'Purgar la línea de gas completamente.',
            'Medir presión dinámica: Gas Natural > 5" W.C., GLP > 10" W.C.',
            'Verificar resistencia de bobina de válvula de gas.',
            'Limpiar electrodos de ignición.'
        ],
        reference: 'Sección 2.1 - Patologías de Ignición'
    },
    {
        id: 'asian_12',
        platforms: ['Rinnai', 'Navien', 'Rheem'],
        codes: ['12', 'E012'],
        symptom: 'Pérdida de Llama (Enciende y se apaga durante operación)',
        rootCause: 'Recirculación de gases (mala ventilación), varilla de ionización sucia (sílice/carbón), mala tierra.',
        solution: [
            'Inspeccionar integridad del sistema de ventilación (fugas).',
            'Limpiar varilla de flama con lija fina o billete (no dañar recubrimiento).',
            'Verificar conexión a tierra física (< 1 ohm idealmente).'
        ],
        reference: 'Sección 2.1 - Patologías de Ignición'
    },
    {
        id: 'asian_14',
        platforms: ['Rinnai', 'Rheem'],
        codes: ['14'],
        symptom: 'Fusible Térmico / Bloqueo Duro (Riesgo incendio)',
        rootCause: 'Incrustación calcárea (sarro) severa en el intercambiador. El calor no se transfiere al agua.',
        solution: [
            'Reemplazar fusible térmico (obligatorio).',
            'Realizar lavado químico (Flushing) con vinagre o desincrustante inmediatamente.'
        ],
        reference: 'Sección 2.2 - Patologías de Temperatura'
    },
    {
        id: 'asian_90',
        platforms: ['Rinnai', 'Noritz', 'Navien'],
        codes: ['90', '99', '10', 'E110'],
        symptom: 'Bloqueo de Flujo de Aire / Escape',
        rootCause: 'Mallas anti-pájaros sucias, ducto muy largo, condensado acumulado en trampa.',
        solution: [
            'Verificar obstrucciones físicas en terminales.',
            'Revisar trampa de condensados (si el agua sube, bloquea humos).',
            'Validar longitud máxima de tubería según manual.'
        ],
        reference: 'Sección 2.2 - Patologías de Sensores'
    },
    {
        id: 'euro_ea',
        platforms: ['Bosch', 'Junkers'],
        codes: ['EA'],
        symptom: 'No hay llama / Falla de Ionización',
        rootCause: 'Humedad en electrodos, grietas en cerámica, presión de CO2 incorrecta.',
        solution: [
            'Reemplazar set de electrodos (suelen derivar chispa a tierra).',
            'Verificar presión de CO2 en modelos de condensación.',
            'Asegurar fase y neutro correctos (polaridad).'
        ],
        reference: 'Sección 3.1 - La Pesadilla de la Ionización'
    },
    {
        id: 'euro_e9',
        platforms: ['Bosch', 'Junkers'],
        codes: ['E9'],
        symptom: 'Limitador de seguridad disparado (>105°C)',
        rootCause: 'Bomba de circulación trabada, aire en el sistema.',
        solution: [
            'Desbloquear la bomba (girar eje manualmente).',
            'Purgar aire del sistema.',
            'Verificar resistencia del limitador (debe ser casi 0 ohms).'
        ],
        reference: 'Sección 3.2 - Protección Térmica'
    },
    {
        id: 'latam_e1',
        platforms: ['Haceb', 'Challenger', 'Calorex', 'Midea', 'OEM Chino'],
        codes: ['E1'],
        symptom: 'Falla de Encendido (Ignition Failure)',
        rootCause: 'Válvula solenoide defectuosa (bobina abierta), falta de gas.',
        solution: [
            'Verificar suministro de gas.',
            'Revisar continuidad en bobinas de solenoides.',
            'Verificar estado de pilas (si es tiro natural).'
        ],
        reference: 'Sección 4.1 - Desambiguación Códigos'
    },
    {
        id: 'latam_e4_challenger',
        platforms: ['Challenger', 'Calorex'],
        codes: ['E4'],
        symptom: 'Sobrecalentamiento (>80°C)',
        rootCause: 'Caudal de agua bajo o sensor NTC detecta exceso.',
        solution: [
            'Aumentar caudal de agua.',
            'Bajar potencia de gas.',
            'Revisar sensor NTC de salida.'
        ],
        reference: 'Sección 4.2 - El Confuso Caso del Error E4'
    },
    {
        id: 'latam_e4_haceb',
        platforms: ['Haceb', 'Midea (Tiro Forzado)'],
        codes: ['E4'],
        symptom: 'Falla Sensor Hall del Ventilador',
        rootCause: 'El ventilador gira pero la tarjeta no recibe señal de RPM.',
        solution: [
            'Medir voltaje en cable de señal (blanco/amarillo). Debe ser pulsante (aprox 2.5V DC).',
            'Si hay 0V o 5V fijos girando, cambiar sensor Hall o ventilador.'
        ],
        reference: 'Sección 4.2 - El Confuso Caso del Error E4'
    },
    {
        id: 'tank_pilot',
        platforms: ['Rheem Depósito', 'Calorex Depósito'],
        codes: ['Piloto se apaga', 'Sin Código'],
        symptom: 'El piloto enciende pero se apaga al soltar perilla',
        rootCause: 'Termocupla genera <10mV, o Interruptor Térmico (ECO) abierto por retorno de llama.',
        solution: [
            'CRÍTICO: Verificar interruptor térmico en cámara antes de cambiar termocupla.',
            'Medir voltaje termocupla (min 12mV bajo carga).',
            'Si >20mV y switch cerrado, cambiar válvula de gas.'
        ],
        reference: 'Sección 5.1 - La Termocupla'
    },
     {
        id: 'industrial_blink',
        platforms: ['Honeywell S8610U', 'Industrial'],
        codes: ['2 Flashes', '2 Parpadeos'],
        symptom: 'Piloto no encendió (Retry)',
        rootCause: 'Inyector piloto sucio, cable alta tensión aterrizado.',
        solution: [
            'Limpiar inyector del piloto.',
            'Revisar aislamiento del cable de bujía.',
            'Verificar tierra del módulo.'
        ],
        reference: 'Sección 7.1 - Módulo Honeywell'
    }
];
