import type { CategoryCopyOverrides, ToolCopyOverrides } from './types';

export const categoriesEs: CategoryCopyOverrides = {
  json: {
    blurb: 'Lee, comprueba, repara, compara y transforma JSON sin salir de la página.',
  },
  jwt: {
    blurb: 'Lee lo que declara un token y comprueba que de verdad está firmado.',
  },
  text: {
    name: 'Texto',
    blurb: 'Mide un escrito y déjalo ordenado.',
  },
  encode: {
    name: 'Codificación',
    blurb: 'Convierte textos, archivos y URL a una forma segura para enviarlos, y vuelve a leerlos.',
  },
};

/**
 * Spanish names put the format after the noun — "Formateador JSON", not "JSON
 * Formateador" — which is also the word order people type into a search box.
 * `splitName` finds no category prefix in these and renders the name whole,
 * which is the correct outcome rather than a fallback.
 */
export const toolsEs: ToolCopyOverrides = {
  'json-formatter': {
    name: 'Formateador JSON',
    tagline: 'Formatea una respuesta ilegible, o minifícala',
    does: ['Formatear', 'Minificar a una línea', 'Ordenar claves', 'Sangría 2 / 4 / tab'],
    title: 'Formateador JSON — formatear y minificar',
    description:
      'Formateador y minificador JSON gratuito. Formatea con cualquier sangría, compacta a una línea u ordena las claves. Se ejecuta en tu navegador.',
    overview:
      'Un formateador y minificador JSON en uno. Formatea con dos, tres o cuatro espacios o con tabuladores, compacta el documento de vuelta a una sola línea, u ordena alfabéticamente las claves de cada objeto para que dos archivos se comparen limpiamente en el control de versiones. El resultado se actualiza mientras escribes, y el documento nunca se sube.',
    faqs: [
      {
        q: '¿Cuál es la diferencia entre formatear y minificar JSON?',
        a: 'Formatear añade sangría y saltos de línea para que la estructura sea legible. Minificar elimina hasta el último byte de espacio en blanco opcional, que es lo que quieres antes de poner JSON en una variable de entorno, en una URL o de enviarlo por la red. Ambos producen los mismos datos.',
      },
      {
        q: '¿Para qué querría ordenar las claves?',
        a: 'Dos documentos que describen lo mismo pero listan sus claves en distinto orden producen una comparación de texto ruidosa. Ordenar las claves alfabéticamente los deja idénticos byte a byte allí donde coinciden, así que en el control de versiones solo aparecen los cambios reales.',
      },
      {
        q: '¿Puede con archivos muy grandes?',
        a: 'Sí. El análisis y el formateo se ejecutan en un Web Worker, así que documentos de varios megabytes se reformatean sin que la página deje de responder mientras escribes.',
      },
      {
        q: '¿Se sube mi JSON a un servidor?',
        a: 'Nunca. El formateador es JavaScript ejecutándose en tu propia pestaña y no hay ningún backend al que enviar nada. Sigue funcionando con la red desconectada.',
      },
    ],
    keywords: [
      'formateador json',
      'formatear json online',
      'json formatter español',
      'minificar json',
      'embellecer json',
      'formateador json gratis',
      'formatear json sin subir archivos',
    ],
  },

  'json-viewer': {
    name: 'Visor JSON',
    tagline: 'Explora una carga útil demasiado grande para recorrerla a mano',
    does: [
      'Árbol plegable',
      'Buscar claves y valores',
      'Copiar cualquier ruta',
      'Aguanta 100 000+ nodos',
    ],
    title: 'Visor JSON — árbol plegable con búsqueda',
    description:
      'Visor JSON gratuito. Explora cualquier documento como un árbol plegable, busca claves y valores y copia rutas. Se ejecuta en tu navegador.',
    overview:
      'Un visor JSON que convierte un muro de texto en una estructura que puedes leer. Pega una respuesta de API, un archivo de configuración o una línea de log y explóralo como un árbol plegable: coloreado por tipo, con búsqueda por clave o valor, y con cada ruta a un clic de tu portapapeles. No se sube nada: el documento se analiza en esta pestaña.',
    faqs: [
      {
        q: '¿Es seguro pegar datos de producción en este visor JSON?',
        a: 'Sí. El documento nunca sale de tu navegador. No hay subida, ni análisis en el servidor, ni ninguna solicitud que lleve tus datos: puedes desconectarte de la red y el visor sigue funcionando. Abre el panel de Red de tu navegador mientras lo usas y no verás que se envíe nada desde el editor.',
      },
      {
        q: '¿Qué tamaño de archivo JSON puede abrir?',
        a: 'Los documentos de varios megabytes no son problema. El análisis se ejecuta en un Web Worker, así que la página nunca se congela, y solo se renderizan las filas del árbol que están en pantalla, de modo que documentos con cientos de miles de nodos se desplazan con fluidez.',
      },
      {
        q: '¿Cómo copio la ruta hasta un valor?',
        a: 'Pasa el cursor por cualquier fila y haz clic en el botón de ruta. Obtienes la ruta completa hasta ese valor, lista para pegar en tu código o en una expresión jq.',
      },
      {
        q: '¿Cuesta algo o hace falta una cuenta?',
        a: 'No. Todas las herramientas de UtilDock son gratuitas, sin anuncios, sin registro y sin límite de uso.',
      },
    ],
    keywords: [
      'visor json',
      'ver json online',
      'json viewer español',
      'explorador json',
      'visor json online gratis',
      'ver json grande online',
    ],
  },

  'json-validator': {
    name: 'Validador JSON',
    tagline: 'Encuentra la línea exacta que algo está rechazando',
    does: ['Línea y columna exactas', 'JSON Schema 2020-12 / 2019-09 / 07', 'Saltar a cada error'],
    title: 'Validador JSON — errores de sintaxis y esquema',
    description:
      'Validador JSON gratuito. Línea y columna exactas de cualquier error de sintaxis, más validación con JSON Schema. Se ejecuta en tu navegador.',
    overview:
      'Un validador JSON que te dice dónde está el problema, no solo que lo hay. Cada error de sintaxis se informa con su línea y columna exactas y se subraya en el editor. Activa la comprobación de esquema y también se valida la forma de tus datos, contra JSON Schema draft 2020-12, 2019-09 o 07. Tanto el documento como el esquema se quedan en esta pestaña.',
    faqs: [
      {
        q: '¿Por qué mi JSON no es válido si parece correcto?',
        a: 'Las causas habituales son claves o cadenas entre comillas simples en lugar de dobles, una clave sin comillas, una coma que falta o un salto de línea o una barra invertida sin escapar dentro de una cadena. El validador señala la línea y la columna exactas para que veas cuál es.',
      },
      {
        q: '¿Qué drafts de JSON Schema se admiten?',
        a: 'Los drafts 2020-12, 2019-09 y 07, incluidas las palabras clave de formato estándar como date-time, email y uri. Cada infracción se lista con su ruta, y al hacer clic en una se salta hasta ella en el documento.',
      },
      {
        q: '¿Se envían mis datos o mi esquema a alguna parte?',
        a: 'No. La validación se ejecuta como JavaScript en tu propia pestaña, así que una carga útil de producción o un esquema interno nunca salen de tu máquina. No hay ningún servidor que pudiera recibirlos.',
      },
      {
        q: '¿Puede validar JSON Lines o JSON con comentarios?',
        a: 'Comentarios y comas finales: sí. El documento se comprueba, se te avisa de que no es JSON estricto y un botón los elimina. JSON Lines todavía no se admite.',
      },
    ],
    keywords: [
      'validador json',
      'validar json online',
      'json schema validator',
      'comprobar sintaxis json',
      'validador json online gratis',
      'validador de json schema online',
    ],
  },

  'json-fix': {
    name: 'Reparador JSON',
    tagline: 'Repara JSON con errores y ve cada cambio',
    does: ['Comillas y comas', 'Claves sin comillas', 'Literales de Python', 'Lista de cada cambio'],
    title: 'Reparar JSON — corrige JSON no válido online',
    description:
      'Repara JSON gratis online: comillas, comas, claves sin comillas y corchetes sin cerrar, con una lista de cada cambio. Funciona en tu navegador.',
    overview:
      'Un reparador de JSON que enseña lo que hace. Pega un documento que no se puede analizar y la versión corregida aparece al lado, con una lista de cada cambio, la línea en que se hizo y una marca en todo lo que hubo que suponer. Si no se puede seguir el documento, no se cambia nada y se te indica dónde falla. La reparación se ejecuta en esta pestaña, así que el documento nunca se sube.',
    faqs: [
      {
        q: '¿Qué errores de JSON puede corregir?',
        a: 'Comillas simples o tipográficas, claves y texto sin comillas, comas y dos puntos que faltan, comas dobles, y True, False y None de Python. También escapa los saltos de línea, las tabulaciones y las barras invertidas sueltas dentro de las cadenas, reescribe números como .5 o +1, convierte NaN, Infinity y undefined en null y cierra los corchetes y llaves que quedaron abiertos al final del documento.',
      },
      {
        q: '¿Qué no puede corregir?',
        a: 'Normalmente, una comilla que falta, una clave sin valor, corchetes que no casan o cualquier cosa ajena al documento, como un bloque de código Markdown, una llamada a función que lo envuelve o un segundo valor JSON detrás. En esos casos no cambia nada e indica la línea y la columna donde se detuvo.',
      },
      {
        q: '¿Puedo fiarme del JSON reparado?',
        a: 'El resultado siempre se puede analizar, pero eso no demuestra que diga lo que el autor quería. Los cambios que parten de una suposición van marcados: revísalos primero. Hay dos errores fáciles de pasar por alto: unas comillas sin escapar dentro de una cadena pueden leerse como el inicio de una clave nueva, y una ruta de Windows como C:\\temp ya contiene un escape legal, \\t, así que se queda como tabulación.',
      },
      {
        q: '¿Qué pasa con los comentarios y las comas finales?',
        a: 'Se quitan del resultado y se cuentan, porque el JSON estricto no admite ninguno de los dos. Desactiva «Hacer estricto» para conservarlos, por ejemplo en un tsconfig.json.',
      },
      {
        q: '¿Se sube mi JSON para repararlo?',
        a: 'No. La reparación es un conjunto de reglas fijas en JavaScript que se ejecuta en tu propia pestaña. No interviene ningún servidor ni ningún modelo de IA, y funciona con la red desconectada.',
      },
    ],
    keywords: [
      'reparar json',
      'corregir json',
      'reparar json online',
      'arreglar json',
      'json repair',
      'corregir json no válido',
      'fix json',
    ],
  },

  'json-diff': {
    name: 'Comparador JSON',
    tagline: 'Ve qué cambió de verdad entre dos documentos',
    does: [
      'Comparación estructural',
      'Ignora el orden de claves',
      'Empareja elementos por id',
      'Lado a lado',
    ],
    title: 'Comparar JSON — diferencias entre dos documentos',
    description:
      'Comparador JSON gratuito. Compara dos documentos lado a lado con adiciones, eliminaciones y cambios en color. Se ejecuta en tu navegador.',
    overview:
      'Un comparador JSON en el que puedes editar. Los dos documentos se colocan uno al lado del otro como editores vivos con la diferencia dibujada entre ellos: el rojo marca lo que solo tiene JSON 1, el verde lo que solo tiene JSON 2, y las flechas del centro copian un bloque en cualquier dirección, así que puedes reconciliar el par mientras lo lees. Ningún lado es la referencia. Y como el veredicto es estructural y no textual, las claves reordenadas y la sangría distinta nunca cuentan como cambios.',
    faqs: [
      {
        q: '¿Qué diferencia hay entre comparar JSON y comparar texto?',
        a: 'Una comparación de texto compara caracteres, así que reformatear un archivo o reordenar sus claves aparece como cientos de cambios. Esta herramienta analiza primero ambos documentos y compara valores, de modo que solo se informan las diferencias que cambian lo que el JSON significa.',
      },
      {
        q: '¿Cómo se comparan los arrays?',
        a: 'Los elementos se emparejan por identidad cuando existe alguna: un campo id, key, uuid o name. Por eso insertar un elemento al principio informa de una sola adición en lugar de reescribir todos los elementos siguientes, y los elementos que solo se han movido se informan como movimientos.',
      },
      {
        q: '¿El orden de las claves o el formato afectan al resultado?',
        a: 'No. El orden de las claves, la sangría y los espacios finales se ignoran. Dos documentos que solo difieren en el formato se comparan como idénticos.',
      },
      {
        q: '¿Se suben los dos documentos a alguna parte?',
        a: 'No. Ambos se analizan y se comparan en un Web Worker dentro de esta pestaña. No se envía nada a ningún servidor, lo que importa cuando estás comparando dos cargas útiles de producción.',
      },
    ],
    keywords: [
      'comparar json',
      'comparador json',
      'json diff online',
      'diferencias entre dos json',
      'comparar dos archivos json',
      'json diff gratis',
    ],
  },

  'json-csv': {
    name: 'Conversor JSON CSV',
    tagline: 'Convierte JSON a CSV, o CSV a JSON',
    does: ['En ambas direcciones', 'Aplana objetos anidados', 'Números exactos', 'Coma, punto y coma o tabulador'],
    title: 'Convertir JSON a CSV, y CSV a JSON, online',
    description:
      'Convierte JSON a CSV y CSV a JSON gratis online. Aplana objetos anidados y conserva números largos y ceros iniciales. Funciona en tu navegador.',
    overview:
      'Un conversor que funciona en ambas direcciones y no cambia tus datos en silencio. El JSON se convierte en una tabla con una fila por objeto, y un archivo CSV en una lista de objetos. Los identificadores largos conservan todas sus cifras, los ceros iniciales se mantienen, y lo que hubo que renombrar u omitir se indica junto al resultado. La conversión se ejecuta en esta pestaña, así que el documento nunca se sube.',
    faqs: [
      {
        q: '¿Cómo se convierte un JSON anidado en CSV?',
        a: 'Los objetos anidados se aplanan en columnas con punto: {"customer": {"city": "Paris"}} se convierte en la columna customer.city. Una lista dentro de una fila se escribe como JSON en una sola celda. Cada clave presente en cualquier objeto tiene su columna, en el orden en que aparece por primera vez.',
      },
      {
        q: '¿Cambia los números largos o los ceros iniciales?',
        a: 'No. Los números del JSON se copian cifra a cifra. Desde CSV, una columna solo pasa a ser numérica si todas sus celdas con contenido son números que pueden volver a escribirse exactamente igual. Una columna con 007, +91, 1.50, 1e5 o un entero demasiado grande para JavaScript sigue siendo texto. También puedes desactivar la detección de tipos.',
      },
      {
        q: '¿Qué se pierde en la conversión?',
        a: 'CSV no puede indicar el tipo de un valor. Null, una cadena vacía y una clave que falta se convierten en una celda vacía, y el texto "5" se ve igual que el número 5. Al volver a JSON, las columnas con punto quedan como claves planas del tipo customer.city, y las listas quedan como texto.',
      },
      {
        q: '¿Qué pasa con un archivo CSV desordenado?',
        a: 'A las filas demasiado cortas les faltan las claves correspondientes, y las celdas sobrantes reciben columnas propias. Los nombres de columna repetidos o vacíos se sustituyen y las líneas en blanco se omiten. Todo ello se indica encima del resultado. Una celda entre comillas que no se cierra es un error, que se muestra con su línea y columna.',
      },
      {
        q: '¿Es seguro abrir el CSV en Excel u otra hoja de cálculo?',
        a: 'Una celda que empieza por =, +, - o @ puede ejecutarse como fórmula. El conversor te avisa cuando encuentra texto así, y «Neutralizar fórmulas» le antepone un apóstrofo. Además, Excel redondea los números de más de 15 cifras y quita los ceros iniciales al abrir un CSV directamente. Para evitarlo, importa el archivo, elige UTF-8 y marca esas columnas como texto.',
      },
      {
        q: '¿Se suben mis datos?',
        a: 'No. La conversión es JavaScript que se ejecuta en un Web Worker en tu propia pestaña. No interviene ningún servidor, y funciona con la red desconectada.',
      },
    ],
    keywords: [
      'json a csv',
      'csv a json',
      'convertir json a csv',
      'convertir csv a json',
      'conversor json a csv',
      'json a csv online',
    ],
  },

  'json-typescript': {
    name: 'Conversor JSON TypeScript',
    tagline: 'Convierte un documento JSON en tipos de TypeScript',
    does: ['Interfaces o tipos', 'Claves opcionales', 'Uniones y null', 'Formas repetidas, un solo tipo'],
    title: 'Convertir JSON a TypeScript — interfaces',
    description:
      'Convierte JSON a TypeScript gratis online. Genera interfaces o tipos con claves opcionales, uniones y nombres legibles. Funciona en tu navegador.',
    overview:
      'Pega un documento JSON, como la respuesta de una API, y obtén sus declaraciones de TypeScript mientras escribes. Cada objeto anidado recibe un tipo con nombre, los objetos de una lista se combinan en uno solo, y una clave que solo tienen algunos se marca como opcional. Los tipos dicen lo que el documento muestra y nada más. Se generan en esta pestaña, así que el documento nunca se sube.',
    faqs: [
      {
        q: '¿Cómo decide que una clave es opcional?',
        a: 'Comparando los objetos que están en el mismo lugar, como los elementos de una lista. Si a uno de ellos le falta una clave que otro tiene, la clave lleva un signo de interrogación. Con un solo objeto no hay nada que comparar, así que todas las claves son obligatorias. Una muestra más larga da mejores tipos.',
      },
      {
        q: '¿Qué pasa con null, las listas vacías y los objetos vacíos?',
        a: 'Un valor que a veces es null se convierte en una unión como string | null, y uno que siempre es null recibe el tipo null. Una lista vacía se convierte en unknown[] y un objeto vacío en Record<string, unknown>, porque el documento no dice qué contendrían. Complétalos a mano o pega un ejemplo que los tenga llenos.',
      },
      {
        q: '¿Cómo se nombran los tipos?',
        a: 'Según la clave bajo la que aparecen, en PascalCase, con los elementos de una lista en singular cuando las reglas del inglés permiten deducirlo: endpoints contiene un Endpoint. Dos objetos con las mismas claves y tipos comparten una declaración, así que billingAddress y shippingAddress pasan a ser Address. Un nombre ya ocupado, o que TypeScript ya usa, como Date o Record, lleva delante el nombre del padre o un número detrás.',
      },
      {
        q: '¿Qué no pueden decirme los tipos?',
        a: 'Lo que un solo documento no muestra. Las fechas son cadenas en JSON y siguen siendo string, un campo de estado pasa a ser string y no una lista de valores permitidos, y un objeto usado como tabla de consulta se escribe clave por clave en lugar de como un Record. Además, los tipos no comprueban nada mientras tu programa se ejecuta. Para comprobar documentos, usa un JSON Schema y el validador.',
      },
      {
        q: '¿Elijo interface o type?',
        a: 'Para describir JSON funcionan casi igual. Una interfaz se puede extender y da mensajes de error algo más claros. Un alias de tipo no puede ampliarse por accidente en otro lugar, y se puede pasar donde se espera un Record<string, unknown>. Si tu proyecto ya usa uno de los dos, elige ese.',
      },
      {
        q: '¿Se sube mi JSON?',
        a: 'No. Los tipos los genera JavaScript que se ejecuta en un Web Worker en tu propia pestaña. No interviene ningún servidor ni modelo de IA, y funciona con la red desconectada.',
      },
    ],
    keywords: [
      'json a typescript',
      'convertir json a typescript',
      'json to typescript',
      'generar interfaces typescript desde json',
      'json a interface typescript',
      'json to ts',
    ],
  },

  'json-share': {
    name: 'Compartir JSON',
    tagline: 'Convierte JSON en un enlace, con frase de contraseña opcional',
    does: ['No se sube nada', 'Contraseña opcional', 'Caducidad opcional', 'Funciona sin conexión'],
    title: 'Compartir JSON — envía un documento como enlace',
    description:
      'Comparte JSON con un enlace, gratis y sin subir nada. Añade una frase de contraseña y una fecha de caducidad si las necesitas. Todo en tu navegador.',
    overview:
      'Pega tu JSON, pulsa Crear enlace y envía el enlace a quien lo necesite. El documento viaja dentro del propio enlace, así que no se sube nada. Si es privado, añade una frase de contraseña y, si quieres, una fecha de caducidad.',
    faqs: [
      {
        q: '¿Se guarda mi JSON en un servidor?',
        a: 'No. El documento va empaquetado en el propio enlace, y el navegador de quien lo recibe lo desempaqueta de ahí. Nunca nos llega, así que no tenemos nada que guardar. Puedes desconectarte de internet y crear un enlace igualmente.',
      },
      {
        q: '¿Para qué sirve la frase de contraseña?',
        a: 'Cierra el documento antes de que entre en el enlace, y quien lo reciba tiene que escribir la misma frase para verlo. Sin ella, cualquiera que consiga el enlace puede leer el documento. Quien tenga el enlace puede seguir probando, así que una frase más larga es más segura: tres o cuatro palabras sin relación entre sí funcionan bien.',
      },
      {
        q: '¿Qué pasa cuando un enlace caduca?',
        a: 'Esta página deja de abrirlo, incluso con la frase correcta. El enlace no se borra, y la fecha se comprueba con el reloj del dispositivo de quien lo abre, así que una persona decidida que conozca la frase podría eludirlo. Si compartiste una contraseña o una clave, cámbiala después.',
      },
      {
        q: '¿Puedo cancelar un enlace después de enviarlo?',
        a: 'No. No tenemos ninguna copia, así que no hay nada que podamos desactivar. Además, quien abra el documento puede copiarlo. Si quizá quieras que un enlace deje de funcionar más adelante, pon una fecha de caducidad antes de crearlo.',
      },
      {
        q: '¿Guarda esta página mi JSON?',
        a: 'Lo que escribes se queda en este navegador para que no se pierda al recargar. Pulsa Limpiar para quitarlo. Cuando cierras la pestaña, esta página olvida el enlace que hayas abierto, y nunca guarda las frases de contraseña. Aun así, el historial de tu navegador puede conservar el enlace. Si el enlace no tiene frase de contraseña, cualquiera que use este navegador podría volver a abrirlo, así que bórralo del historial en un ordenador compartido.',
      },
    ],
    keywords: [
      'compartir json',
      'compartir json online',
      'enviar json por enlace',
      'enlace json',
      'proteger json con contraseña',
      'share json',
      'compartir json sin subirlo',
    ],
  },
  'jwt-decoder': {
    name: 'Decodificador JWT',
    tagline: 'Lee los claims de un token y demuestra su firma',
    does: [
      'Cabecera y payload',
      'Caducidad en lenguaje claro',
      'Comprobación de firma',
      'Secreto o clave pública',
    ],
    title: 'Decodificador JWT — decodifica y verifica',
    description:
      'Decodificador JWT gratuito. Lee la cabecera, el payload y la caducidad de un JSON Web Token, y verifica su firma. Ni el token ni la clave salen de tu navegador.',
    overview:
      'Un decodificador de JWT que divide un token en sus tres partes, decodifica la cabecera y el payload, y lista cada claim en lenguaje claro — con la caducidad, el «no antes de» y la fecha de emisión mostrados como fechas reales en lugar de segundos desde la época. Los tokens de acceso y los tokens de ID de un proveedor OAuth 2.0 u OpenID Connect también son JWT, así que aquí se leen exactamente igual. También verifica la firma: pega el secreto compartido para un algoritmo HS o una clave pública para RS, PS o ES, y la comprobación se ejecuta sobre la propia WebCrypto de tu navegador. Ni el token ni la clave se suben nunca, y la clave ni siquiera se guarda en este navegador.',
    faqs: [
      {
        q: '¿Es seguro pegar un JWT real en este decodificador?',
        a: 'Sí. El token lo decodifica JavaScript en tu propia pestaña y no hay backend al que enviarlo: desconéctate de la red y el decodificador sigue funcionando. Con los JWT esto importa más que con casi cualquier otro dato, porque un token es una credencial viva, y pegarlo en un sitio que lo envía a un servidor entrega todo lo que ese token concede.',
      },
      {
        q: '¿Puede decodificar un token de acceso, un token de ID o un bearer token?',
        a: 'Normalmente, sí: esos nombres dicen para qué sirve un token, no cómo está construido. OAuth 2.0 y OpenID Connect no definen un formato propio, así que el token de acceso y el token de ID que emiten la mayoría de los proveedores son JWT corrientes y se decodifican aquí como cualquier otro. Si copias el prefijo Bearer junto con el token desde una cabecera Authorization, se quita automáticamente, igual que las comillas que lo envuelvan y los saltos de línea sueltos. Los tokens de actualización (refresh tokens) son la excepción habitual: mira la pregunta siguiente.',
      },
      {
        q: 'Mi token de acceso no se decodifica. ¿Qué pasa?',
        a: 'Lo más probable es que sea un token opaco y no un JWT. Nada en OAuth 2.0 exige que el cliente pueda leer un token de acceso, y muchos proveedores emiten un identificador aleatorio que solo significa algo para el emisor, que lo resuelve mediante un endpoint de introspección de tokens. La forma es la prueba rápida: un JWT son tres segmentos base64url separados por puntos y casi siempre empieza por eyJ. Si el tuyo no tiene puntos, dentro no hay claims que leer, y ningún decodificador puede inventarlos. Los tokens de actualización y los tokens de sesión opacos se comportan igual por diseño: están hechos para presentarse, no para inspeccionarse.',
      },
      {
        q: '¿Decodificar un JWT significa que es válido?',
        a: 'No, y la diferencia importa. La cabecera y el payload están codificados en base64url, no cifrados, así que cualquiera que tenga el token puede leerlos: por eso un JWT nunca es sitio para guardar un secreto. Solo comprobar la firma con la clave correcta te dice que el token es auténtico, que no ha sido alterado y que puedes fiarte de sus claims.',
      },
      {
        q: '¿Qué algoritmos de firma puede verificar?',
        a: 'HS256, HS384 y HS512 con un secreto compartido, y RS256/384/512, PS256/384/512 y ES256/384/512 con una clave pública dada como bloque PEM, como JWK suelto o como JWKS completo — en cuyo caso el kid del token elige la clave. La verificación usa la WebCrypto integrada en el navegador, así que ningún material de clave se envía a ninguna parte.',
      },
      {
        q: '¿Se guarda mi clave o mi secreto de firma?',
        a: 'No. La mayoría de las herramientas del sitio guardan tu entrada en localStorage para que una recarga no pierda tu trabajo; la clave de verificación queda deliberadamente excluida. Se mantiene en memoria, se usa para la comprobación y desaparece cuando sales de la página.',
      },
      {
        q: '¿Por qué mi token aparece como caducado?',
        a: 'El claim exp es un NumericDate —segundos desde 1970— y el decodificador la muestra como fecha real junto a cuánto hace que pasó. Un token caducado es la causa más común de un 401 repentino en una API que funcionaba hace un momento. Un claim nbf en el futuro hace lo mismo por el otro extremo.',
      },
    ],
    keywords: [
      'decodificador jwt',
      'decodificar jwt',
      'verificar firma jwt',
      'jwt decoder español',
      'json web token decodificar',
      'jwt decoder online gratis',
      'decodificar jwt sin subir el token',
    ],
  },

  'jwt-encoder': {
    name: 'Codificador JWT',
    tagline: 'Crea un token a partir de claims y fírmalo de verdad',
    does: ['Cabecera y payload', 'HS / RS / PS / ES', 'Presets de caducidad', 'Firma con WebCrypto'],
    title: 'Codificador JWT — crea y firma un token',
    description:
      'Codificador JWT gratuito. Crea un JSON Web Token con tus propios claims y fírmalo con HS, RS, PS o ES. La clave nunca sale de tu navegador.',
    overview:
      'Un codificador de JWT que produce un token realmente firmado, no una imitación en base64. Escribe la cabecera y el payload como JSON, elige un algoritmo y pega el secreto compartido para un algoritmo HS o una clave privada PKCS#8 para RS, PS o ES: la firma la calcula la propia WebCrypto de tu navegador. La caducidad, la fecha de emisión y el «no antes de» se pueden estampar desde presets, así que no volverás a convertir un epoch a mano.',
    faqs: [
      {
        q: '¿Es seguro pegar una clave de firma en este codificador?',
        a: 'La clave se usa en tu propia pestaña y se descarta: nunca se guarda en el almacenamiento y no hay backend que pudiera recibirla. Dicho eso, una clave de firma es el secreto más peligroso de cualquier sistema que use JWT, porque quien la tenga puede acuñar tokens que tus servicios aceptarán. Para una clave de producción, generar los tokens en tu propio entorno sigue siendo mejor costumbre; esta herramienta está pensada para desarrollo, pruebas y aprendizaje.',
      },
      {
        q: '¿Con qué algoritmos puede firmar?',
        a: 'HS256, HS384 y HS512 con un secreto compartido, y RS256/384/512, PS256/384/512 y ES256/384/512 con una clave privada en bloque PEM PKCS#8 o como JWK privado. También produce el token no asegurado con `alg: none`, claramente marcado como algo que no demuestra nada, porque reproducir uno es la forma de comprobar que tu verificador lo rechaza.',
      },
      {
        q: '¿Por qué rechaza mi secreto corto?',
        a: 'La RFC 7518 exige una clave HMAC al menos tan larga como el hash: 32 bytes para HS256, 48 para HS384 y 64 para HS512. Los navegadores firman tan tranquilos con un secreto de cuatro caracteres, y el token resultante se rompe sin conexión en segundos. El codificador lo bloquea por defecto y te deja saltártelo, ya que reproducir un token débil es a veces justo lo que hace falta.',
      },
      {
        q: '¿Puede sobrescribir el algoritmo de mi cabecera?',
        a: 'Siempre escribe `alg` a partir del algoritmo que elegiste, y es deliberado. Una cabecera que declara un algoritmo sobre una firma hecha con otro no es un token: es el punto de partida de la vulnerabilidad de JWT más conocida. Cualquier otro campo de cabecera que escribas —`kid`, `cty`, lo que sea— se conserva tal cual.',
      },
      {
        q: '¿Cómo fijo la caducidad?',
        a: 'Pulsa uno de los presets de caducidad y `iat`, `exp` y, opcionalmente, `nbf` se estampan en el payload como segundos NumericDate, todos desde el mismo instante para que no puedan discrepar ni por un segundo. También puedes escribir los números tú mismo; el codificador no obliga a usar los presets.',
      },
    ],
    keywords: [
      'codificador jwt',
      'generador jwt',
      'crear jwt',
      'firmar jwt online',
      'generar json web token',
      'generar jwt online',
      'firmar jwt hs256 online',
    ],
  },

  'text-counter': {
    name: 'Contador de texto',
    tagline: 'Palabras, caracteres, frases y párrafos a la vez',
    does: [
      'Palabras y caracteres',
      'Frases y párrafos',
      'Tiempo de lectura',
      'Frecuencia de palabras',
    ],
    title: 'Contador de palabras y caracteres',
    description:
      'Contador de palabras y caracteres gratuito. Cuenta palabras, caracteres, frases y párrafos mientras escribes, con tiempo de lectura. En tu navegador.',
    overview:
      'Un contador de palabras que lo cuenta todo a la vez: palabras, caracteres con y sin espacios, frases, párrafos, líneas y bytes UTF-8, actualizándose mientras escribes. También estima el tiempo de lectura y de lectura en voz alta, sigue los límites contra los que la gente escribe de verdad y lista las palabras que más has usado. El recuento usa la segmentación de texto Unicode del navegador, así que el japonés y el chino se cuentan por palabras en vez de aparecer como una única palabra enorme, y las contracciones no se parten en dos.',
    faqs: [
      {
        q: '¿Cómo cuenta las palabras en japonés o chino?',
        a: 'Correctamente, cosa que la mayoría de contadores no hace. El japonés y el chino no separan las palabras con espacios, así que contar dividiendo por espacios convierte un párrafo entero en una sola palabra. Esta herramienta usa la segmentación de texto Unicode integrada en el navegador, que sabe dónde se separan las palabras de verdad en cualquier alfabeto, y mide el tiempo de lectura del CJK en caracteres por minuto en lugar de palabras por minuto.',
      },
      {
        q: '¿Qué cuenta como frase o como párrafo?',
        a: 'Las frases las decide el algoritmo Unicode de separación de frases, de modo que «Dr. Smith fue a Washington D.C. ayer» es una frase y no tres, y se reconoce el punto ideográfico. Un párrafo es un bloque separado por una línea en blanco; si el texto no tiene ninguna línea en blanco, cada línea no vacía cuenta como uno.',
      },
      {
        q: '¿Cómo se calcula el tiempo de lectura?',
        a: 'A 238 palabras por minuto para texto alfabético, que es la mediana de lectura silenciosa adulta de prosa general, y a 400 caracteres por minuto para CJK. El tiempo hablado usa los ritmos más lentos que logra un ponente real, unas 140 palabras por minuto. Son estimaciones, no medidas: la escritura técnica densa va más despacio que una novela.',
      },
      {
        q: '¿Se sube mi texto a alguna parte?',
        a: 'No. El recuento es JavaScript ejecutándose en tu propia pestaña, dentro de un Web Worker para que un documento largo no congele la página. Desconéctate de la red y sigue funcionando. Esto importa más de lo que parece en un contador de texto, porque lo que la gente cuenta suelen ser borradores, cartas de presentación y escritos sin publicar.',
      },
      {
        q: '¿Muestra el recuento de caracteres para Twitter o una meta descripción?',
        a: 'Sí. El panel de límites sigue los topes contra los que la gente suele escribir —una publicación de 280 caracteres, un SMS de 160, un título de página de 60 y una meta descripción de 155— y muestra cuánto espacio queda en cada uno. Las dos cifras de SEO son aproximaciones, ya que Google recorta según la anchura en pantalla y no según el número de caracteres.',
      },
    ],
    keywords: [
      'contador de palabras',
      'contador de caracteres',
      'contar palabras online',
      'contador de frases',
      'contar párrafos',
      'contar palabras y caracteres gratis',
      'calcular tiempo de lectura',
    ],
  },

  'text-formatter': {
    name: 'Formateador de texto',
    tagline: 'Quita el desorden de un texto que escribió otro',
    does: [
      'Quitar espacios de más',
      'Borrar líneas duplicadas',
      'Cambiar mayúsculas',
      'Ordenar la puntuación',
    ],
    title: 'Formateador de texto — limpia texto desordenado',
    description:
      'Formateador y limpiador de texto gratuito. Quita espacios de más y líneas duplicadas, cambia mayúsculas y ordena la puntuación. En tu navegador.',
    overview:
      'Un formateador de texto que conduces tú, no uno que decide por ti. Cada operación es un interruptor: contraer espacios repetidos, quitar espacios finales, eliminar líneas duplicadas o en blanco, ordenar líneas, pasar a mayúsculas, minúsculas, tipo título o tipo frase, y ordenar la puntuación. Nada se ejecuta si no lo activas, y la herramienta informa de exactamente qué cambió cada interruptor, así que el resultado es algo que aceptar y no algo que releer.',
    faqs: [
      {
        q: '¿Puede corregir la gramática?',
        a: 'No, y lo dice en lugar de fingir. La corrección gramatical de verdad —concordancia, tiempo verbal, elección de artículo— necesita un servidor o un modelo de lenguaje en WebAssembly, y este sitio no tiene backend y su Content-Security-Policy no permite WebAssembly. Lo que sí hace es la capa mecánica que la gente suele querer decir: palabras repetidas, espacios que faltan tras la puntuación, espacios antes de la puntuación, comillas rectas y mayúsculas. Eso es tipografía, donde la respuesta correcta es una regla y no un juicio.',
      },
      {
        q: '¿Qué conserva «eliminar líneas duplicadas»?',
        a: 'La primera aparición de cada línea, en su posición original, comparando la línea entera de forma exacta. Las líneas en blanco nunca se deduplican, ya que son lo que separa los párrafos y contraerlas reorganizaría el documento en un único bloque sin avisar.',
      },
      {
        q: '¿Cómo trata el tipo título las siglas?',
        a: 'No las toca. Cualquier palabra con una mayúscula después de la primera letra —JSON, iPhone, McCarthy— pasa intacta, porque pasarla a minúsculas para volver a poner la inicial en mayúscula convertiría JSON en Json. Las palabras menores del inglés, como «of» y «the», solo se dejan en minúscula en la versión inglesa del sitio; en esta página se pone en mayúscula cada palabra, porque esa lista no sirve para el español.',
      },
      {
        q: '¿Estropeará mi código, mis URL o mis números decimales?',
        a: 'Las reglas de puntuación están escritas justo para evitarlo. Nunca se inserta un espacio tras una coma o dos puntos seguidos de un dígito, así que 1,5 y 12:30 sobreviven. El punto solo gana un espacio entre una secuencia en minúsculas y una mayúscula, lo que deja intactos e.g., Node.js, 3.14 y utildock.dev. La regla de comillas tipográficas omite todo lo que va entre acentos graves.',
      },
      {
        q: '¿Se envía mi texto a alguna parte?',
        a: 'No. Cada transformación se ejecuta en un Web Worker dentro de tu propia pestaña, y no hay ningún servidor nuestro que pudiera recibir el texto. Funciona con la red desconectada.',
      },
    ],
    keywords: [
      'formateador de texto',
      'quitar espacios de más',
      'eliminar líneas duplicadas',
      'limpiar texto online',
      'cambiar mayúsculas online',
      'eliminar líneas en blanco online',
      'ordenar líneas alfabéticamente',
    ],
  },

  base64: {
    name: 'Codificar / decodificar Base64',
    tagline: 'Convierte texto o un archivo a Base64, o al revés',
    does: [
      'Texto y archivos',
      'Estándar y apto para URL',
      'URI de datos',
      'Posición exacta del error',
    ],
    title: 'Codificar y decodificar Base64 online',
    description: 'Codifica y decodifica Base64 gratis online, en texto y archivos. Admite UTF-8, Base64 apto para URL y URI data:. Funciona en tu navegador.',
    overview: 'Un conversor Base64 para texto y archivos, en ambas direcciones. Los acentos, los emojis y cualquier escritura llegan intactos, una entrada dañada se indica con su línea y su columna, y un resultado que no es texto se ofrece como archivo en lugar de mostrarse como un galimatías. La conversión se ejecuta en esta pestaña, así que nada se sube.',
    faqs: [
      {
        q: '¿Base64 es cifrado?',
        a: 'No. Escribe los mismos datos con 64 caracteres inofensivos, y cualquiera puede deshacerlo sin clave. Una contraseña en una cabecera Authorization de tipo Basic es prácticamente legible. Usa Base64 para pasar datos por sistemas que solo aceptan texto, nunca para ocultarlos.',
      },
      {
        q: '¿En qué se diferencian el Base64 estándar y el apto para URL?',
        a: 'En dos caracteres. El alfabeto estándar usa + y /, que tienen su propio significado en una URL. El apto para URL usa - y _ en su lugar, y a menudo omite el = final. El decodificador lee los dos sin que tengas que indicarlo.',
      },
      {
        q: '¿Qué acepta el decodificador?',
        a: 'Los dos alfabetos, relleno ausente, espacios y saltos de línea. También lee URI data:, bloques PEM como los certificados y un valor copiado con su prefijo Basic. Cualquier otra cosa es un error, con su línea y su columna. No se salta los caracteres que no conoce, porque el resultado sería incorrecto sin que se notara.',
      },
      {
        q: '¿Por qué no se muestra mi resultado?',
        a: 'Porque no es texto UTF-8. Puede ser una imagen, un archivo comprimido, datos cifrados o texto en una codificación antigua como Latin-1. Mostrado como texto sería un galimatías, así que recibes el tamaño y una descarga con los bytes exactos.',
      },
      {
        q: '¿Qué tamaño puede tener un archivo?',
        a: 'Hasta 100 MB. El trabajo se hace en un Web Worker, así que la página sigue respondiendo, y un resultado largo se muestra solo en parte. Base64 ocupa alrededor de un tercio más que el original, por lo que un URI data: solo tiene sentido con archivos pequeños.',
      },
      {
        q: '¿Se sube o se guarda lo que introduzco?',
        a: 'Ninguna de las dos cosas. La conversión es JavaScript en tu propia pestaña y funciona sin conexión. Como el Base64 contiene a menudo credenciales, la entrada tampoco se guarda en este navegador: se borra al recargar la página. Solo se recuerdan los interruptores.',
      },
    ],
    keywords: [
      'codificar base64',
      'decodificar base64',
      'base64 a texto',
      'convertir archivo a base64',
      'base64 decode online',
      'conversor base64',
      'imagen a base64',
    ],
  },

  'url-encoder': {
    name: 'Codificar / decodificar URL',
    tagline: 'Codifica un valor o una URL, o decodifícalos',
    does: [
      'Componente o URL completa',
      '+ como espacio',
      'Posición exacta del error',
      'Parámetros de consulta',
    ],
    title: 'Codificar y decodificar URL online',
    description: 'Codifica y decodifica URL gratis online. Codifica un valor o una URL entera, y lee sus parámetros de consulta. Funciona en tu navegador.',
    overview: 'Un codificador y decodificador de URL que plantea la pregunta de siempre: ¿codificas un valor o una URL entera? Sigue las funciones integradas en JavaScript, dice dónde está una secuencia % dañada y lista los parámetros de consulta de una URL de forma legible. La conversión se ejecuta en esta pestaña, así que nada se sube.',
    faqs: [
      {
        q: '¿Uso encodeURI o encodeURIComponent?',
        a: 'Para un valor que va dentro de una URL, usa Componente, que funciona como encodeURIComponent. También escapa &, = y /, así que el valor no puede romper la URL. Para una URL completa que solo contiene espacios o acentos, usa URL completa, que funciona como encodeURI y deja esos caracteres como están.',
      },
      {
        q: '¿Un espacio es %20 o +?',
        a: '%20 es correcto en cualquier parte de una URL. Un + significa espacio solo en los datos de formulario, que incluyen la mayoría de las cadenas de consulta. En una ruta es un signo más normal. Activa «+ como espacio» cuando trabajes con datos de formulario. Un signo más real se escribe entonces %2B.',
      },
      {
        q: '¿Por qué no se puede decodificar mi texto?',
        a: 'O bien un % no va seguido de dos dígitos hexadecimales, como en «100% seguro», o bien los escapes no son UTF-8. Por ejemplo, %E9 es una é en la antigua codificación Latin-1, mientras que UTF-8 escribe %C3%A9. La herramienta da la línea y la columna del primero.',
      },
      {
        q: '¿Por qué aparece %2520 en mi URL?',
        a: 'Se codificó dos veces. Un espacio se convirtió en %20, y después el propio % se convirtió en %25. Decodifícala dos veces para recuperar el espacio. Cuando codificas un texto que ya contiene escapes, la herramienta te avisa.',
      },
      {
        q: '¿Se sube o se guarda mi URL?',
        a: 'Ninguna de las dos cosas. La conversión es JavaScript en tu propia pestaña, y la URL nunca se abre. Como las cadenas de consulta suelen contener tokens, la entrada tampoco se guarda en este navegador: se borra al recargar la página. Solo se recuerdan los interruptores.',
      },
    ],
    keywords: [
      'codificar url',
      'decodificar url',
      'url encode online',
      'url decode online',
      'codificación por porcentaje',
      'encodeuricomponent',
      'parámetros de url',
    ],
  },
};
