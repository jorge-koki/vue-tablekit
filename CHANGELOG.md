# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Las versiones siguen
[Versionado Semántico](https://semver.org/lang/es/).

Mientras la versión mayor sea `0`, un cambio incompatible sube la **minor**. La superficie que cuenta
como pública es exactamente la que exporta [`src/index.ts`](./src/index.ts): lo que está bajo
`internal/` y los composables pueden cambiar en cualquier versión sin aviso.

## [0.6.1] — 2026-12-12

Solo una corrección: nada cambia en la superficie pública.

### Corregido

- **`data-row-key` ya no se queda con la fila anterior.** La clave se escribía solo cuando el nodo
  cambiaba de posición, así que no se enteraba cuando OTRA fila ocupaba la misma: en modo servidor,
  la fila que llega donde estaba su marcador quedaba sin clave, y con un `rows` nuevo —otro orden,
  otra página, una fila menos— el nodo seguía con la clave de la que estaba antes. Quien resolviera
  un clic por `data-row-key` abría otra fila, o ninguna. Ahora la clave se resuelve en cada pintado y
  solo se escribe en el DOM cuando cambió: una fila que se queda donde está sigue sin escribir nada.

## [0.6.0] — 2026-09-30

Sube la **minor** porque cambia tipos públicos —`EditSource` suma `'fillDown'` y
`DataTableColumn.options` puede ser una función—, ver **Cambiado**.

Todo lo agregado es opcional: una tabla que no usa las props nuevas se comporta igual. Lo que cambia
sin pedirlo está en **Cambiado** y **Corregido**.

### Agregado

- **Confirmar y moverse con el editor abierto.** `Tab` confirma y pasa a la celda de la derecha —al
  final de la fila, a la primera de la siguiente—, `Shift`+`Tab` a la de la izquierda, y
  `Shift`+`Enter` confirma y sube, como `Enter` baja. Un valor que `validate` rechaza deja el editor
  abierto y la selección quieta. Antes `Tab` era del navegador: confirmaba por el `blur` y sacaba el
  foco de la tabla. En modo fila sigue siéndolo.
- **`commit(valor, { move })` en el slot `#editor`.** El editor de slot pide el mismo movimiento
  —`'right'`, `'left'`, `'down'`, `'up'`— al confirmar. Tipos `CellEditorMove` y
  `CellEditorCommitOptions`. El slot recibe además `options`: las de la columna ya resueltas para
  esa fila.
- **Pegar más filas de las que hay: prop `appendRows(count)`.** Un bloque de `Ctrl`+`V` que se pasa
  de la última fila le pide al consumidor las que faltan, espera a que lleguen por `rows` —y a la
  promesa, si devuelve una— y el mismo pegado sigue sobre ellas, en un solo `cellsCommit`. Sin la
  prop, el bloque se recorta como siempre. No pide filas con agrupación, en modo servidor ni con un
  mosaico.
- **Opciones por fila.** `column.options` acepta una función `(row, rowIndex) => CellOption[]`, para
  columnas cuyas opciones dependen de otra. La etiqueta que se pinta y se copia, el desplegable del
  editor, el slot y la lectura de un texto pegado usan las opciones de su fila. Tipo
  `CellOptionsResolver`.
- **Las reglas ven la fila del gesto.** En pegar, vaciar, el tirador y `Ctrl`+`D`, `parse`,
  `validate` y las opciones por fila de cada celda reciben la fila con lo que el mismo gesto ya le
  escribió a la izquierda: pegar "área ⇥ puesto" lee el puesto contra el área nueva. El `row` de
  cada cambio anunciado sigue siendo el objeto de `rows`.
- **`Ctrl`+`D`: rellenar hacia abajo.** Copia la primera fila de la selección sobre las demás —con
  una sola fila, la de arriba, si es de su mismo grupo—, en cada rango. Copia valores y no el texto que se ve, pasa por
  `editable`, `beforeEdit` y `validate`, llega en UN `cellsCommit` con el nuevo
  `source: 'fillDown'` y se deshace de una vez.
- **Prop `rowClass`.** Clases propias en cada fila de datos, como un `:class`: texto, lista u objeto
  de banderas; en la lista, `false`, `null` y `undefined` se descartan. Para marcar el estado de una fila —pendiente, con error— sin tocar sus celdas. Tipo
  `RowClassValue`.
- **Zoom con `Ctrl`+rueda y con el pellizco del trackpad: prop `wheelZoom`.** Apagada por defecto:
  la tabla pide el zoom por `update:zoom`, así que necesita `v-model:zoom`. Una muesca cambia un
  10% y el pellizco es continuo; se emiten múltiplos de `0.05` dentro de `[0.5, 2]`. El gesto nunca
  amplía la página, ni en los topes, y el contenido bajo el cursor queda en su lugar. Sin `Ctrl`, la
  rueda sigue scrolleando.

### Cambiado

- Con el editor abierto, `Shift`+`Enter` confirma y SUBE una fila, como en una hoja de cálculo;
  antes bajaba, igual que `Enter`. Y `Tab` confirma y se mueve en lugar de sacar el foco de la tabla.
- `EditSource` y `BatchEditSource` suman `'fillDown'`. Un `switch` exhaustivo sobre `event.source`
  —o un objeto indexado por él— necesita el caso nuevo. (`'fill'` ya estaba desde 0.5.0; lo que
  faltaba era la documentación, que lo corrige esta versión).
- `DataTableColumn.options` puede ser una función. Un consumidor que leía `column.options` como
  array —por ejemplo desde el slot `#editor`— tiene que usar la prop `options` del slot. Un renderer
  propio que hacía `ctx.column.options.find(...)` deja de compilar: tiene que leer `ctx.options`, el
  campo nuevo de `CellRenderContext` con las opciones ya resueltas para esa fila (`undefined` si la
  columna no declara).
- `validate` y `parse` pueden recibir, en un gesto de varias celdas, una copia de la fila en lugar
  del objeto de `rows`. Quien comparaba la fila por identidad dentro de esas funciones tiene que
  compararla por su clave.
- Pegar en una columna que muestra etiquetas de opciones —un `badge` sobre números o booleanos— lee
  primero la etiqueta: `Cerrado` vuelve a `2` en lugar de rechazarse como número.

### Corregido

- **Copiar y pegar de vuelta devuelve el mismo número.** El renderer `number` muestra hasta tres
  decimales y copiaba eso: `1234.56789` volvía como `1234.568`. Ahora se copian todos los decimales,
  con los mismos separadores de miles que la celda, y se vuelven a leer igual también donde el
  decimal es la coma: `12345` se copia `12.345` y vuelve como `12345`, no como `12,345`.
- **`3,5` ya no se pega como `35`.** En una configuración regional con punto decimal, una coma sola
  era siempre de miles. Ahora lo es solo si agrupa de a tres cifras (`1,500`, `1,234,567`); si no, es
  el decimal. Con coma decimal pasa lo mismo con el punto: `12.345` es de miles y `3.5` sigue siendo
  tres y medio.
- **Fechas pegadas en el orden de la configuración regional.** `01/09/2026` se leía siempre a la
  estadounidense —9 de enero— porque pasaba por `new Date`. Ahora `D/M/AAAA`, `D-M-AAAA` y
  `D.M.AAAA` se leen con el día primero donde el día va primero.
- **Una fecha numérica pegada en una celda `Date` queda a la medianoche UTC**, igual que la que
  escribe el editor de fechas. Antes `D/M/AAAA` pasaba por `new Date` y quedaba a la medianoche
  local: en cualquier zona fuera de UTC, un instante distinto del que deja el editor para el mismo día.
- **Las fechas pegadas ya no se corren un día.** En una columna de texto, el día se guardaba con
  `toISOString()`, en UTC: en una zona adelantada, o con una hora cerca de medianoche, caía en el
  día de al lado. Ahora se guarda el día del calendario que se escribió.
- **Una fecha imposible se rechaza.** `2026-02-31` se guardaba tal cual en una columna de texto y
  pasaba al 3 de marzo en una de fechas; ahora queda afuera del lote con `editInvalid`, igual que
  `30/02/2026`.

## [0.5.0] — 2026-09-24

Sube la **minor** porque suma una funcionalidad y amplía un tipo público —ver **Cambiado**—.

### Agregado

- **Tirador de relleno.** Con la nueva prop `fillHandle`, el cuadradito de la esquina inferior
  derecha de la selección se arrastra, como en Excel: copia lo seleccionado sobre las celdas que
  recorre el puntero. Una celda se repite y un bloque se repite como patrón. Tiene dos modos:
  `'axis'` rellena en un eje, como Excel, y `'area'` rellena el rectángulo hasta el puntero,
  también en diagonal. Viene apagado (`'none'`). Llega en un `cellsCommit` con el nuevo
  `source: 'fill'`, pasa por `editable`, `beforeEdit` y `validate`, se deshace con `Ctrl`+`Z` y
  `Esc` lo cancela antes de soltar. Un contorno punteado muestra lo que se va a escribir y el
  arrastre desplaza la tabla al salir de ella. Tipo `FillHandleMode`, clases `.dt-fill-handle` y
  `.dt-fill-box`, atributo `data-filling`.

### Cambiado

- `EditSource` y `BatchEditSource` suman `'fill'`. Un `switch` exhaustivo sobre `event.source`
  —o un objeto indexado por él— necesita el caso nuevo.

## [0.4.1] — 2026-09-23

### Corregido

- **La tabla ya no queda vacía ni sin responder al salir de pantalla completa.** Al cambiar de capa,
  el navegador puede mover el scroll del viewport sin despachar `scroll`, y la ventana virtual se
  seguía calculando con la posición vieja: las filas se pintaban fuera de la vista, la franja
  visible quedaba en blanco y los clics no encontraban celdas hasta el siguiente scroll. Ahora cada
  cambio de tamaño del viewport relee también la posición, y `fullscreenchange` vuelve a medir el
  viewport y a leerla. Cubre la entrada a pantalla completa y cualquier otro cambio de tamaño, como
  redimensionar la ventana o colapsar un panel lateral.

## [0.4.0] — 2026-09-22

Sube la **minor** porque cambian contratos que ya existían —ver **Cambiado**—: `CellValue` admite
listas y `beforeEdit` corre por cualquier vía que escribe.

### Agregado

- **Redimensionar columnas con el teclado: el modo ancho.** Sobre una celda de una columna con
  `resizable`, `Alt`+`Shift`+`←` / `→` la achica o la agranda 10px y pasa el foco al tirador.
  Ahí `←` / `→` siguen de a 10px, `Shift` de a 50, `Inicio` y `Fin` van a `minWidth` y
  `maxWidth`, `Enter` confirma y `Escape` vuelve al ancho de antes; en los dos casos el teclado
  regresa a la celda. Es el mismo ancho que el del arrastre —mismo acotado, píxeles base, se
  persiste— y `columnResize` sale una vez al confirmar, con el cambio neto. La grilla sigue
  teniendo una sola parada de `Tab`: fuera del modo el tirador no es enfocable. Dentro, es un
  `separator` con `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` y un
  nombre que se traduce con el nuevo `labels.resizeColumn`.
- **Doble clic sobre el tirador: la columna se ajusta a su contenido.** Mide el encabezado, las
  celdas y los agregados pintados y, con los renderers `text` y `number`, el texto de todas las
  filas del dataset y no solo de las que se ven: el valor más largo casi nunca está en pantalla. Los
  textos se ordenan con `measureText` y solo los más anchos se miden en el DOM. Pasa por el mismo
  acotado que el arrastre, guarda píxeles base y anuncia un solo `columnResize`, solo si el ancho
  cambió. Viene encendido en toda columna con `resizable`; la prop nueva `columnAutoFit` lo apaga.
- **Arrastrar un rango fuera de la tabla la desplaza.** Por encima, por debajo o a los costados del
  cuerpo —y en una franja de 12px por dentro de cada borde, para la pantalla completa—, la tabla se
  mueve hacia ese lado y el rango sigue creciendo hasta la celda del borde. Más rápido cuanto más
  lejos está el puntero, con tope. Antes el rango se quedaba quieto en cuanto el puntero salía del
  viewport. Rige donde rige el rango: no hay nada que encender.
- **Escribir en varias celdas: `cellsCommit` y `applyEdits`.** Los gestos que escriben más de una
  celda —vaciar, pegar, deshacer, rehacer— llegan en UN evento por gesto, `cellsCommit`, con `source`
  y la lista de cambios, cada uno con la forma de un `editCommit`. `applyEdits(rows, changes)` los
  aplica con una sola copia del array: un `editCommit` por celda obligaría a copiarlo una vez por
  celda, y vaciar una columna de cien mil filas congelaría la página.
- **Vaciar con `Supr` o `Retroceso`.** Vacía la celda activa, el rango o todos los rangos. Cada celda
  queda con lo que dejaría su editor al borrarlo todo: `''`, `null`, `false` o `[]`. Pasa por
  `editable`, `beforeEdit` y `validate`, como cualquier edición.
- **Pegar con `Ctrl`+`V`.** Pega un bloque con tabuladores desde la esquina de la selección,
  recortado por el borde de la tabla, y lo repite si la selección es un múltiplo exacto. Cada texto
  se lee según el editor de la columna —números con miles y moneda, fechas, casillas, opciones por
  valor o por etiqueta, listas— y la opción nueva `column.parse` puede reemplazar esa lectura. Lo que
  no se puede leer queda afuera y se anuncia con `editInvalid`. Al terminar, lo pegado queda
  seleccionado.
- **Deshacer y rehacer con `Ctrl`+`Z` y `Ctrl`+`Y`** —o `Ctrl`+`Shift`+`Z`, y `Cmd` en un Mac—. La
  tabla recuerda cada gesto que anunció y lo revierte como un `cellsCommit`, pero solo en las celdas
  que todavía tienen el valor anunciado: lo que el padre no aplicó, o lo que cambió después, no se
  pisa. Con `rowKey`, sobrevive a un reordenamiento. Prop `undoLimit` (100; `0` lo apaga) y métodos
  `undo()`, `redo()`, `canUndo()`, `canRedo()` —reactivos— y `clearHistory()`.
- **Validar un valor: `column.validate`.** Devuelve un mensaje —o `false`, que usa el nuevo
  `labels.invalidValue`— para rechazar un valor. Con `Enter` el editor queda abierto, en rojo y con
  el mensaje debajo de la celda (`aria-invalid`, `role="alert"`); al salir de la celda lo escrito se
  descarta; en un lote la celda queda afuera. El editor de slot recibe el mensaje en la prop nueva
  `error`. Cada rechazo se anuncia con el evento nuevo `editInvalid`.
- **Editor de listas: `editor: 'tags'`**, inferido de un valor que es una lista o del renderer
  `tags`. La lista se escribe separada por comas, con las etiquetas de las opciones, y llega como
  array. Si la columna declara `options`, un panel de casillas debajo del input la escribe sin
  teclear: `↓`/`↑` recorren, `Espacio` marca, `Enter` confirma. El input hace de `combobox` con
  `aria-activedescendant`, así el foco nunca sale de él.
- **Varios rangos con `Ctrl`+clic** —o `Cmd`+clic—. Suma un rango en lugar de reemplazar la
  selección; lo que viene después extiende el nuevo. Todos se tiñen y se recuadran, `Supr` los vacía
  en un lote, y `Ctrl`+`C` los copia juntos si comparten columnas o filas —si no, solo el vigente,
  como Excel—. `rangeSelect` lleva el campo nuevo `ranges`.
- **Encabezados agrupados: `column.headerGroup`.** Las columnas visibles y contiguas con el mismo
  título lo comparten, en una fila por encima de la de títulos. Se rearma solo al ocultar, mover o
  anclar columnas. Prop `headerGroupHeight` (por defecto, el alto del encabezado). Con
  `columnSelection`, un clic en el título selecciona sus columnas. La fila de grupos es la fila 1
  para ARIA, con `aria-colspan`.
- **Zoom del 50% al 200%, con `v-model:zoom`.** Es un factor y no un porcentaje: el 125% se pide
  como `1.25`. Escala las métricas resueltas del layout —alto de fila, alto de encabezado, anchos de
  columna, regleta y tipografía— en lugar de aplicar un `transform`, que dejaría al puntero
  apuntando a una celda y a la tabla seleccionando otra. Lo que se guarda sigue en píxeles **base**:
  `column.width`, `columnWidths`, el layout persistido y los anchos que informa `columnResize` no se
  enteran del factor, así que ajustar una columna al 150% no la infla al volver al 100%. Un valor
  fuera de `[0.5, 2]` se acota y uno que no es un número finito y positivo vuelve a `1`; en los dos
  casos se emite `update:zoom` con el efectivo. El zoom **no se persiste**.
- **Pantalla completa con `v-model:fullscreen`**, `enterFullscreen()` y `exitFullscreen()`. Usa la
  Fullscreen API nativa sobre `.dt-root` y no un `position: fixed`, que cualquier ancestro con
  `transform` encierra en su panel. Cuando el navegador sale por su cuenta —`Esc`, `F11`— o rechaza
  el pedido por falta de un gesto del usuario, se emite `update:fullscreen` con `false` para que el
  modelo no quede diciendo otra cosa. `exitFullscreen()` solo sale si la que está en pantalla
  completa es esta tabla.
- **Slot `#toolbar`**: una barra por encima del cuerpo que llena el consumidor y que viaja con la
  tabla a pantalla completa, donde los controles de alrededor quedan del otro lado. Sin el slot no se
  renderiza ningún nodo.

### Cambiado

Estos cambios tocan contratos que ya existían.

- **`CellValue` admite listas**: `CellValueList`, un array de textos y números. Antes una lista se
  convertía a texto (`'a,b'`) antes de llegar a `format`, `cellClass` o los eventos; ahora llega como
  array. Los ids de grupo de una columna de listas no cambian, así que lo guardado sigue valiendo. Un
  consumidor que trataba `CellValue` como exhaustivo puede necesitar una rama más.
- **`beforeEdit` corre por cualquier vía que escribe**, no solo al abrir el editor, y lleva `source`.
  Un listener que solo quería contar aperturas del editor tiene que filtrar por
  `source === 'editor'`.
- **`CellEditorType` suma `'tags'`**, y la inferencia del editor lo pone antes que `select`: una
  columna de listas con `options` ya no se infiere como un desplegable de una opción.
- **Con grupos de columnas, `--dt-header-height` es el alto de las dos filas** y `aria-rowindex` se
  corre en uno. Sin grupos, nada cambia.

### Corregido

- **`DataTableLabels` y `SelectionColumnOptions` se exportan.** Estaban documentados como
  importables, pero `src/index.ts` no los re-exportaba, así que el import del README no compilaba en
  el proyecto del consumidor.

### Documentación

- **La documentación de la librería se reescribió** —de unas 5.000 a unas 1.900 líneas—, ordenada por
  tema y directa: qué hace cada prop, evento, método, campo y tecla, sin los ensayos de diseño. Cubre
  toda la API pública.
- `aria-sort` se documentaba como ausente "porque no hay ordenamiento". Lo llevan las columnas con
  `sortable` desde la 0.2.0.
- `rowKey` figuraba como obligatoria. Es opcional desde la 0.3.0.
- Cinco eventos y los helpers de selección, que eran API pública, no figuraban en ningún lado.
- La tabla de limitaciones suma lo que faltaba sin decirse: fila de totales, detalle por fila,
  datos en árbol, reordenar filas, menú contextual, exportar, `dir="rtl"`, la celda activa para
  lectores de pantalla y las pantallas táctiles.
- La demo escribía en la fila equivocada al editar con la tabla ordenada: usaba el índice del array
  ordenado para escribir en el original. Ahora traduce el índice, también para los lotes.

## [0.3.2] — 2026-09-19

### Agregado

- **`loading: 'blank'`**, para esperar SIN mostrar nada: ni esqueleto, ni mensaje, ni los datos
  anteriores. Es para cuando el indicador de carga lo pone el consumidor —un spinner propio encima,
  una barra en otro lado— y dos señales de espera a la vez se leen como un error. `loading` pasa a
  aceptar `boolean | 'skeleton' | 'blank'`, donde `true` y `'skeleton'` son lo mismo.

### Corregido

- **El mensaje de tabla vacía ya no aparece encima del esqueleto.** La condición miraba
  `rows.length`, y en modo servidor eso no dice lo que parece: `rows` llega vacío o lleno de huecos
  mientras las páginas viajan, y quien sabe cuántas filas hay es `rowCount`. Cambiar el dataset
  dejaba "no hay datos" pintado sobre el esqueleto —dos señales que se contradicen: una dice "ya
  viene" y la otra "no hay"—. Ahora se pregunta por la cuenta real de filas.
- **El mensaje de tabla vacía va centrado y sin línea.** Estaba en el flujo, como hermano del
  viewport, así que quedaba debajo de él: una franja pegada al encabezado con un `border-top` que se
  leía como un separador sin nada que separar. Ahora va en capa sobre el cuerpo, centrado en los dos
  ejes y sin borde. Arranca bajo el encabezado para no taparlo —los títulos siguen ahí aunque no haya
  filas— y no recibe punteros, para no comerse la rueda del mouse.
- **`emptyText` vacío ya no deja una franja.** La caja del mensaje dibuja una línea arriba y reserva
  2rem de aire a cada lado, y eso se pintaba igual con la cadena vacía: quedaba una franja de 4rem
  cruzada por un separador que no separaba nada. Ahora "sin texto" significa "sin elemento". Un
  texto de puros espacios cuenta como vacío, porque no se ve y de todas formas arrastraría la caja.

## [0.3.1] — 2026-09-19

Sube el PARCHE y no la minor porque solo agrega: `loading` es una prop nueva y nada de lo que
existía cambia de comportamiento. Con la mayor en `0`, un cambio incompatible sube la minor y todo
lo demás sube el parche.

### Agregado

- **`loading`**, para encender el esqueleto a mano. Ya existía, pero atado a una sola causa: en modo
  servidor, una fila cuya página no había llegado. Eso dejaba fuera los dos momentos donde más falta
  hace. En la **primera carga**, con `rows` vacío, la tabla mostraba `emptyText`, que afirma algo que
  nadie sabe todavía. Y en una **reconsulta** —cambiar un filtro, reordenar contra el servidor—
  `rows` sigue trayendo el resultado ANTERIOR, y pintarlo es mostrar datos viejos como si fueran los
  nuevos: por eso `loading` gana sobre el dato en lugar de rellenar solo los huecos.

## [0.3.0] — 2026-09-18

Sube la **minor** y no el parche por una sola línea de esta lista: en `selectionMode: 'row'`,
`Enter` y `F2` dejaron de abrir el editor. Es un cambio incompatible para quien tuviera usuarios
editando con el teclado en modo fila, y con la mayor en `0` eso sube la minor. También cambian ahí
`Ctrl`+`C`, `Home`, `End` y `Tab`.

### Documentación

- **Toda la documentación y los comentarios pasan a español de México.** Lo que más importaba no era
  el registro sino una palabra: `planilla`, que en México significa nómina o lista de candidatos y no
  hoja de cálculo. Además se fue el voseo, `acá` pasó a `aquí` y `apretar` a `presionar` o `hacer
  clic` —salvo donde de verdad significaba estrujar—.
- Un segundo barrido de voseo, hecho por FORMA y no contra una lista de verbos, encontró cinco
  imperativos más que la primera pasada no conocía. Uno de ellos salía por `console.warn` a quien usara
  modo servidor con `groupBy`.

### Agregado

- **`sortable: 'menu'`**: la columna se ordena **solo desde su menú**. El clic en el encabezado no
  hace nada y el encabezado tampoco cambia el cursor, para no prometer un gesto que no tiene. Sirve en
  una columna ancha de texto, donde el clic se da sin querer al ir a redimensionarla o arrastrarla. La
  flecha del sentido aparece igual: dice cómo está ordenada la tabla, no cómo se la ordenó.
- **`pinnable: 'menu'`**: la columna se ancla, pero sin botón en el encabezado.
- **Marcar filas con casillas: `selectionColumn` y `v-model:selected-rows`.** Lo marcado se guarda
  por CLAVE de fila y nunca por posición, que es lo que lo hace sobrevivir a un filtro: la fila que
  estaba en la posición 1 deja de serlo al filtrar, y una selección guardada por índice terminaría
  apuntando a registros que el usuario nunca eligió.
  - El estado tiene dos modos y una sola lista. En `'some'`, `keys` son las marcadas; en `'all'`, son
    las EXCLUIDAS. El segundo existe para el caso que no se puede resolver de otra forma: 9000 filas
    en modo servidor, de las cuales la tabla conoce las 50 que cargó, y el usuario presiona la
    casilla del encabezado. No hay 9000 claves que enumerar. Con el conjunto invertido, una fila que
    todavía no se descargó ya está marcada, y al llegar aparece marcada sola.
  - La casilla se reemplaza pasando un objeto en lugar de `true`: `renderer`, `width`, `header`,
    `pinned`, `align` y `cellClass`. El renderer propio recibe en `ctx.value` si esa fila está
    marcada, ya resuelto contra los dos modos. La clave y las banderas que la vuelven una columna
    quieta —no se ordena, no se mueve, no se esconde, no lleva menú— no se pueden pisar.
  - Para leerlo se exportan `isRowSelected` y `countSelectedRows`, que saben invertir la pregunta
    según el modo. Preguntar `keys.includes(...)` a mano da la respuesta al revés justo en ese caso.
- **`rowKey` pasa a ser opcional.** Sin declararlo, la tabla le cuelga a cada fila una identidad
  atada a la referencia de su objeto: alcanza para todo lo del lado del cliente, porque `filter` y
  `toSorted` devuelven los mismos objetos. **No alcanza en modo servidor**, donde cada página llega
  como objetos nuevos; ahí se avisa una vez por consola en lugar de perder la selección en silencio.
- **`variant: 'rows'`, el extremo opuesto de `'cells'`: una línea entre filas y ninguna vertical,
  tampoco en el encabezado. Pisa a `stripe` y a `bordered` como todo preset. La única vertical que
  sobrevive es el corte del bloque anclado, que no es decoración sino la marca de dónde termina lo
  fijo y empieza lo que scrollea.
- **La fila bajo el puntero se realza, con `selectionMode: 'row'`.** Es el anticipo de lo que va a
  hacer el clic, así que no aparece en `'cell'` —donde lo que se elige es una celda— ni en `'none'`,
  y deja afuera la cabecera de grupo y el esqueleto de carga. La fila activa SÍ se realza: el tinte
  se suma al color que ya tiene y se lee como elegida Y apuntada. Nuevo token
  `--dt-row-tint-hover`, un tinte semitransparente y no un color: la banda cruza el fondo de las
  celdas y el de la regleta, que está un escalón más arriba, y cualquier color fijo que se vea
  contra uno se pierde contra el otro. Va detrás de `@media (hover: hover)` para que en una pantalla
  táctil no se quede pegado después de tocar.

### Corregido

- **`selectionMode: 'row'` era una piel, no un modo.** Adentro la selección seguía siendo una celda
  —fila más columna— y todo lo que leía ese estado seguía comportándose como en modo celda; solo dos
  reglas de CSS escondían la celda. El resultado era lo peor de los dos mundos: la columna no se
  veía, pero la columna seguía decidiendo. Ahora, con la fila como unidad: el encabezado no marca
  ninguna columna, `←` y `→` no corren un cursor invisible, `Home` y `End` van a la primera y la
  última FILA, `Tab` sale de la tabla y `Ctrl`+`C` copia la fila entera en lugar de una sola celda.
  Editar sigue estando pero solo por doble clic: `Enter`, `F2` y teclear abrían el editor de una
  celda que el usuario no eligió ni podía ver. Plegar grupos con las flechas no cambia, que no es
  moverse entre columnas.

### Cambiado

- **La regleta de numeración es más angosta.** Tendía al cuadrado —tan ancha como alta la fila—, lo
  que con filas de 40px gastaba 40px de margen para mostrar dos dígitos. El techo de esa proporción
  baja de 48 a 30px: una hoja de cálculo de verdad no gasta tanto. Cuando el número no entra, sigue
  ensanchándose lo justo: primero es legible y después es angosta.
- **El menú de columna ofrece ahora los DOS bordes para anclar**, no solo el declarado en `pinnable`.
  La asimetría con el botón sale de lo que cada control puede hacer: un botón es un gesto y solo puede
  significar una cosa, así que se le declara cuál; un menú tiene lugar para preguntar. Es además la
  única forma de mover una columna de un borde al otro sin soltarla primero.
- Con `sortable: 'menu'` y `columnSelection` encendida, el clic pelado del encabezado vuelve a
  seleccionar la columna sin pedir `Ctrl`/`Cmd`: solo compite con el clic la columna que ordena AL
  CLIC.

## [0.2.0] — 2026-09-17

### Agregado

- **Alturas de fila distintas.** `rowHeight` acepta ahora una función `(row, index) => number` además
  de un número, y cada fila puede medir lo suyo. La acompañan todas las piezas que se ubican sobre
  las filas: el recuadro de la selección abarca el alto real del bloque, el editor se abre del tamaño
  de su celda, la regleta de numeración sigue cada fila, `Av Pág` avanza las que entren de verdad
  desde donde uno esté, y la barra de scroll mide la suma.

  La función recibe `undefined` en lugar de la fila cuando la posición es una **cabecera de grupo** o
  una fila que el **servidor todavía no mandó**, que es la vía para darle a las cabeceras un alto
  propio. Corre una vez por fila del dataset cuando cambian las filas, las columnas o la función
  misma; **scrollear no la llama ni una vez**. De ahí la única regla: pasarla como `computed` y no
  inline en el template, o cada render del padre cuesta una pasada sobre el dataset entero.

- **Ordenamiento.** `column.sortable` hace que el encabezado responda al clic —ascendente,
  descendente y de vuelta a sin orden— y muestre la flecha del sentido; `Shift`+clic suma un criterio
  en lugar de reemplazarlo, y con más de uno cada flecha lleva su número de prioridad. El estado vive
  en **`v-model:sort`**, se anuncia también por `sortChange` y se persiste.

  **La tabla no ordena `rows`**: administra los criterios y los anuncia. Es lo único que funciona en
  los dos modos —en servidor solo tiene una ventana del dataset, y ordenarla daría un orden falso—.
  Para el caso en memoria se exporta **`sortRows(rows, sort, columns)`**: no muta, es estable,
  devuelve el mismo array cuando no hay nada que ordenar, compara el valor crudo y no el texto, y
  manda los vacíos al final en los dos sentidos. `column.comparator` cubre los órdenes que no son los
  naturales del valor.

  Al cambiar el orden la tabla vuelve al principio del dataset.
- **Menú de columna.** `columnMenu` pone un botón de tres puntos en cada encabezado con lo que la
  columna puede hacer: ordenar, anclar, ocultarse y restablecer el layout. No agrega capacidades —es
  otra vía al mismo estado— y muestra solo lo aplicable. Se cierra con `Escape`, al hacer clic afuera, al
  elegir y al scrollear. Una columna se queda afuera con `column.menu: false`.

  Es además el único lugar donde viven juntas las cuatro operaciones de una columna.

  Su redondeo lo decide `radiusBorder`, igual que el de la tabla, y el de sus opciones se deriva
  restándole el padding para que las dos curvas sean concéntricas. Con el preset `cells` se
  cuadricula: una línea entre todas las opciones, no solo entre los grupos. Cada entrada lleva un
  ícono de línea genérico, y anclar al inicio y al final no comparten dibujo: una flecha que entra
  contra una barra dice a qué borde va, cosa que una chinche no puede decir.
- **`labels`**: los textos de los controles de la librería en un solo objeto parcial, para traducirlos.
- **Anclar y desanclar columnas desde el encabezado.** `column.pinnable` pone un botón de alfiler en
  el encabezado, y su valor dice a qué borde lleva: `true` y `'start'` al izquierdo, `'end'` al
  derecho. **Por defecto no hay ningún botón**, así que una tabla que no use la función no paga ni un
  nodo de más por columna. `pinned` pasa a ser el estado inicial y `pinnable` es el permiso.

  Lo elegido vive en **`columnPinning`**, el cuarto v-model del juego de columnas: se reconcilia
  contra las columnas declaradas y se persiste con el resto del layout. Una clave en `null` significa
  "el usuario la soltó" y no es lo mismo que la clave ausente, que deja mandar a `column.pinned`; sin
  esa distinción, soltar una columna declarada anclada sería imposible.

  `resetLayout()` vacía el mapa, que es volver a lo que declaran las columnas. `labels.pin` y
  `labels.unpin` traducen el botón, y la tabla **avisa una vez** si se ancla una columna con
  `aggregate` y hay grupos activos, porque ese agregado deja de mostrarse.
- **La columna que se arrastra ahora tiene un cuerpo.** Al mover un encabezado, una caja con su
  título se despega de él y sigue al puntero hasta que se suelta. Aparece exactamente encima del
  encabezado y conserva el punto donde se agarró, así que no salta al aparecer. Antes el gesto
  mostraba de dónde salía la columna —el encabezado atenuado— y dónde iba a caer —la línea—, pero
  nada agarrado a la mano.
- **`crosshair`**: una línea bajo el encabezado de la columna activa y otra al costado de su número
  de fila, que se cruzan en la celda donde está el usuario. Sirven cuando la tabla es grande y la
  celda activa se va de la pantalla al scrollear: el encabezado y la regleta son los dos bloques que
  no scrollean. Apagada por defecto. El grosor sale de `--dt-crosshair-width` (`2px`).

### Cambiado

- **Con `columnSelection` encendida, el clic del encabezado pasa a ordenar** y seleccionar la columna
  entera se hace con `Ctrl`/`Cmd`+clic. Antes se la quedaba la selección, y eso dejaba un agujero:
  sin `columnMenu`, una columna con `sortable: true` no hacía nada. Sobre una columna que no ordena
  no cambia nada, y con `columnSelection` apagada —el valor por defecto— tampoco.
- **El encabezado pasa a ser un contenedor flex.** Era un bloque con el título en flujo, y eso dejaba
  a la flecha del orden en una segunda línea que el recorte escondía: existía en el documento y no se
  veía. El recorte con puntos suspensivos del título no cambia —lo hace `.dt-header-label`, que tiene
  el suyo—, y la alineación de las columnas centradas y a la derecha ahora sale de `justify-content`
  además de `text-align`.

- **Sin función de altura no cambia nada.** El camino uniforme sigue siendo la misma división `O(1)`,
  sin reservar un solo byte, y el pool no escribe ninguna propiedad de alto. La tabla vuelve sola a
  ese camino si la función termina devolviendo el alto por defecto para todas.
- `scrollToCell` con un índice de fila fuera de rango pide ahora el final del contenido en lugar de
  una posición inventada más allí. Lo que se ve es lo mismo —el navegador acotaba esa escritura
  igual—, pero el número que la tabla pide cambió.
- La celda toma su alto de `--dt-row-h`, el alto de SU fila, en lugar de `--dt-row-height`. Los
  tamaños decorativos que se derivan de `--dt-row-height` con `calc()` —píldoras, casillas,
  avatares— siguen colgando del alto base y no crecen con una fila alta.
- **Las marcas de selección adelgazaron de 2px a 1px**, que es el grosor de las líneas de la grilla
  de `bordered` y del preset `cells`: con 2px la selección se leía como una capa dibujada encima en
  lugar de como parte de la tabla. Alcanza a las tres —el anillo de la celda activa, el recuadro del
  rango y el destello del copiado—, que ahora salen del token nuevo `--dt-selection-width` y no de
  tres valores sueltos. Subirlo a `2px` recupera el aspecto anterior. El corte del bloque anclado
  sigue siendo de 2px: ahí el grosor es la información.
- **La línea bajo el encabezado de la columna activa ahora es opcional, y viene apagada.** Estaba
  puesta de fábrica y no tenía pareja del lado de la regleta, así que la mitad de la cruz se dibujaba
  y la otra no. Ahora las dos salen de `crosshair`, y sin él no se pinta ninguna. El fondo acentuado
  del encabezado no cambia: sigue marcando la columna activa siempre.
- **El editor de celda dejó de ser redondeado** y su borde acompaña a `--dt-selection-width`. El
  redondeo dejaba las cuatro esquinas de la celda sin tapar —el editor se posiciona con la caja
  exacta de la celda, que es recta— y por esos huecos se veía la grilla de abajo. Se notaba poco con
  el borde grueso y quedó a la vista al adelgazarlo. `--dt-radius` sigue valiendo para las píldoras y
  el panel del selector de columnas.

## [0.1.2] — 2026-09-17

### Arreglado

- **La tabla avisa cuando el contenedor no le da altura.** `.dt-root` la toma del contenedor, y sin
  ella no fallaba de forma visible: pintaba el encabezado, dejaba la barra de scroll y mostraba una
  sola fila. Peor, el síntoma dependía de `showRowNumbers`: con la regleta encendida, su alto inline
  le daba alto de contenido al viewport y la tabla "andaba" de casualidad; apagarla la vaciaba. Ahora
  avisa una vez por consola, y no avisa cuando la tabla solo está oculta.

### Documentación

- **Dónde se declaran los tokens del tema.** El ejemplo anterior —`--dt-primary` sobre un contenedor
  cualquiera— **no funciona**: `.dt-root` se declara esos tokens a sí misma y una declaración en el
  elemento le gana a un valor heredado. Van sobre `.dt-root`, o como `--ui-*` en cualquier ancestro.
- Sección propia sobre la altura del contenedor, con las dos formas de dársela.

## [0.1.1] — 2026-09-17

### Cambiado

- La portada del repositorio se queda con lo indispensable: qué es, cómo se ve usarlo y dónde está la
  documentación. Lo de contribuir —correr la demo, la estructura, los scripts, cómo publicar— se
  muda a `CONTRIBUTING.md`.

Nada de código cambia respecto de la `0.1.0`. La versión existe porque **el README que muestra npm es
una foto del momento de publicar**: no se actualiza solo, y corregir la portada del registro solo
llega con una versión nueva.

## [0.1.0] — 2026-09-17

Primera versión publicada.

### Agregado

- **Grilla virtualizada en los dos ejes**, con un pool de nodos DOM reciclados fuera del render de
  Vue. El cálculo de la ventana es O(1) y repintar con entradas idénticas produce cero escrituras en
  el DOM.
- **Selección por celda y por fila** con navegación completa de teclado, y **selección de un rango**
  con arrastre, `Shift`+clic y `Shift`+flechas. `Ctrl`+`C` copia el rango como TSV con el texto que
  se ve.
- **Selección en bloque** de una columna entera (`columnSelection`) y de una fila entera
  (`rowSelection`).
- **Edición en línea** con el ciclo cancelable `beforeEdit` → `editCommit` → `afterEdit`, y un slot
  `#editor` con una sola instancia viva a la vez.
- **Agrupación multinivel con agregados** plegables, cinco agregaciones incluidas y funciones
  propias. `groupId` se exporta como constructor del identificador de un grupo.
- **Modo servidor con scroll infinito.** `rowCount` declara cuántas filas tiene el dataset entero y
  deja que `rows` tenga huecos; la tabla emite `rowsRequest` con el tramo que necesita, alineado a
  `pageSize` (50 por defecto) y con `prefetchPages` de adelanto. Una página se pide una sola vez, y
  `refreshRows()` es la vía para reintentar. Las filas que no llegaron se pintan como marcador.
- **Ocho renderers de celda** incluidos, más un registro para los propios que avisa una sola vez ante
  un nombre desconocido.
- **Columnas anclables** a los bordes con `pinned: 'start' | 'end'`, **redimensionables**,
  **ocultables** y **reordenables** arrastrando el encabezado.
- **Persistencia del layout** —visibilidad, orden, anchos, agrupación— con reconciliación contra las
  columnas que existen hoy, y adaptador de almacenamiento reemplazable.
- **Regleta de numeración de filas** (`showRowNumbers`) y **`DataTableColumnToggle`**, el selector de
  columnas visibles.
- **Temas claro / oscuro / automático** mediante custom properties `--dt-*`, con preset `dense` y
  adopción de los tokens de NuxtUI v3.
- **Estructura ARIA de grilla completa**, `treegrid` cuando hay agrupación activa.

### Notas de diseño que conviene conocer antes de usarlo

- El encabezado, la regleta y las columnas ancladas se sostienen con `position: sticky` dentro del
  contenedor que scrollea, no con una compensación escrita desde `requestAnimationFrame`. Esa
  compensación se compone un frame tarde y se ve como temblor; el módulo de scroll no escribe una
  sola propiedad en el DOM.
- Una línea de **2px** marca el corte entre el bloque anclado y el que scrollea, contra el 1px de
  cualquier otra separación de celda.
- La librería **no pinta filas alternas**. `stripe` aplica la clase `.dt-row--stripe` y el color
  queda para la hoja de estilos del consumidor: en una tabla con columnas ancladas, una banda que
  cruza el corte y una que se interrumpe en él se leen mal las dos.
- La tabla es **controlada**: nunca muta `props.rows`. Responder a `editCommit` es obligatorio para
  que una edición persista. En modo servidor vale lo mismo: la tabla avisa qué tramo necesita y
  espera; no hace un `fetch` ni guarda una caché propia.
- **Agrupar y modo servidor son excluyentes.** No se puede armar un árbol de grupos sobre un dataset
  que no está cargado entero: con las dos cosas a la vez, `groupBy` se ignora y se avisa una vez.
