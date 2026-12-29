# Mapa de Isoflux

- `leaflet-1.9.4/`: copia sin cambios de Leaflet (licencia BSD-2, solo se quitó la línea que apunta al `.map`). Se carga únicamente al abrir la ventana del mapa.
- `mapa.json`: interruptores. Isoflux lo lee cada vez que se abre la ventana, así que cambiarlo surte efecto sin publicar otra versión.
  - `"mapa": false` apaga las imágenes del mapa; quedan las coordenadas escritas a mano.
  - `"direcciones": false` apaga la búsqueda y la dirección aproximada.
  - `teselas` y `geocodificador` permiten cambiar de proveedor.

Reglas que hay que respetar: https://operations.osmfoundation.org/policies/tiles/ y https://operations.osmfoundation.org/policies/nominatim/
(crédito visible, sin descargas masivas ni uso sin conexión, máximo 1 consulta por segundo entre todos los usuarios, sin autocompletar).
