# Málaga · 17 fichas para planificar una salida de ajedrez

[Plano y lista / Location plot and street list](https://poyeshsoftware.github.io/board-study-lab/tableros/) · [CSV](malaga.csv)

## Prueba sin registro

1. Busca **velazquez** sin tilde. Comprueba que la ficha 37 aparece en la avenida de Velázquez. Elige «Gigante» sin borrar el texto. El resultado vacío significa que esa ficha no es de ese tipo.
2. Restablece y consulta **#214**. El campo INFOESP no especifica equipo. Conservamos el lugar y no lo ofrecemos como alternativa con material conocido.
3. Pulsa otro ID en la última columna. Si estaba oculto, se restablece la lista. Imprime la selección que vayas a visitar. Abre las coordenadas para estudiar el entorno antes de salir.

Las fichas no garantizan la presencia actual de piezas, mesa utilizable, acceso universal, disponibilidad ni gratuidad. Solicita confirmación local si necesitas un itinerario accesible. Las cifras cuentan ubicaciones, no mesas.

## An example for a club

Search for *Orfila* to find the giant-chess entry 378. Check how far the suggested backup lies from it. Follow the number and compare types before packing equipment. A backup may have a different type. Enter *#214* for an example of missing detail. Printing keeps the current selection and omits the long municipal names to leave space for the addresses. Save the HTML for an offline copy. Opening links requires a connection. No position permission, sign-in or remote map tiles are required.

## Reproduction

[Instalaciones deportivas – Ajedrez](https://datosabiertos.malaga.eu/dataset/instalaciones-deportivas-ajedrez), Ayuntamiento de Málaga, Spain. [Municipal GeoJSON EPSG 4326](https://datosabiertos.malaga.eu/recursos/deportes/equipamientos/da_deportesAjedrez-4326.geojson), retrieved 30 December 2026. The municipal dataset displays [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [national catalog](https://datos.gob.es/es/catalogo/l01290672-instalaciones-deportivas-ajedrez) displays CC BY-SA 4.0. Our selection, labels, nearest-site calculations, plot and CSV use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Credit the city and the adaptation by Poyesh Software, retain this licence and describe further changes. Only the original program code is MIT. The city has not endorsed this project.

- For each feature retain ID, NOMBRE, DIRECCION and the first two Point coordinates (longitude, latitude). Trim spaces around names and street addresses. Do not reverse the axis order until writing the labelled CSV columns. Discard the height.
- Group the distinct Espacio_deportivo values inside INFOESP. Repeated equipment descriptions at one location do not increase its weight. Count 11 table sites, 5 giant and 1 without a breakdown. If a future feature has multiple types or a new type, review before refreshing.
- Use mean Earth radius 6,371 km and the haversine formula between each pair. Discard the origin and destinations with unknown equipment. Sort by unrounded distance then by municipal ID. Round to the nearest 10 metres for display. This is proximity only. It cannot represent walking routes, crossings or travel time.
- The north-up plot uses a local equirectangular approximation at 36.71° N. Dots use coordinates, number tags are offset. Grid spacing is about 1 km. Neither this plot nor the table infers access from the municipal mobility field.
- To import the CSV into MapHub, choose the latitude and longitude columns. Check 17 located items and the three groups. The URL points to the city's dataset. Each description retains attribution, a link to the matching row and the nearest alternative. Test the fallback for #214 even if filters are active.

[Correcciones / Corrections](https://github.com/poyeshsoftware/board-study-lab/issues) — Indica el ID municipal, la fecha y una fuente pública. Include the municipal ID, date and a public source. Omit personal details and photos of people.
