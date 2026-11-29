/* AURION V2.5V · Desarrollo editorial: canon documentado y propuestas claramente separadas. */
(() => {
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const canon = {
    'El origen de la existencia': [
      'El origen de la existencia es el primer problema cosmológico del Archivo: determina cómo pudo surgir algo donde antes no había materia ni estructura conocida. El registro distingue el vacío absoluto exterior del universo ya constituido.',
      'El punto de origen se describe como prácticamente inaccesible. La distancia no es solamente geográfica: el propio acontecimiento fundador queda fuera de las rutas ordinarias de exploración.',
      'La documentación atribuye el inicio de la realidad a la aparición espontánea de siete fuerzas divinas. No se registra una causa anterior que explique su aparición; el origen de esas entidades permanece como un límite del conocimiento disponible.'
    ],
    'Los siete dioses primordiales': [
      'Los siete dioses primordiales aparecieron espontáneamente desde la nada. No se conocen nombres personales establecidos: el Archivo los identifica por los principios que encarnan.',
      'Sus siete dominios son espacio, tiempo, justicia, caos, vida, muerte y conocimiento. Cada fuerza se representa mediante un color asociado en la documentación visual, pero ese código cromático funciona como identificador y no sustituye su naturaleza.',
      'Eran entidades independientes que mantenían una relación relativamente aliada. La creación del universo se produjo mediante la combinación voluntaria de sus poderes, no por la acción de un único dios aislado.'
    ],
    'El nacimiento del universo': [
      'El universo nació mediante una explosión de los poderes de los siete dioses, comparable en escala conceptual al Big Bang. De ese acontecimiento surgieron materia y existencia desde la nada.',
      'La explosión no debe describirse como un artefacto tecnológico ni como una detonación convencional. Es un acto cosmológico producido por la convergencia de fuerzas primordiales.',
      'La materia y las estructuras posteriores pertenecen a la realidad que emerge de ese acontecimiento. El registro debe separar el acto de creación de la evolución posterior del universo.'
    ],
    'Las dimensiones': [
      'El universo contiene dimensiones infinitas y no posee un centro general. La organización cosmológica debe representarse como una jerarquía de estructuras, no como un mapa plano con un punto central absoluto.',
      'Las dimensiones comparten las mismas leyes físicas. Esa semejanza no implica que sean accesibles entre sí ni que puedan comunicarse mediante rutas ordinarias.',
      'Los universos o dimensiones paralelos no pueden establecer contacto. Si dos dimensiones colisionan, sus energías se cancelan y ambas dejan de existir; este fenómeno es una condición límite de la estructura cosmológica.'
    ],
    'Origen del Fragmento': [
      'El Fragmento del Equilibrio fue creado por los siete dioses mediante una convergencia de sus poderes. Su función está vinculada a la preservación del equilibrio entre fuerzas contrapuestas.',
      'El Fragmento no constituye un octavo dios. Es una convergencia autónoma de poderes y genes divinos, con una función propia dentro del orden que los siete dioses buscaban mantener.',
      'No posee una conciencia independiente como la de una persona. Sin embargo, contiene voluntad, memorias y poderes divinos que pueden manifestarse como recuerdos, pensamientos o voces.'
    ],
    'Selección del portador': [
      'Kyokkōshin fue elegido antes de nacer como portador compatible del Fragmento. La compatibilidad no se presenta como una elección posterior ni como una apropiación accidental.',
      'El Fragmento se integró como parte de su herencia genética. Su vínculo está inscrito en la constitución del portador y no funciona como un objeto que pueda quitarse y entregarse a otra persona.',
      'El Fragmento no puede ser robado. Si Kyokkōshin lo pierde, vuelve a ser una persona normal y deja de disponer de las capacidades que dependen directamente de él.'
    ],
    'Origen de Kinko': [
      'Kinko fue creado junto al Fragmento como administrador y protector del sistema de equilibrio. Su existencia está conectada con el propósito de la convergencia divina, pero no es una extensión obediente ni una herramienta sin voluntad.',
      'Kinko es autónomo, consciente, egocéntrico y posee una inclinación hacia el mal. No está obligado a ayudar a Kyokkōshin, y puede actuar según su propio interés.',
      'Retuvo deliberadamente parte de su conocimiento para que Kyokkōshin aprendiera por sí mismo y no lo superara. Esta decisión define una relación marcada por la asimetría de información y la desconfianza.'
    ],
    '均衡ノ災厄 — Kinkō no Saiyaku': [
      'La denominación exacta de Kinko es 均衡ノ災厄 — Kinkō no Saiyaku. Debe conservarse esta escritura en títulos, expedientes, etiquetas y referencias del Archivo.',
      'El nombre no convierte a Kinko en un personaje humano ni modifica su naturaleza. El expediente lo describe como una entidad consciente vinculada al sistema del Fragmento y al equilibrio.',
      'Su identidad, manifestaciones y decisiones deben documentarse sin suavizar su autonomía ni presentarlo como un acompañante que siempre obedece al portador.'
    ],
    'Adaptación de su forma': [
      'La forma original de Kinko era demasiado grande para desenvolverse con libertad en las condiciones de su vínculo actual. Por ello adaptó su manifestación a la apariencia de un gusano cósmico.',
      'La reducción de su forma no equivale a una pérdida total de poder. El registro establece que conserva su potencial, aunque su libertad de movimiento y actuación está restringida por las condiciones de esa manifestación.',
      'Su silueta de gusano funciona como una solución de contención y convivencia dentro del cuerpo compartido, no como una transformación cómica ni como una mascota convencional.'
    ],
    'El pacto con Kyokkōshin': [
      'El pacto permitió que Kinko y Kyokkōshin compartieran el cuerpo. La convivencia no comenzó como una cooperación estable: Kinko traicionó al portador y llegó a controlar su cuerpo.',
      'Kyokkōshin recuperó el control y restringió la libertad de Kinko mediante su manifestación adaptada. Desde entonces, su cooperación posterior conserva una base de desconfianza.',
      'El desenlace los deja sellados juntos. Kinko reconoce el resultado y felicita a Kyokkōshin; ese gesto no borra el conflicto previo ni convierte retrospectivamente su relación en una amistad sencilla.'
    ],
    'Nacimiento': [
      'Kyokkōshin nació en Sanya, en el sector más pobre de Tokio según el canon registrado. Su origen social forma parte de la explicación de su infancia y de las condiciones en las que desarrolló su personalidad.',
      'Su entorno familiar estuvo marcado por abandono, negligencia y maltrato. Los detalles concretos deben describirse con sobriedad, sin añadir escenas o circunstancias que no hayan sido establecidas.',
      'La ficha personal registra el 12 de enero como fecha de nacimiento y los 216 años como edad registrada en el desenlace. La cronología completa requiere mantener separados los hitos confirmados y los intervalos todavía por ordenar.'
    ],
    'Infancia': [
      'La infancia de Kyokkōshin estuvo marcada por una ausencia de cuidado y afecto. La experiencia contribuyó a que desarrollara una personalidad fría, distante y poco expresiva.',
      'El personaje tiende a ser sincero y directo, incluso cuando sus palabras resultan duras. Su manera de comunicarse debe leerse junto a su historia, sin asumir que la frialdad equivale a indiferencia absoluta.',
      'Su hermano Kirey Tenka nació con mayor fuerza y recibió admiración, mientras Kyokkōshin quedó en una posición de menor reconocimiento. Esta diferencia forma parte del trasfondo familiar.'
    ],
    'Kirey Tenka': [
      'Kirey Tenka es el hermano de Kyokkōshin. En el registro familiar, nació con una fuerza superior a la de su hermano y fue admirado por ello.',
      'La diferencia entre ambos contribuye al contraste de sus infancias y a la forma en que cada uno fue percibido por su entorno. El Archivo debe distinguir esa diferencia documentada de cualquier rivalidad que no esté confirmada.',
      'Su expediente individual necesita integrar biografía, motivaciones, capacidades, vínculos y evolución. Los detalles no proporcionados se conservarán con el sello PENDIENTE hasta que el canon los precise.'
    ],
    'Despertar de poderes': [
      'Kyokkōshin despertó sus poderes a los quince años, durante la defensa de un compañero de clase frente a un abusador. El acontecimiento marca el primer uso manifiesto de sus capacidades.',
      'El incidente terminó con la muerte del agresor y situó a Kyokkōshin ante la posibilidad de ser ejecutado. La documentación debe centrarse en la responsabilidad, el contexto y las consecuencias, sin recrearse en detalles gráficos.',
      'Exotic Bat intervino y evitó que la situación terminara con la muerte de Kyokkōshin. A partir de esa intervención comenzó una relación de mentoría que condicionó su formación.'
    ],
    'Encuentro con Exotic Bat': [
      'Exotic Bat fue la figura que intervino después del despertar de Kyokkōshin y lo apartó de un desenlace fatal. Su acción permitió que el joven continuara viviendo y recibiera entrenamiento.',
      'Su poder, denominado Arrebato, escala con el daño que recibe. Esta capacidad forma parte de su identidad como héroe y debe documentarse junto a sus condiciones y límites conocidos.',
      'Exotic Bat enseñó a Kyokkōshin una concepción de justicia basada en la coexistencia y el equilibrio. Su influencia no se limita a transmitir técnicas: también configura la ideología del protagonista.'
    ],
    'Entrenamiento': [
      'El entrenamiento de Kyokkōshin fue un proceso prolongado y exigente. El dominio completo de sus capacidades requirió aproximadamente cincuenta años, por lo que su evolución no debe resumirse como un salto instantáneo de poder.',
      'El registro indica que alcanzó el cien por ciento de dominio alrededor de los setenta años y que selló el Fragmento. La cronología debe contrastar este hito con las edades y acontecimientos de otros expedientes.',
      'La formación incluye aprendizaje técnico, control de energía, adaptación, disciplina y comprensión de las limitaciones de sus habilidades. Los hitos no cuantificados deben permanecer pendientes.'
    ],
    'Dream Catcher': [
      'Dream Catcher puede hacer realidad los sueños, pero la materialización consume energía y puede restringir su movilidad. La capacidad no es ilimitada ni elimina las consecuencias de utilizarla.',
      'No puede modificar el destino si no dispone de energía suficiente. Esta limitación debe aparecer junto a cualquier descripción de sus resultados, para evitar que se interprete como omnipotencia.',
      'Su relación con Kyokkōshin le enseñó a recuperar y reconocer sus emociones. El vínculo afectivo forma parte del núcleo temático de la historia y de la comprensión de su lado humano.'
    ],
    'Sol': [
      'Sol es una entidad de apariencia humana creada por los siete dioses y dotada de los siete poderes. Su existencia forma parte de la historia de la herencia divina.',
      'Sol transmitió rasgos genéticos a sus descendientes. Su ADN era ordinario en su estructura humana, pero contenía siete rasgos divinos que podían heredarse.',
      'Los rasgos podían manifestarse durante la pubertad y se debilitaron a través de las generaciones. El patrón se describe con una lógica semejante a la herencia mendeliana, sin convertirlo en genética humana real.'
    ],
    'Astraios': [
      'Astraios es un dragón cósmico creado por uno de los dioses para intervenir cuando la estructura del universo lo necesitara. Su función incluye devorar galaxias y eliminar aquello que se considera innecesario.',
      'Posee también una forma humana. Su enfrentamiento con Kyokkōshin contribuyó a que este obtuviera manipulación espacial, por lo que ambos expedientes deben enlazarse.',
      'Su capacidad máxima absorbe energía de agujeros negros y estrellas. El gasto de esa energía evita que la intervención genere un desequilibrio espacial todavía mayor.'
    ],
    'Edict': [
      'Edict es la encarnación de la Justicia. Su función consiste en hacer cumplir reglas incluso cuando los implicados son entidades divinas.',
      'Puede sancionar a los dioses y emplear una energía que anula poderes. También puede aprehender o encerrar la existencia de una entidad para someterla a juicio.',
      'Su expediente debe diferenciar autoridad, capacidad de anulación y mecanismo de juicio. No deben atribuirse límites, jerarquías ni excepciones que no estén definidos.'
    ],
    'Oblivion': [
      'Oblivion es el antagonista asociado al caos y a la manipulación de aberraciones. Su conflicto con Kyokkōshin atraviesa la caída de Sol y el quiebre de la estructura de los dioses.',
      'Las aberraciones nacen de emociones humanas negativas como miedo, odio y rencor. Su origen vincula el conflicto cosmológico con las consecuencias de las emociones y acciones de los seres vivos.',
      'La derrota final de Oblivion destruye su alma. Esta diferencia debe mantenerse frente a la derrota anterior, que había destruido su cuerpo pero no había eliminado su existencia por completo.'
    ],
    'Reino Celestial del Crepúsculo y el Equilibrio': [
      'El dominio de Kyokkōshin se denomina Reino Celestial del Crepúsculo y el Equilibrio. El nombre se conserva exactamente como aparece en la especificación vigente; no se sustituye por denominaciones anteriores sin autorización.',
      'Es un dominio abierto, sin barrera convencional. Su arquitectura incluye tres anillos con doce luces cada uno, una estrella central de ocho puntas, anillos giratorios, plataformas, engranajes, fórmulas y cadenas.',
      'El suelo se representa como un vacío y la composición integra relámpagos y esferas asociadas a Umbra y Penumbra. La duración registrada es de tres minutos y catorce segundos y la extensión vigente es de 271 metros; los 250 metros de un dossier antiguo se conservan solo como antecedente.'
    ],
    'Fundamentos energéticos': [
      'El sistema distingue energía positiva, negativa, cinética y potencial. Estas categorías no son sinónimos: cada una cumple una función diferente en la forma en que las capacidades se manifiestan.',
      'La energía positiva puede sanar o atacar aberraciones, mientras la negativa es la forma más común dentro del sistema descrito. La energía cinética se acumula mediante impactos o movimiento.',
      'La energía potencial concentra energía en un punto y permite producir destrucción sin contacto directo. Su uso debe explicarse mediante diagramas y ejemplos que no alteren sus condiciones canónicas.'
    ],
    'Mimetismo': [
      'El mimetismo permite copiar poderes genéticos y técnicas. La copia no significa que cualquier habilidad pueda ejecutarse inmediatamente con dominio perfecto: las capacidades complejas requieren entrenamiento.',
      'El Fragmento realiza cálculos que permiten ejecutar técnicas. Los errores de cálculo pueden impedir su ejecución y el uso excesivo puede sobrecargar el cerebro o provocar agotamiento.',
      'La compatibilidad entre poderes también importa. Algunas capacidades incompatibles se cancelan, por lo que el catálogo debe describir condiciones y límites además de enumerar resultados.'
    ],
    'Manipulación espacial y temporal': [
      'Kyokkōshin dispone de capacidades de manipulación espacial y temporal. Su expediente debe separar las técnicas espaciales de los efectos sobre el flujo temporal.',
      'Entre los datos registrados se encuentra una detención temporal de cinco segundos, además de ralentización de zonas y aceleración personal. La ficha debe respetar los intervalos establecidos.',
      'El sistema no permite alterar conceptos abstractos ni controlar mentes. Esta restricción es fundamental para que la descripción de sus poderes no se convierta en una omnipotencia sin límites.'
    ],
    'Energía positiva': [
      'La energía positiva posee una función restaurativa y ofensiva frente a las aberraciones. Su papel dentro del sistema debe describirse según el uso concreto y no reducirse a una energía exclusivamente curativa.',
      'La capacidad de sanar depende de las condiciones energéticas disponibles. La regeneración de Kyokkōshin es excepcional, pero no puede sostenerse cuando la energía se agota por completo.',
      'La documentación debe distinguir la energía positiva de otros tipos de energía y registrar sus aplicaciones confirmadas, sus costes y sus restricciones.'
    ],
    'Energía negativa': [
      'La energía negativa se registra como una forma común del sistema. Su función debe describirse en relación con los mecanismos de equilibrio y con las técnicas en que aparece.',
      'La coexistencia de polaridades no implica que todas las combinaciones sean compatibles. Algunas energías se cancelan cuando sus propiedades resultan incompatibles.',
      'El análisis debe enlazar esta categoría con Ascending Duality y con las técnicas que utilicen ambas polaridades, manteniendo separados los datos confirmados y los detalles por desarrollar.'
    ],
    'Energía cinética': [
      'La energía cinética se acumula mediante movimiento e impactos. Su comportamiento se vincula a la energía generada por una interacción y no únicamente a la voluntad del usuario.',
      'El registro técnico debe explicar cómo se acumula, cómo se libera y qué condiciones alteran su disponibilidad. Los parámetros cuantitativos no definidos permanecen pendientes.',
      'Los ejemplos visuales pueden representar variaciones de impulso y transferencia energética, siempre que se identifiquen como simulaciones didácticas y no como cifras canónicas.'
    ],
    'Energía potencial': [
      'La energía potencial concentra energía en un punto y puede producir destrucción sin contacto directo. Su característica principal es la concentración, no la acumulación por impacto.',
      'La explicación debe separar la preparación de la energía, su concentración y el resultado. Los detalles de alcance o intensidad que no estén definidos deben llevar el sello PENDIENTE.',
      'El laboratorio puede permitir variar parámetros de forma experimental para comprender el concepto. La simulación no puede convertirse en una declaración de estadísticas oficiales.'
    ],
    'OVERCHARGE': [
      'OVERCHARGE es una sobrecarga de carácter irreversible en el sistema de poder. Su expediente debe explicar las condiciones conocidas y las consecuencias registradas.',
      'No debe presentarse como un simple aumento de potencia sin coste. La irreversibilidad es parte central de su naturaleza y debe permanecer visible en los avisos del artículo.',
      'Los valores numéricos, umbrales o secuencias que no estén confirmados se marcarán como PENDIENTE y no se completarán mediante estimaciones.'
    ],
    'SINGULARIDAD': [
      'SINGULARIDAD es una técnica culminante dentro del repertorio de Kyokkōshin. Su representación está asociada a una concentración extrema y a un fenómeno de escala supermasiva.',
      'El expediente debe conectarla con el dominio, las capacidades energéticas y las consecuencias de su utilización, sin mezclarla con otras técnicas que tengan nombres o mecanismos diferentes.',
      'Los detalles exactos de activación, alcance y consecuencias deben mantenerse vinculados a la documentación canónica; cualquier dato no confirmado llevará el sello PENDIENTE.'
    ],
    'La Alianza': [
      'La Alianza es la organización que administra el Archivo del Equilibrio. Dentro de la ficción, recopila, conserva, investiga y clasifica la información sobre Kyokkōshin y su universo.',
      'La web adopta la perspectiva documental de esta institución: sus expedientes, sellos, terminales y paneles son parte de la interfaz narrativa, no una organización científica añadida por fuera del universo.',
      'Los departamentos y jerarquías específicos solo deben publicarse cuando estén definidos. La estructura de navegación de la web puede organizar áreas funcionales sin afirmar que todas son departamentos canónicos.'
    ]
  };

  const frames = [
    (c,b)=>`El capítulo «${c.title}» se integra en el ${b.name}. Su lectura debe comenzar por el objetivo del volumen: ${b.subtitle.toLowerCase()}. Esta posición editorial ayuda a comprender por qué el tema aparece aquí y qué otros expedientes pueden necesitarse para interpretarlo.`,
    (c,b)=>`El Archivo utiliza este capítulo para fijar un registro reconocible de «${c.title.toLowerCase()}». La entrada sirve como punto de consulta y como destino de referencias procedentes de otros artículos, herramientas y visualizaciones de ${b.name.toLowerCase()}.`,
    (c,b)=>`La información debe separarse en antecedentes, definición, funcionamiento, relaciones, consecuencias y límites. Esta organización evita mezclar una descripción narrativa con una inferencia técnica o una hipótesis todavía no confirmada.`,
    (c,b)=>`En el conjunto del universo, el tema se interpreta dentro del principio de equilibrio que atraviesa la historia de Kyokkōshin. Esa relación es un marco de lectura editorial; no autoriza a atribuirle al concepto una función concreta que el canon no haya establecido.`,
    (c,b)=>`El expediente debe leerse junto a los capítulos vecinos de ${b.name.toLowerCase()} y con los registros relacionados de otros libros. Las conexiones sirven para ampliar contexto y recuperar información ya documentada sin obligar al lector a reiniciar la investigación.`,
    (c,b)=>`La ficha técnica debe conservar los términos y nombres exactos que aparecen en el canon. Cuando un dato carezca de nombre, magnitud, fecha o condición definida, el espacio correspondiente debe mantenerse visible como PENDIENTE en lugar de sustituirse por una cifra inventada.`,
    (c,b)=>`La relevancia del capítulo no depende únicamente de su descripción inicial. También importa qué conceptos permite consultar, qué relaciones documenta y qué preguntas deja abiertas para las futuras revisiones del Archivo.`,
    (c,b)=>`Las representaciones visuales relacionadas con este tema deben explicar el contenido, no sustituirlo. Un diagrama, modelo o animación será útil cuando identifique componentes, secuencias y conexiones que puedan rastrearse hasta el artículo correspondiente.`,
    (c,b)=>`La cronología vinculada a este registro se expresará con fechas o periodos solo cuando estén respaldados. Si la secuencia general está confirmada pero su intervalo exacto no lo está, el Archivo conservará el orden conocido y dejará el tiempo específico pendiente.`,
    (c,b)=>`La relación con Kyokkōshin debe describirse con precisión: puede ser biográfica, energética, histórica, familiar o conceptual. El hecho de que un asunto forme parte de su enciclopedia no significa que el personaje sea necesariamente su causa o su usuario.`,
    (c,b)=>`El sistema de referencias conecta este artículo con personajes, habilidades, entidades y acontecimientos. Cada enlace debe conducir a una ficha real y ofrecer una razón de consulta; no se utilizarán vínculos decorativos sin contenido de destino.`,
    (c,b)=>`La capa editorial debe mantener visible la diferencia entre explicación y evidencia. Las secciones de contexto pueden repetir información de otros artículos para hacer la lectura autónoma, pero deben conservar la misma formulación canónica y la procedencia correspondiente.`,
    (c,b)=>`En futuras ampliaciones, este registro podrá recibir ilustraciones, documentos personales aportados por el creador, modelos y archivos multimedia. Cada recurso deberá acompañarse de un título, una procedencia y una indicación sobre su uso o licencia.`,
    (c,b)=>`La revisión del artículo debe verificar que no existan contradicciones con otros capítulos. Si dos notas históricas ofrecen datos distintos, el Archivo no elegirá uno por intuición: señalará el punto de conflicto y solicitará una decisión canónica.`,
    (c,b)=>`El desarrollo de «${c.title}» se considera abierto cuando falten detalles específicos. El sello PENDIENTE identifica exactamente aquello que todavía necesita información, mientras los apartados confirmados permanecen disponibles para consulta.`,
    (c,b)=>`Como resultado, este capítulo funciona como una pieza de una enciclopedia interconectada. Su objetivo final es que el lector pueda comprender el asunto por sí mismo, explorar sus vínculos y regresar al índice sin perder la orientación documental.`
  ];

  Object.assign(canon, {
    'Creación por los siete dioses':[
      'La creación del Fragmento se atribuye a la intervención conjunta de los siete dioses primordiales. No fue una creación individual ni la obra de una entidad que actuara por encima de ellos: surgió de la convergencia de sus propios poderes y rasgos divinos.',
      'Las siete fuerzas implicadas corresponden al espacio, el tiempo, la justicia, el caos, la vida, la muerte y el conocimiento. El Archivo las identifica por sus dominios porque no se han establecido nombres personales para ellas.',
      'La finalidad de la convergencia era producir una fuerza capaz de actuar como elemento de equilibrio entre tendencias opuestas. El Fragmento no debe confundirse con un octavo dios ni con una simple suma de siete habilidades independientes.'
    ],
    'Naturaleza de sus poderes':[
      'El Fragmento contiene una convergencia de capacidades que proceden de los siete dioses. Su naturaleza no se limita a un poder elemental, sino que constituye una estructura de facultades conectadas con el equilibrio.',
      'El registro lo trata como una fuerza autónoma en su función, pero no como una persona con conciencia independiente. Puede transmitir pensamientos, recuerdos, voces o voluntad divina sin convertirse por ello en un individuo separado.',
      'Las técnicas que dependen del Fragmento requieren compatibilidad con su portador y cálculos mentales para ejecutarse. Las condiciones exactas deben describirse por técnica y no asumirse como idénticas para todo el repertorio.'
    ],
    'Convergencia de energías':[
      'La convergencia reúne poderes que proceden de dominios divinos distintos. Su resultado es una estructura común orientada a mantener el equilibrio, no una colección desordenada de energías que actúen sin relación.',
      'La combinación de fuerzas no implica que todos sus componentes sean siempre compatibles en cualquier circunstancia. El sistema establece que ciertas energías incompatibles pueden cancelarse.',
      'Los diagramas de esta sección deben mostrar relaciones y dependencias verificadas. Cualquier proporción numérica, porcentaje o regla adicional que no esté definida se marca PENDIENTE.'
    ],
    'Compatibilidad genética':[
      'El vínculo del Fragmento se relaciona con rasgos genéticos divinos que fueron transmitidos por Sol a sus descendientes. La base biológica se describe como humana, aunque contiene siete características heredadas de origen divino.',
      'Los rasgos pueden manifestarse durante la pubertad y debilitarse a través de las generaciones. La herencia se compara con patrones mendelianos, pero no se deben inventar porcentajes ni probabilidades específicas.',
      'Kyokkōshin es el único portador plenamente compatible con el Fragmento según el canon registrado. La compatibilidad se estableció antes de su nacimiento y forma parte de su constitución hereditaria.'
    ],
    'Integración en Kyokkōshin':[
      'El Fragmento se integró en Kyokkōshin como parte de su herencia genética. No se comporta como un objeto externo que el portador pueda guardar, intercambiar o prestar de manera ordinaria.',
      'Su elección ocurrió antes del nacimiento de Kyokkōshin. Esta condición debe distinguirse del despertar de sus poderes a los quince años: la elección y la manifestación activa son acontecimientos diferentes.',
      'El Fragmento no puede ser robado. Si Kyokkōshin lo pierde, vuelve a ser una persona normal y deja de disponer de las facultades que dependen directamente de esa fuerza.'
    ],
    'Voluntad y memoria divina':[
      'El Fragmento no posee una conciencia independiente comparable a la de Kinko. Su estructura contiene la voluntad y las memorias de los dioses, que pueden expresarse como pensamientos, recuerdos o voces.',
      'Las manifestaciones de memoria divina sirven como transmisión de información y no deben confundirse con una conversación entre dos personajes autónomos salvo que el canon lo establezca para un caso concreto.',
      'El Archivo debe identificar qué recuerdo o mensaje se ha mostrado efectivamente y cuál es una interpretación. Los mensajes aún no especificados deben quedar marcados PENDIENTE.'
    ],
    'Restricciones y limitaciones':[
      'La ejecución de las técnicas dependientes del Fragmento requiere cálculos mentales. Un error de cálculo puede impedir que una técnica se ejecute correctamente.',
      'El uso excesivo puede sobrecargar el cerebro y provocar agotamiento o pérdida de capacidad de ejecución. La sobrecarga no debe describirse como una penalización menor sin consecuencias.',
      'La regeneración de Kyokkōshin es excepcional, pero no puede sostenerse cuando la energía está completamente agotada. Algunas energías incompatibles se cancelan en vez de combinarse.'
    ],
    'Función dentro del equilibrio universal':[
      'El Fragmento fue concebido para preservar el equilibrio entre fuerzas contrapuestas. Su función no consiste en eliminar de forma absoluta uno de los polos, sino en sostener una relación dinámica entre ellos.',
      'El Fragmento no es un dios adicional. Es una convergencia de poderes y genes divinos cuya función se manifiesta a través de su portador compatible.',
      'La idea de equilibrio también tiene una dimensión ética dentro de la historia: el bien y el mal coexisten, pero la protección de los inocentes constituye un límite que Kyokkōshin no acepta transgredir.'
    ],
    'Su naturaleza y conciencia':[
      'Kinko es una entidad consciente y autónoma, creada junto al Fragmento como administrador y protector. Su papel no equivale al de una herramienta sin voluntad ni al de un asistente que deba obedecer al portador.',
      'Su personalidad se describe como egocéntrica y con inclinación hacia el mal. Puede actuar por interés propio y no tiene la obligación de ayudar a Kyokkōshin.',
      'Kinko retuvo conocimiento para evitar que Kyokkōshin lo superara y para obligarlo a aprender por sí mismo. Esta conducta es una decisión consciente y una fuente de tensión entre ambos.'
    ],
    'Relación con el Fragmento':[
      'Kinko fue creado en relación directa con el Fragmento y comparte con él el propósito de administrar y proteger el sistema de equilibrio. Sin embargo, Kinko posee conciencia propia, mientras que el Fragmento no funciona como una persona independiente.',
      'La relación entre ambos no debe representarse como si Kinko fuera literalmente el Fragmento o su único dueño. Se trata de entidades y funciones relacionadas, pero distintas.',
      'La cooperación de Kinko con Kyokkōshin se encuentra condicionada por el pacto corporal y por la tensión entre autonomía, control y conocimiento reservado.'
    ],
    'Control y autonomía':[
      'El pacto permitió que Kinko y Kyokkōshin compartieran el cuerpo. En una etapa inicial, Kinko traicionó el acuerdo y tomó el control del cuerpo del portador.',
      'Kyokkōshin consiguió recuperar el control y limitó la libertad de Kinko mediante su forma adaptada de gusano cósmico. La restricción limita su margen de actuación, pero no significa que haya perdido todo su poder.',
      'La cooperación posterior conserva desconfianza. El vínculo debe narrarse como una convivencia difícil entre dos voluntades, no como una relación amistosa y obediente.'
    ],
    'Técnicas y capacidades':[
      'Kinko conserva el poder que corresponde a su naturaleza, aunque su libertad de manifestación se encuentra limitada por la forma adoptada y por las condiciones del pacto.',
      'Puede contribuir al uso y almacenamiento de técnicas copiadas, además de manifestarse de distintas maneras, incluida su forma de gusano cósmico. Las capacidades concretas deben enlazarse con sus fichas cuando se hayan descrito.',
      'No se deben asignar multiplicadores, rangos o límites cuantitativos a Kinko sin un valor confirmado por el creador.'
    ],
    'Arsenal y manifestaciones':[
      'Kinko interviene en las manifestaciones del arsenal y creó Deadeye, arma cuya estructura Kyokkōshin todavía no conocía. Este origen diferencia a Deadeye de las armas que Kyokkōshin desarrolla o utiliza por su propia experiencia.',
      'La forma de gusano cósmico es la manifestación que restringe su libertad de movimiento y permite la convivencia dentro del cuerpo compartido.',
      'Otras formas, usos o armas atribuidos a Kinko deben tener un expediente específico antes de mostrarse como propiedades definitivas.'
    ],
    'Su función en el desenlace':[
      'En el desenlace, Kinko permanece sellado junto a Kyokkōshin. La unión conserva el peso de su historia compartida y no borra la traición inicial ni las diferencias que definieron su vínculo.',
      'Kinko felicita a Kyokkōshin al final. El gesto funciona como reconocimiento del resultado y no debe interpretarse automáticamente como arrepentimiento total o transformación moral sin una confirmación adicional.',
      'El archivo debe relacionar este desenlace con el Fragmento, el pacto y la resolución del conflicto con Oblivion.'
    ],
    'Familia':[
      'La familia de Kyokkōshin fue un entorno marcado por abandono, ausencia de afecto y maltrato o negligencia. Estos antecedentes deben exponerse con sobriedad y sin añadir escenas no establecidas.',
      'Kirey Tenka es su hermano y nació con mayor fuerza, recibiendo admiración en contraste con la posición de Kyokkōshin. Esta diferencia forma parte del contexto familiar confirmado.',
      'Los nombres, edades y destinos detallados de otros familiares requieren desarrollo canónico adicional y deben quedar PENDIENTES hasta su confirmación.'
    ],
    'Evolución':[
      'La evolución de Kyokkōshin es tanto técnica como emocional. Su trayectoria pasa de una infancia marcada por la distancia y la falta de afecto a una comprensión más compleja de la justicia, la coexistencia y los vínculos personales.',
      'El dominio de sus capacidades requirió aproximadamente cincuenta años. Los registros sitúan el cien por ciento de dominio alrededor de los setenta años, aunque la cronología completa contiene intervalos que todavía deben ordenarse.',
      'La relación con Dream Catcher contribuye a la recuperación de su dimensión afectiva. El entrenamiento, los acontecimientos y las etapas de poder deben conectarse sin convertir cada porcentaje en una escala comparativa inventada.'
    ],
    'Conflicto con Oblivion':[
      'Oblivion es el antagonista vinculado al caos y a la manipulación de aberraciones. Su conflicto con Kyokkōshin se relaciona con la fractura de la estructura de los dioses, la caída de Sol y la creación de la Abominación.',
      'Exotic Bat intervino para salvar a Kyokkōshin y lo lanzó lejos para que sobreviviera durante el conflicto. Su muerte está relacionada con el enfrentamiento contra Oblivion.',
      'La derrota final de Oblivion destruye su alma. Debe distinguirse de la derrota anterior, que había destruido su cuerpo sin poner fin definitivo a su existencia.'
    ],
    'Legado y desenlace':[
      'La derrota definitiva de Oblivion provoca que las aberraciones desaparezcan y que las energías vuelvan a sincronizarse. El desenlace se vincula así con la restauración del equilibrio.',
      'La historia de Kyokkōshin llega a ser conocida por los dioses y por el mundo. Su legado no se limita a una victoria individual: también transmite una enseñanza sobre el valor de las personas y la capacidad de cambiar el mundo.',
      'El mensaje central sostiene que las apariencias pueden engañar, que alguien que parece feliz puede atravesar dificultades y que el bien y el mal deben coexistir sin que los inocentes sean sacrificados.'
    ],
    'Fundamentos energéticos':[
      'El sistema reconoce energía positiva, negativa, cinética y potencial. Cada categoría cumple una función distinta y debe documentarse por sus condiciones de uso, efectos y límites.',
      'La energía positiva puede sanar y también atacar aberraciones. La energía negativa aparece como una forma común dentro del sistema.',
      'La energía cinética acumula energía mediante movimiento o impactos, mientras la energía potencial concentra energía en un punto para producir destrucción sin contacto directo.',
      'La energía disponible puede recuperarse mediante comida, descanso o la intervención de Kinko. Cuando se agota, la regeneración y el sostenimiento de técnicas pueden quedar comprometidos.'
    ],
    'Mimetismo':[
      'El mimetismo permite copiar poderes relacionados con características genéticas. La copia no debe confundirse con una adquisición automática de dominio absoluto: las habilidades complejas requieren entrenamiento.',
      'Las capacidades copiadas pueden combinarse para generar nuevas manifestaciones. El proceso debe explicarse como una integración de técnicas y condiciones, no como una lista sin reglas.',
      'El Archivo debe registrar qué personaje posee la capacidad original, qué parte puede copiar Kyokkōshin y qué restricciones conserva cada técnica.'
    ],
    'Adaptación':[
      'La adaptación forma parte del sistema de aprendizaje y respuesta de Kyokkōshin. Se relaciona con la comprensión de técnicas y con el ajuste de sus capacidades ante condiciones determinadas.',
      'El sistema contempla ocho esferas de adaptación en los registros previos. Su función exacta, sus estados y sus condiciones particulares requieren una descripción individualizada.',
      'Los parámetros que no estén especificados deben quedar PENDIENTE; el Archivo no asignará velocidades, porcentajes o etapas nuevas por analogía.'
    ],
    'Manipulación espacial y temporal':[
      'Kyokkōshin dispone de capacidades espaciales y temporales. La manipulación espacial está vinculada a la historia de su enfrentamiento con Astraios.',
      'Entre los datos registrados se encuentra una detención temporal de cinco segundos, además de ralentización de zonas y aceleración personal. Los intervalos deben conservarse con precisión.',
      'El sistema no permite alterar conceptos abstractos ni controlar mentes. Esta limitación debe permanecer visible en las fichas técnicas y en las comparaciones.'
    ],
    'Combinación de habilidades':[
      'Kyokkōshin puede combinar habilidades copiadas y otras capacidades para producir nuevas técnicas. Las combinaciones complejas exigen entrenamiento y comprensión de sus componentes.',
      'Algunas energías son incompatibles y se cancelan en vez de fusionarse. Por eso cada combinación necesita una condición documentada y no puede considerarse viable solo porque sus nombres parezcan compatibles.',
      'Las demostraciones del laboratorio son didácticas; no crean automáticamente técnicas canónicas ni asignan resultados definitivos.'
    ],
    'Restricciones y sobrecargas':[
      'Las técnicas vinculadas al Fragmento requieren cálculos mentales. Los errores pueden impedir que una capacidad se ejecute, y el uso excesivo puede sobrecargar el cerebro.',
      'La regeneración no es ilimitada: aunque es excepcional, se ve afectada por el agotamiento energético. La recuperación requiere recursos y descanso según el sistema descrito.',
      'OVERCHARGE se registra como una sobrecarga irreversible. No debe representarse como una mejora gratuita o repetible sin consecuencias.'
    ],
    'Reino Celestial del Crepúsculo y el Equilibrio':[
      'El nombre exacto del dominio es Reino Celestial del Crepúsculo y el Equilibrio. Se trata de un dominio abierto, sin barrera, cuya representación arquitectónica reúne anillos, luz, oscuridad, estructuras mecánicas y símbolos de equilibrio.',
      'La arquitectura descrita incluye tres anillos con doce luces cada uno, una estrella central de ocho puntas, anillos giratorios, suelo de vacío, engranajes, fórmulas, plataformas y relámpagos.',
      'Las esferas blancas y negras están relacionadas con Umbra y Penumbra. El dominio puede beneficiar a aliados y debilitar a enemigos dentro de sus condiciones.',
      'La duración registrada es de tres minutos y catorce segundos y la extensión vigente es de 271 metros. Los 250 metros del dossier anterior se conservan como antecedente histórico, no como medida actual.'
    ],
    'Arquitectura del dominio':[
      'El espacio del dominio se organiza mediante tres anillos principales, cada uno con doce luces, alrededor de una estrella central de ocho puntas. Los anillos giran y estructuran la composición espacial.',
      'El suelo se representa como un vacío con plataformas, engranajes, fórmulas y estructuras geométricas. Los relámpagos y las esferas de polaridad forman parte de la atmósfera visual.',
      'El diseño no debe convertirse en una ilustración genérica de un portal: los elementos mencionados deben conservar su número y relación siempre que se representen como arquitectura canónica.'
    ],
    'Funcionamiento':[
      'El dominio no utiliza una barrera cerrada. Su carácter abierto permite que la expansión y la estructura del espacio se manifiesten sin encerrar el área mediante una pared convencional.',
      'Su influencia incluye el fortalecimiento de aliados y el debilitamiento de enemigos. Las reglas específicas de alcance, selección y efecto deben ampliarse con los datos del creador.',
      'La duración registrada es 3:14. El radio no se fija todavía porque existen dos cifras registradas en notas anteriores y debe resolverse antes de presentarlo como una sola medida.'
    ],
    'Anillos y estructuras':[
      'La composición principal incluye tres anillos con doce luces cada uno. En el centro aparece una estrella de ocho puntas, acompañada por los anillos giratorios.',
      'El suelo de vacío, las plataformas y los engranajes refuerzan la sensación de un espacio mecánico y cosmológico. Las fórmulas y los relámpagos forman parte de la composición visual descrita.',
      'La representación debe respetar la arquitectura establecida y marcar PENDIENTE cualquier geometría adicional no definida.'
    ],
    'Equinox':[
      'Equinox forma parte de la terminología visual y energética relacionada con las esferas y las polaridades del dominio. Su significado exacto y su relación con cada manifestación deben conservarse según la documentación del creador.',
      'Las esferas claras y oscuras se relacionan con Umbra y Penumbra. No deben intercambiarse sus nombres ni atribuirles efectos no descritos.',
      'La interacción completa entre Equinox, Umbra y Penumbra requiere un diagrama explicativo más detallado y permanece parcialmente PENDIENTE.'
    ],
    'Recitos':[
      'El dominio contempla la utilización de Recitos. El registro actual fija un máximo de tres Recitos simultáneos y menciona diez como una cantidad prevista o planificada.',
      'El máximo simultáneo y la cantidad proyectada son datos distintos. La interfaz debe mostrarlos por separado para evitar convertir la cifra planificada en una capacidad ya disponible.',
      'Los nombres, efectos y condiciones de cada Recito deben documentarse individualmente antes de asignarles estadísticas o funciones nuevas.'
    ],
    'Amplificación de Dominio':[
      'Amplificación de Dominio aparece como una técnica vinculada a la estructura del dominio. Su ficha debe relacionar activación, alcance, interacción con el espacio y consecuencias conocidas.',
      'La función exacta y sus condiciones necesitan una descripción canónica adicional. El Archivo no debe completar el mecanismo por analogía con otras obras o sistemas.',
      'El expediente permanece PENDIENTE en los detalles que no hayan sido definidos.'
    ],
    'La caída de Sol':[
      'La historia de Sol está conectada con el conflicto de Oblivion y con la aparición de las aberraciones. La caída de Sol constituye un acontecimiento esencial para entender el desequilibrio del universo.',
      'Sol fue creado por los siete dioses y transmitió rasgos divinos a sus descendientes. La historia posterior debe distinguir la figura de Sol de la herencia genética que dejó.',
      'Los detalles cronológicos y las causas completas de cada fase de la caída necesitan conservarse vinculados al expediente histórico central.'
    ],
    'La historia de Oblivion':[
      'Oblivion está relacionado con el caos y con la manipulación de las aberraciones que surgen de emociones humanas negativas, como miedo, odio y rencor.',
      'Su trayectoria se vincula al quiebre de la estructura de los dioses, la caída de Sol y la creación de la Abominación. Estos sucesos deben conectarse en la cronología sin suponer fechas que no estén confirmadas.',
      'La derrota final destruye su alma y se diferencia de una derrota anterior que había destruido su cuerpo sin eliminar su existencia.'
    ],
    'Consecuencias del desenlace':[
      'Después de la derrota definitiva de Oblivion, las aberraciones desaparecen y las energías vuelven a sincronizarse. El desenlace refleja una restauración del equilibrio universal.',
      'La historia de Kyokkōshin pasa a ser conocida por el mundo y por los dioses. Su legado adquiere una dimensión colectiva y no se limita a la resolución del conflicto personal.',
      'El cierre debe relacionar el destino de Kyokkōshin, Kinko, Dream Catcher, el Fragmento y la restauración del mundo, dejando PENDIENTE cualquier detalle de la secuencia final que todavía no esté resuelto.'
    ]
  });

  const characterExtras = {
    kyokkoshin:[
      'Kyokkōshin es un humano que heredó capacidades de naturaleza divina mediante el Fragmento del Equilibrio. Su condición no lo convierte en uno de los siete dioses primordiales: su identidad y su trayectoria continúan siendo humanas.',
      'Nació en Sanya, en un sector muy pobre de Tokio, y su infancia estuvo marcada por el abandono y la falta de afecto familiar. Esos antecedentes ayudan a comprender su frialdad, su distancia emocional y su forma directa de hablar.',
      'A los quince años despertó sus poderes al defender a un compañero de clase. El suceso tuvo consecuencias graves y casi terminó en su ejecución, hasta que Exotic Bat intervino para salvarlo.',
      'Exotic Bat se convirtió en su mentor y le enseñó una concepción de justicia basada en coexistencia y equilibrio. Su influencia fue tanto técnica como ideológica.',
      'El dominio completo de sus capacidades requirió aproximadamente cincuenta años. Alcanzó el cien por ciento de dominio alrededor de los setenta años y selló el Fragmento, según los hitos registrados.',
      'Su relación con Kinko está marcada por el pacto corporal, una traición inicial y una cooperación posterior atravesada por desconfianza. Kinko conserva autonomía y no debe describirse como un asistente obediente.',
      'Dream Catcher le permitió recuperar y reconocer sus emociones. La relación afectiva forma una parte central de su transformación personal y de la dimensión humana de la historia.',
      'El conflicto con Oblivion culmina en la destrucción de su alma. La historia distingue este resultado de la derrota anterior, que había destruido su cuerpo sin eliminarlo por completo.'
    ],
    kinko:[
      'Kinko fue creado junto al Fragmento como administrador y protector. No es una persona humana y su conciencia conserva intereses propios.',
      'Su nombre debe mostrarse exactamente como 均衡ノ災厄 — Kinkō no Saiyaku. La escritura japonesa y su romanización deben mantenerse consistentes en toda la enciclopedia.',
      'Es egocéntrico, autónomo y tiene inclinación hacia el mal. No está obligado a colaborar con Kyokkōshin y puede reservar información por conveniencia propia.',
      'Su forma original era demasiado grande y adoptó una manifestación de gusano cósmico. Conserva su poder, aunque sus posibilidades de movimiento y actuación quedan restringidas.',
      'El pacto con Kyokkōshin permitió compartir el cuerpo, pero Kinko traicionó inicialmente ese acuerdo y tomó el control. Kyokkōshin logró recuperarlo y limitar su libertad.',
      'La cooperación posterior no elimina la desconfianza ni las diferencias de voluntad. El desenlace los mantiene sellados juntos y contiene un reconocimiento final de Kinko hacia Kyokkōshin.',
      'Los registros lo describen como primer portador del Fragmento y como administrador de su sistema. Su lugar en la sucesión debe mantenerse diferenciado del de Kyokkōshin, segundo portador, y Dream Catcher, tercera portadora.',
      'Kinko puede almacenar técnicas copiadas y conservarlas dentro del repertorio que acompaña al Fragmento. Esa función explica por qué es relevante para la memoria técnica y para la continuidad de las capacidades.',
      'También se registran manifestaciones de cambio de forma y tamaño, así como la posibilidad de convertirse en objetos o instrumentos. Las formas exactas y sus restricciones requieren un catálogo más exhaustivo.',
      'Un informe anterior describe una manifestación corporal separada y comandos electromagnéticos utilizados para dirigirla. Como la versión reciente establece la adaptación a gusano cósmico y una libertad restringida, ese mecanismo anterior se mantiene PENDIENTE de reconciliación.'
    ],
    kirey:[
      'Kirey Tenka es el hermano de Kyokkōshin. El canon indica que nació con mayor fuerza y fue admirado, en contraste con la posición desfavorecida de su hermano.',
      'La ficha de Kirey debe separar los hechos familiares confirmados de su personalidad, motivaciones y trayectoria individual, que requieren un desarrollo más detallado.',
      'Su perfil queda preparado para incorporar retrato, evolución, poderes, relaciones y acontecimientos cuando cada dato se confirme.'
    ],
    'dream-catcher':[
      'Dream Catcher puede materializar sueños, pero el proceso consume energía y puede afectar su movilidad. La facultad está condicionada por la energía disponible.',
      'No puede alterar el destino sin contar con energía suficiente. Su expediente debe conservar esta limitación en todas las explicaciones y ejemplos.',
      'Su sonambulismo puede provocar que otras personas sueñen mientras permanecen despiertas o que se vean sometidas a un control relacionado con el sueño; esta capacidad requiere límites y contexto claros.',
      'La relación con Kyokkōshin le enseña el amor, la confianza y el reconocimiento de las emociones. Su importancia narrativa va más allá de sus poderes.',
      'Los registros previos mencionan un entrenamiento de cinco años, un progreso hasta el veinticinco por ciento y un breve estado de ciento veinte por ciento. Estos valores deben conservarse ligados a su contexto concreto y revisarse antes de usarlos como estadísticas comparativas.'
    ],
    'exotic-bat':[
      'Exotic Bat es un héroe humano y mentor de Kyokkōshin. Su poder se denomina Arrebato y escala en relación con el daño que recibe.',
      'Su carácter es amistoso y expresivo, aunque su presencia puede resultar intimidante. Su diseño se asocia con una capa y una identidad heroica reconocible.',
      'Intervino cuando Kyokkōshin estuvo en peligro después de despertar sus poderes. Lo entrenó y le transmitió una idea de justicia basada en coexistencia.',
      'Durante el conflicto con Oblivion, lanzó a Kyokkōshin lejos del peligro para permitir que sobreviviera. Murió combatiendo al antagonista; la narración debe tratar este acontecimiento sin detalles gráficos.'
    ],
    sol:[
      'Sol es una entidad de apariencia humana creada por los siete dioses con acceso a sus poderes. Su existencia enlaza la cosmología primordial con la historia de la herencia.',
      'Transmitió a sus descendientes un conjunto de siete rasgos divinos. La base genética se describe como ADN humano ordinario con esos rasgos especiales integrados.',
      'Los rasgos pueden despertar durante la pubertad y se debilitan a través de las generaciones. La documentación usa una analogía con la herencia mendeliana para explicar su transmisión.',
      'Su historia y caída forman parte de los acontecimientos centrales relacionados con Oblivion. La cronología de esta etapa debe conectarse con el archivo histórico.'
    ],
    'astra-ios':[
      'Astraios es un dragón cósmico creado por uno de los dioses para intervenir en el universo. Su función incluye devorar galaxias y retirar elementos considerados innecesarios.',
      'Puede adoptar forma humana y posee una capacidad máxima que absorbe energía de agujeros negros y estrellas.',
      'El consumo de energía evita que su intervención provoque un desequilibrio espacial. Su combate con Kyokkōshin contribuyó a que este obtuviera manipulación espacial.'
    ],
    edict:[
      'Edict es la encarnación de la Justicia. Su autoridad se extiende a las entidades divinas y le permite exigir el cumplimiento de reglas.',
      'Puede sancionar dioses, anular poderes y aprehender la existencia de una entidad para someterla a juicio.',
      'La ficha deberá explicar los límites de su autoridad y sus procedimientos únicamente cuando se hayan establecido en el canon.'
    ],
    oblivion:[
      'Oblivion es el antagonista vinculado al caos y al manejo de aberraciones. Su actividad se relaciona con el quiebre de la estructura de los dioses, la caída de Sol y la creación de la Abominación.',
      'Las aberraciones surgen de emociones humanas negativas como miedo, odio y rencor. Esta conexión explica por qué el conflicto de Oblivion afecta tanto al orden cósmico como a la experiencia de los seres vivos.',
      'En una confrontación anterior, la destrucción del cuerpo de Oblivion no eliminó su existencia. En el desenlace definitivo, Kyokkōshin destruyó su alma y puso fin a su permanencia.',
      'Tras la derrota final, las aberraciones desaparecen y las energías del mundo vuelven a sincronizarse. Este resultado constituye una consecuencia central del equilibrio restaurado.'
    ]
  };

  // Expansiones de lore consolidadas desde el dossier previo y las decisiones más recientes.
  // Cada entrada aporta contexto específico; las contradicciones antiguas permanecen etiquetadas.
  Object.assign(canon, {
    'Entrenamiento': [
      'La progresión de Kyokkōshin no fue instantánea. El Fragmento contenía un repertorio extraordinario, pero el cuerpo del portador necesitó un proceso prolongado para tolerar, organizar y ejecutar esa energía.',
      'Los registros sitúan una primera utilización cercana al uno por ciento, acompañada de sobrecalentamiento. Este punto establece que el acceso a una facultad no equivale a controlarla de forma segura o estable.',
      'Después de aproximadamente un año de entrenamiento con su mentor, Kyokkōshin alcanzó cerca del cinco por ciento. El entrenamiento cumplió una función de adaptación, no solamente de aumento de fuerza.',
      'Ascending Duality aparece como un paso posterior de la progresión. Combina energía positiva y negativa con el uso de energía cinética y potencial, distribuyendo la energía a través del cuerpo.',
      'La documentación anterior relaciona esa técnica con un dominio cercano al diez por ciento. El porcentaje describe un hito de desarrollo, no una escala lineal que permita calcular automáticamente cualquier capacidad.',
      'Durante el conflicto relacionado con Oblivion y su mentor, Kyokkōshin alcanzó alrededor del quince por ciento. La secuencia exacta de las acciones de ese enfrentamiento todavía necesita una reconstrucción completa.',
      'La maestría total requirió aproximadamente cincuenta años de desarrollo. El dato muestra la escala temporal del aprendizaje y evita presentar el dominio del Fragmento como una habilidad inmediata.',
      'Alrededor de los setenta años, Kyokkōshin alcanzó el cien por ciento de dominio. En esa fase, el uso de las técnicas copiadas se encontraba mucho más integrado en su respuesta y ya no exigía el mismo esfuerzo consciente.',
      'La progresión debe separar porcentaje de utilización, adaptación corporal, precisión, estabilidad y experiencia. Son dimensiones relacionadas, pero no necesariamente equivalentes.',
      'El entrenamiento también tuvo una dimensión ética. Exotic Bat enseñó a Kyokkōshin a relacionar el poder con la responsabilidad y una concepción de justicia basada en la coexistencia.',
      'El aprendizaje posterior no se reduce a mejorar parámetros físicos. Dream Catcher influye en la dimensión emocional del protagonista y modifica la manera en que comprende a otras personas.',
      'El repertorio de habilidades exige aprendizaje específico. Copiar una técnica no garantiza que el usuario comprenda de inmediato todas sus condiciones ni que pueda ejecutarla con eficiencia perfecta.',
      'La sobrecarga mental forma parte de las restricciones del sistema. El Fragmento requiere cálculos y coordinación; una ejecución incorrecta puede impedir una técnica y el uso excesivo puede causar agotamiento.',
      'La cronología del entrenamiento se conserva por hitos relativos. Las edades, intervalos y acontecimientos que no encajan entre borradores se mantienen bajo revisión y no se ordenan mediante conjeturas.',
      'Las futuras ampliaciones deberán incorporar los ejercicios concretos, condiciones de cada porcentaje y relación precisa entre entrenamiento y técnicas cuando el creador las defina.',
      'Este expediente presenta el entrenamiento como una transformación progresiva: primero tolerar la energía, después aprender a combinarla y finalmente alcanzar un dominio integrado del sistema.'
    ],
    'Dream Catcher': [
      'Dream Catcher ocupa un lugar singular dentro de la sucesión del Fragmento. Su participación no se limita a heredar una capacidad: introduce una forma distinta de actuar sobre la realidad mediante el mundo de los sueños.',
      'Su facultad principal permite que los sueños se vuelvan reales. La materialización está condicionada por la energía disponible y no debe describirse como una capacidad ilimitada para producir cualquier resultado.',
      'El uso de sus poderes tiene un coste energético. Algunas manifestaciones también comprometen su movilidad, por lo que el Archivo debe registrar las consecuencias junto a la descripción de cada aplicación.',
      'No puede cambiar el destino si no dispone de energía suficiente. Esta restricción es una regla esencial y debe aparecer en las fichas, diagramas y retos que expliquen su poder.',
      'El sonambulismo constituye otra manifestación de su sistema onírico. Las notas disponibles lo relacionan con inducir sueños en personas que permanecen despiertas o influir sobre su experiencia consciente.',
      'La extensión exacta del control onírico, las condiciones de activación y las formas de resistencia requieren precisión adicional. Esos detalles deben conservar la marca PENDIENTE hasta disponer de una descripción definitiva.',
      'Como tercera portadora, Dream Catcher puede acceder a un conjunto amplio de técnicas vinculadas al sistema. Sin embargo, la reproducción no equivale a la eficiencia que Kyokkōshin alcanza con su propio dominio.',
      'Los registros indican que necesitó cinco años de entrenamiento para aproximarse al veinticinco por ciento del poder de Kyokkōshin. Este dato debe interpretarse dentro de su contexto específico.',
      'También se registra un estado temporal del ciento veinte por ciento. No representa una condición permanente ni una superioridad estable; fue una superación breve y exigente.',
      'Dream Catcher no puede utilizar el Reino Celestial del Crepúsculo y el Equilibrio. Las otras técnicas que logra reproducir consumen más energía y se ejecutan con menor eficiencia o precisión.',
      'Su relación con Kyokkōshin cambia la dirección emocional del protagonista. Antes de conocerla, él tenía dificultades para comprender y expresar el afecto.',
      'Dream Catcher le enseña formas cotidianas de cercanía, confianza y cariño. Entre los recuerdos registrados se encuentra el aprendizaje de acurrucarse, un gesto sencillo que contrasta con la escala cósmica de la historia.',
      'La relación se convierte en un vínculo de por vida. Su importancia narrativa no depende únicamente de las capacidades que aporta, sino del cambio que produce en la comprensión humana de Kyokkōshin.',
      'El desenlace vigente establece que ambos quedan vinculados al sellado del Fragmento y a una reencarnación conjunta en la que conservan recuerdos y personalidad. El resultado forma parte del canon; los mecanismos específicos del proceso pueden desarrollarse por separado.',
      'Un dossier más antiguo contiene otra versión del desenlace, en la que las conciencias de los portadores desaparecen con la destrucción del Fragmento. Esa versión se conserva como antecedente documental, no como canon actual.',
      'El expediente debe mantener juntas la dimensión energética, las limitaciones, la sucesión y la transformación emocional de Dream Catcher, sin convertir ninguna de ellas en un añadido secundario.'
    ],
    'Manipulación espacial y temporal': [
      'La manipulación espacial y temporal forma parte del conjunto de capacidades que el Fragmento pone a disposición de Kyokkōshin. El Archivo debe separar ambas áreas para que sus efectos no se confundan.',
      'La intervención espacial puede afectar el entorno y la relación entre los objetos y el espacio que ocupan. El dossier anterior menciona una línea imaginaria capaz de dividir el espacio mismo.',
      'Esa división no debe confundirse con un corte físico convencional. La idea registrada consiste en intervenir sobre la estructura espacial, aunque el nombre, el alcance y las condiciones exactas permanecen PENDIENTES.',
      'La manipulación de materia se relaciona con la forma, la masa, la gravedad y las trayectorias. Estas capacidades muestran que el sistema no actúa únicamente sobre la posición de los objetos.',
      'El control temporal comprende ralentización de zonas, aceleración personal y una detención del tiempo registrada con una duración de cinco segundos. La aplicación y sus condiciones específicas deben consultarse por separado.',
      'Las facultades temporales no implican que Kyokkōshin pueda cambiar cualquier acontecimiento sin consecuencia. El material disponible establece límites y no respalda una alteración ilimitada de todo lo existente.',
      'También aparece en el dossier anterior un salto temporal de carácter trascendente utilizado para anticipar acontecimientos y preparar una secuencia de eventos. Su mecánica detallada requiere confirmación.',
      'Despertar se ha asociado en una versión anterior con creación de objetos y control del espacio-tiempo. Como las condiciones exactas no están completamente recuperadas, el apartado mantiene una marca PENDIENTE.',
      'El sistema necesita cálculos mentales para organizar sus ejecuciones. Un error de cálculo puede impedir que una técnica llegue a realizarse de forma correcta.',
      'El exceso de utilización puede producir sobrecarga cerebral o agotamiento. La precisión y la capacidad de sostener una manipulación compleja son parte de sus restricciones.',
      'Las facultades espaciales se conectan con el encuentro y combate contra Astraios, acontecimiento que contribuyó al desarrollo de la manipulación espacial de Kyokkōshin.',
      'La relación entre materia, espacio y tiempo debe representarse en diagramas que distingan qué se modifica: un objeto, su masa, su trayectoria, la geometría del espacio o el flujo temporal.',
      'No se ha establecido que Kyokkōshin pueda alterar conceptos abstractos ni controlar mentes. Esta limitación debe aparecer en el catálogo y evitar interpretaciones que conviertan el sistema en omnipotencia irrestricta.',
      'Los parámetros cuantitativos de la mayoría de las aplicaciones no están definidos. No deben inventarse distancias, velocidades, radios o duraciones para que una gráfica parezca completa.',
      'Los diagramas interactivos podrán ofrecer ejemplos visuales, pero deberán identificarse como explicaciones conceptuales cuando no representen una técnica canónica concreta.',
      'La ficha se considera completa únicamente cuando cada técnica tenga nombre, activación, alcance, duración, coste, condiciones y contramedidas confirmadas por el creador.'
    ],
    'Fundamentos energéticos': [
      'El sistema energético del Fragmento reúne distintas formas de energía que cumplen funciones diferenciadas. Su estudio requiere registrar origen, acumulación, distribución, conversión y agotamiento.',
      'La energía positiva puede participar en la regeneración y en ataques contra las aberraciones. Su uso no debe reducirse a una función exclusivamente curativa.',
      'La energía negativa aparece como una forma común del sistema. Su interacción con otras polaridades depende de la compatibilidad entre capacidades.',
      'La energía cinética se acumula mediante movimiento e impactos. Su documentación debe explicar la relación entre movimiento, transferencia y almacenamiento sin asignar valores cuantitativos no confirmados.',
      'La energía potencial concentra energía en un punto y puede producir efectos sin contacto directo. Su representación debe distinguir la concentración de energía de la acumulación por movimiento.',
      'La energía positiva y la negativa pueden combinarse dentro de Ascending Duality. La combinación permite ordenar polaridades que, utilizadas separadamente, cumplen funciones diferentes.',
      'La energía cinética y potencial intervienen en esa organización. La técnica utiliza su distribución corporal como parte del proceso de adaptación del portador.',
      'No todas las capacidades son compatibles entre sí. Algunas interacciones producen cancelación, por lo que el catálogo debe registrar condiciones de compatibilidad en lugar de suponer una combinación universal.',
      'El Fragmento exige cálculos para ejecutar técnicas. La operación mental es parte integral del sistema y puede convertirse en un factor limitante cuando las capacidades son complejas.',
      'Los errores de cálculo pueden impedir la ejecución. La documentación deberá distinguir un fallo de activación, una falta de energía y una incompatibilidad, pues son causas diferentes.',
      'El uso excesivo puede sobrecargar el cerebro y provocar agotamiento. La energía disponible y la capacidad del usuario para administrarla son dimensiones distintas.',
      'La regeneración de Kyokkōshin es excepcional, pero no puede sostenerse cuando la energía se agota por completo. El Archivo debe conservar esta limitación en los expedientes de recuperación.',
      'La recuperación de energía puede relacionarse con alimentación, descanso y la intervención de Kinko. Las condiciones exactas de cada vía deben desarrollarse sin inventar tiempos de recuperación.',
      'El laboratorio energético representa estos principios mediante controles didácticos. Los resultados visuales son simulaciones conceptuales y no mediciones físicas ni estadísticas canónicas.',
      'Las fichas deben relacionar cada tipo de energía con técnicas, armas, estados y personajes. Así se evita presentar el sistema como una lista desconectada de nombres.',
      'El principio rector es describir tanto la capacidad como su límite. El equilibrio del sistema depende de restricciones reales y no de una sucesión ilimitada de efectos.'
    ],
    'Mimetismo': [
      'El Mimetismo permite incorporar capacidades genéticas o técnicas procedentes de otros usuarios. Dentro del Fragmento, esta función conecta la historia de los portadores con la acumulación del repertorio.',
      'Copiar una técnica no significa que el nuevo usuario la domine de inmediato. Las habilidades complejas requieren aprendizaje, adaptación y comprensión de su funcionamiento.',
      'Las técnicas copiadas pueden almacenarse mediante Kinko, que actúa como depósito vinculado al repertorio del Fragmento. Esta función hace que Kinko sea parte estructural del sistema y no un simple acompañante.',
      'La sucesión de portadores está relacionada con una acumulación de experiencia y facultades. La relación exacta entre Mimetismo, sucesión y transmisión debe explicarse con precisión en cada registro.',
      'Un dossier anterior menciona una condición extrema para obtener capacidades de otros usuarios. Como las reglas completas de transferencia se han revisado en conversaciones posteriores, esa condición específica permanece PENDIENTE de confirmación.',
      'La compatibilidad importa. Algunas facultades pueden cancelarse cuando sus naturalezas no permiten una combinación estable.',
      'La eficiencia también varía entre portadores. Dream Catcher puede reproducir gran parte de las técnicas de Kyokkōshin, pero necesita más energía y no alcanza la misma precisión.',
      'El Reino Celestial del Crepúsculo y el Equilibrio constituye una excepción para Dream Catcher: el canon indica que no puede utilizarlo. La limitación debe permanecer visible cuando se comparan sus capacidades.',
      'El sistema de copia necesita registrar al menos el usuario de origen, la técnica, la categoría, las condiciones conocidas y el personaje que puede ejecutarla.',
      'Las técnicas copiadas pueden combinarse para producir nuevas aplicaciones. La combinación no autoriza a atribuir resultados que no hayan sido definidos en el canon.',
      'Los cálculos del Fragmento intervienen en la ejecución. La complejidad de una técnica puede exigir un mayor esfuerzo de procesamiento y aumentar el riesgo de error.',
      'Kinko conserva técnicas en su repertorio y puede manifestarse como interfaz o depósito. La forma concreta en que permite seleccionar cada capacidad requiere una ficha técnica propia.',
      'El árbol de Mimetismo representará las relaciones entre técnica original, técnica almacenada, adaptación y combinación derivada.',
      'Las estadísticas del catálogo deben limitarse a información documentada. Si no se conoce el coste, la duración o el alcance de una técnica, el campo llevará el sello PENDIENTE.',
      'El Archivo debe evitar duplicar técnicas. Cada capacidad tendrá una entrada central y referencias desde los personajes o armas que la utilicen.',
      'Mimetismo es, por tanto, tanto una capacidad como un mecanismo de continuidad histórica. Su registro conecta poder, memoria, sucesión y autonomía de Kinko.'
    ],
    'Reino Celestial del Crepúsculo y el Equilibrio': [
      'El Reino Celestial del Crepúsculo y el Equilibrio es el dominio característico de Kyokkōshin. Su identidad se expresa mediante una expansión abierta, sin una barrera convencional que encierre a los objetivos.',
      'La estética central combina blanco y negro, geometría, engranajes, fórmulas, plataformas y un vacío oscuro. El contraste representa el principio de coexistencia de fuerzas opuestas.',
      'La estructura principal contiene tres anillos gigantes y puntiagudos alrededor de una estrella central. El diseño debe mostrar sus proporciones y relaciones espaciales con claridad.',
      'La estrella central se describe con ocho puntas y una presencia luminosa dominante. La esfera central blanca fue comparada en el dossier previo con una estrella de neutrones.',
      'El suelo se representa como un vórtice o vacío oscuro. Las plataformas y los elementos suspendidos convierten el interior del dominio en una estructura espacial, no en un escenario plano.',
      'Los anillos contienen doce luces cada uno según la descripción más reciente. La animación puede mostrar rotación independiente y sincronización con el núcleo central.',
      'El entorno incorpora engranajes, fórmulas, relámpagos y estructuras geométricas. Cada recurso visual deberá corresponder a una función explicativa o a una propiedad reconocida del dominio.',
      'La expansión se considera abierta y sin barrera convencional. No debe representarse como una cúpula cerrada si ello contradice su funcionamiento registrado.',
      'La extensión vigente es de 271 metros. La cifra de 250 metros aparece en un dossier anterior y se conserva únicamente como antecedente histórico.',
      'La duración registrada es de tres minutos y catorce segundos. El valor debe conservarse como dato definido, sin redondearlo a tres minutos.',
      'El dominio contiene esferas asociadas a capacidades copiadas y a las fuerzas de Umbra y Penumbra. La función exacta de cada esfera debe explicarse en su expediente correspondiente.',
      'El sistema contempla un máximo de tres Recitos simultáneos, mientras que diez aparece como cantidad prevista. La interfaz debe distinguir capacidad actual y objetivo futuro.',
      'El dominio puede potenciar aliados y debilitar enemigos. La intensidad exacta y las condiciones de aplicación deben vincularse con las reglas canónicas de Amplificación de Dominio.',
      'La amplificación vigente se registra con un factor de 1,5 veces. Un dossier anterior describe esferas con una amplificación triple; esa cifra se conserva como versión histórica no vigente.',
      'OVERCHARGE aparece relacionado con sobrecarga y consecuencias graves para el dominio. La secuencia exacta de activación, duración y colapso requiere una documentación adicional.',
      'La representación final debe permitir explorar el plano, sus anillos, luces, esfera central, plataformas y relaciones entre Recitos. Los modelos tridimensionales avanzados se etiquetan PENDIENTE hasta estar disponibles.'
    ],
    'La caída de Sol': [
      'Sol conecta la cosmología primordial con la historia de la herencia divina. Fue creado por los siete dioses y recibió una relación singular con sus siete poderes.',
      'Su base biológica se describe como humana, con siete rasgos divinos incorporados. La distinción es importante: la herencia no convierte automáticamente a cada descendiente en una entidad divina completa.',
      'Sol transmitió esos rasgos a sus descendientes. La manifestación puede producirse durante la pubertad, de acuerdo con la información establecida sobre los despertares hereditarios.',
      'Los rasgos se debilitan a través de las generaciones. Esta pérdida progresiva permite explicar por qué los poderes heredados no aparecen con la misma intensidad en todos los descendientes.',
      'La explicación del sistema utiliza una analogía con la herencia mendeliana. La enciclopedia debe presentar esa analogía como marco explicativo del canon, no como una demostración de genética real.',
      'La historia de Sol se relaciona con el conflicto que provoca Oblivion. La caída no es un hecho aislado: forma parte de un cambio mayor en la estructura del orden divino.',
      'La documentación menciona un quiebre de la estructura de los dioses y la creación de la Abominación. Estos acontecimientos deben aparecer como expedientes enlazados y no como hechos desconectados.',
      'La relación exacta entre cada fase de la caída, la intervención de Oblivion y la aparición de las aberraciones requiere una cronología detallada.',
      'La historia de Sol también está conectada con Edict, la encarnación de la Justicia, y con las reglas que pueden aplicarse incluso a entidades divinas.',
      'El Archivo debe diferenciar los rasgos heredados, los poderes originales de Sol y las facultades que aparecen por otros mecanismos, como el Fragmento del Equilibrio.',
      'La historia de los descendientes debe registrarse mediante árboles familiares y fichas individuales cuando se disponga de nombres y vínculos confirmados.',
      'La cronología histórica debe evitar fechas inventadas. Los acontecimientos cuyo orden general se conoce, pero cuyo intervalo exacto falta, se representarán como periodos relativos.',
      'La pérdida o supresión de registros sobre la historia de Sol constituye un asunto documental importante. Los archivos correspondientes deben señalar el origen de la información y el estado de cada fuente.',
      'Las ilustraciones y diagramas pueden representar la transmisión de los siete rasgos mediante generaciones, siempre indicando que se trata de un esquema narrativo.',
      'La caída de Sol es uno de los puentes principales entre cosmología, genética ficticia, organizaciones y antagonismo.',
      'El expediente permanecerá abierto para incorporar las causas exactas, personajes secundarios, secuencia histórica y consecuencias específicas que el creador termine de definir.'
    ],
    'Consecuencias del desenlace': [
      'La derrota definitiva de Oblivion marca el cierre del conflicto central. A diferencia de una derrota anterior que afectó su cuerpo, el desenlace final destruye su alma.',
      'Tras la derrota, las aberraciones desaparecen. La historia conecta este resultado con la restauración del equilibrio y con la sincronización de las energías del mundo.',
      'El final no se limita a la victoria sobre un antagonista. También resuelve la alteración que había afectado a la estructura divina y a la existencia de las aberraciones.',
      'Kyokkōshin alcanza los acontecimientos finales después de una trayectoria de desarrollo prolongado. La edad registrada en el desenlace es de 216 años, aunque algunos intervalos históricos siguen requiriendo revisión.',
      'La relación entre el protagonista y el Fragmento cambia al llegar al desenlace. Las notas recientes establecen que el Fragmento queda sellado en lugar de tratar su destrucción como el cierre canónico actual.',
      'Kyokkōshin y Dream Catcher quedan vinculados a una reencarnación conjunta según el relato más reciente. Conservan recuerdos y personalidad, aspecto que debe tratarse como una continuidad importante.',
      'Kinko permanece ligado al desenlace. La versión reciente indica que queda sellado junto a Kyokkōshin y llega a reconocer su logro.',
      'Un dossier de fecha anterior describía la destrucción del Fragmento y la desaparición de las conciencias de los portadores. Esa versión no coincide con el desenlace vigente y se conserva únicamente como antecedente histórico descartado por la decisión posterior del creador.',
      'La enciclopedia debe evitar mezclar ambas versiones en una misma secuencia. El texto principal se basa en la versión más reciente y la nota anterior aparece únicamente en el registro de continuidad.',
      'El legado de Kyokkōshin se vuelve conocido por el mundo y por los dioses. La historia deja de ser un expediente secreto limitado a quienes participaron directamente.',
      'El mensaje final reúne memoria, responsabilidad, afecto y equilibrio. Las apariencias no siempre revelan el estado interior de una persona, y una sola decisión puede alterar el rumbo de muchos otros.',
      'El equilibrio no equivale a eliminar todo conflicto ni a permitir que el daño recaiga sobre inocentes. Kyokkōshin comprende la coexistencia de fuerzas opuestas sin renunciar a la protección de quienes no pueden defenderse.',
      'Dream Catcher aporta una dimensión afectiva decisiva al legado. Su presencia demuestra que el desarrollo del protagonista no puede medirse únicamente mediante técnicas o porcentajes.',
      'La memoria mantiene un lugar central en el cierre. La frase «El alma no muere si no es olvidada» expresa la continuidad simbólica de quienes influyeron en la historia.',
      'Los detalles exactos de las condiciones del sellado, el proceso de reencarnación y el destino de cada vínculo todavía deben completarse en el expediente final.',
      'El desenlace debe leerse como una conclusión cosmológica, histórica y emocional. El Archivo mantendrá las cuestiones abiertas claramente marcadas hasta que el creador confirme su formulación definitiva.'
    ]
  });

  Object.assign(canon, {
    'La historia de Oblivion': [
      'Oblivion es el antagonista central asociado al caos y a la manipulación de aberraciones. Su intervención altera tanto la historia de los personajes como la estructura del orden cósmico.',
      'Las aberraciones se originan en emociones humanas negativas, entre ellas miedo, odio y rencor. Oblivion puede manipularlas y convertirlas en una amenaza que excede un conflicto individual.',
      'Su trayectoria está conectada con el quiebre de la estructura de los dioses, la caída de Sol y la creación de la Abominación. Estos acontecimientos deben ser tratados como una red histórica relacionada.',
      'Una derrota anterior de Oblivion destruyó su cuerpo, pero no terminó con su existencia. La diferencia entre destruir un cuerpo y destruir su alma es importante para comprender el desenlace.',
      'El dossier anterior sitúa un regreso de Oblivion aproximadamente doscientos años después de aquella derrota. El intervalo exacto debe mantenerse como referencia aproximada y no como fecha absoluta.',
      'En ese regreso, Oblivion logra controlar a Kyokkōshin y lo conduce a provocar una masacre. El Archivo registra la consecuencia narrativa sin describirla de forma gráfica.',
      'Ese episodio provoca una crisis ideológica en Kyokkōshin. El protagonista cuestiona la responsabilidad de proteger a quienes pueden convertirse posteriormente en una amenaza para otros.',
      'La pregunta que deja el conflicto no se resuelve mediante una respuesta sencilla. La historia examina cómo ejercer justicia sin perder de vista la dignidad y la seguridad de quienes no son responsables.',
      'Durante el enfrentamiento final participan Kyokkōshin, Dream Catcher, otros discípulos y Oblivion. La distribución precisa de fases, acciones y técnicas aún requiere una reconstrucción completa.',
      'La energía positiva de Kyokkōshin aparece como una herramienta capaz de desarmar progresivamente las defensas de Oblivion. El detalle de cada intercambio debe permanecer vinculado al relato original.',
      'Dream Catcher utiliza OVERCHARGE en el conflicto final según el dossier previo. Las condiciones exactas de ese uso y sus consecuencias quedan PENDIENTES de una explicación canónica ampliada.',
      'El desenlace incluye un instante de arrepentimiento en Oblivion, pero no una reconciliación completa. El reconocimiento momentáneo no borra las consecuencias de sus decisiones.',
      'Kyokkōshin expresa el resentimiento que conserva por todo lo que Oblivion destruyó. La escena debe documentarse como cierre emocional y no reducirse a una estadística de combate.',
      'La derrota definitiva destruye el alma de Oblivion. Esta condición diferencia el desenlace final de la derrota anterior y cierra su capacidad de regresar en la historia conocida.',
      'Tras su caída, las aberraciones desaparecen y las energías del mundo vuelven a sincronizarse. El acontecimiento se conecta con la restauración del equilibrio universal.',
      'La cronología de Oblivion mantiene algunos intervalos sin resolver. Las edades de Kyokkōshin, el regreso del antagonista y los periodos de entrenamiento deben reconciliarse antes de fijar fechas exactas.'
    ],
    'Filosofía del arsenal': [
      'El arsenal de Kyokkōshin reúne armas de naturaleza y función diferentes. Su propósito no es presentar una colección de objetos intercambiables, sino un repertorio de herramientas con propiedades y relaciones específicas.',
      'La espada es el arma favorita de Kyokkōshin y destaca por su versatilidad. Su importancia visual y narrativa debe reflejarse en el expediente principal del arsenal.',
      'La lanza posee un valor sentimental por su relación con Exotic Bat. Esa conexión debe conservarse incluso cuando la ficha técnica de la propia arma siga incompleta.',
      'El repertorio general incluye espadas, lanzas, martillos, dagas, guadañas, cadenas, escudos y Deadeye. La lista sirve como índice, no como afirmación de que todas las armas tengan parámetros completos.',
      'Deadeye fue creado por Kinko debido a que Kyokkōshin no conocía la estructura necesaria para construirlo. Kinko puede utilizarlo con un nivel de dominio superior según las notas registradas.',
      'El arsenal se conecta con la materialización y la gestión de energía. Las capacidades de cada arma deben documentarse junto a la reserva que las sostiene y las condiciones de creación.',
      'Un dossier anterior indica que crear varias armas divide la energía disponible entre ellas. También señala que una reserva agotada puede provocar la destrucción del arma.',
      'Ese mismo informe menciona que transferir energía entre armas no es una solución segura y puede destruir el arma involucrada. Esta regla queda registrada como antecedente de dossier y requiere confirmación final.',
      'La creación repetida puede fatigar a Kyokkōshin y exigir descanso antes de producir nuevas armas. El tiempo y la cantidad máxima no están fijados en el registro actual.',
      'La resistencia extraordinaria de un arma frente a ataques externos no debe confundirse con una reserva energética infinita. La sostenibilidad interna puede ser el verdadero límite del sistema.',
      'Cada ficha debe registrar origen, forma, materialización, usuario, capacidades, costes, técnicas relacionadas, limitaciones y evolución.',
      'Las armas pueden tener funciones especiales que no se reducen a fuerza física. Algunas notas vinculan el arsenal con efectos sobre el alma, la desactivación de técnicas o cortes de escala extraordinaria.',
      'Los nombres Filo del Equilibrio y Martillo Infinito aparecen en el dossier anterior. No se incorporan como denominaciones oficiales hasta que el creador confirme que siguen vigentes.',
      'El comparador del arsenal deberá mostrar diferencias entre armas sin asignar valores numéricos no documentados. La ausencia de una cifra se mantiene como PENDIENTE.',
      'Las representaciones visuales y modelos interactivos deben corresponder al diseño que el creador haya establecido. Los modelos provisionales deben identificarse como conceptuales.',
      'El arsenal se considera documentado cuando cada arma cuenta con una descripción canónica, procedencia, funcionamiento, límites y recursos visuales adecuados.'
    ],
    'Espadas': [
      'La espada es el arma favorita de Kyokkōshin y una de las piezas más versátiles del repertorio. Su ficha debe distinguir la forma general de las propiedades que solo pertenezcan a una espada específica.',
      'La espada se relaciona con el estilo de combate y con la capacidad de utilizar técnicas del repertorio. Su importancia no depende exclusivamente de la potencia del impacto.',
      'El dossier antiguo utiliza la denominación Filo del Equilibrio para una espada que afecta directamente al alma. Ese nombre se conserva como antecedente, pero requiere confirmación como título vigente.',
      'En el registro previo, el Filo del Equilibrio ignora la resistencia convencional y puede producir cortes de escala mundial. Estos efectos no se atribuyen automáticamente a todas las espadas del arsenal.',
      'La diferencia entre una espada ordinaria materializada y una pieza con propiedad específica sobre el alma debe quedar explícita en el catálogo.',
      'La espada también está conectada con la historia del conflicto final contra Oblivion. Los detalles técnicos y el orden exacto de las técnicas empleadas deberán completarse con el relato del creador.',
      'La ficha necesita un modelo visual fiel al diseño definitivo, vistas de sus componentes y una explicación de su materialización.',
      'Las condiciones de activación, reservas energéticas, resistencia, límites y técnicas asociadas permanecen PENDIENTES cuando no estén descritas en una fuente canónica reciente.'
    ],
    'Lanzas': [
      'La lanza forma parte del repertorio de armas de Kyokkōshin. Su relevancia narrativa incluye un valor sentimental relacionado con Exotic Bat.',
      'La conexión con el mentor debe conservarse en la ficha, ya que explica por qué esta arma tiene un lugar distinto de otras piezas del arsenal.',
      'El funcionamiento técnico de la lanza no debe deducirse solamente de su forma. La longitud, alcance, materialización y técnicas asociadas necesitan datos propios.',
      'La enciclopedia debe permitir asociar a la lanza ilustraciones, variantes, documentos y momentos históricos.',
      'Las capacidades específicas y los parámetros de energía de esta arma todavía requieren desarrollo canónico y deben llevar el sello PENDIENTE.'
    ],
    'Martillos': [
      'Los martillos integran el arsenal documentado de Kyokkōshin. Deben distinguirse de las armas de filo porque su identidad se relaciona con impacto, masa y presión.',
      'Un dossier anterior menciona el nombre Martillo Infinito para un mazo cuya presión podría destruir un planeta. La denominación y esa propiedad se conservan como antecedente pendiente de validar.',
      'El texto no debe atribuir el poder del Martillo Infinito a todos los martillos ni convertir una descripción anterior en una regla universal.',
      'Las reservas de energía, la fatiga por creación de armas y las condiciones de sostenimiento aparecen en el dossier previo como límites del arsenal.',
      'La ficha definitiva necesita una representación visual, la forma del arma, su modo de materialización, su escala y las condiciones exactas de uso.',
      'Mientras falten esos detalles, el catálogo presentará el martillo como parte confirmada del arsenal general y los efectos extraordinarios como PENDIENTES.'
    ],
    'Deadeye': [
      'Deadeye es un arma de tipo rifle o francotirador dentro del arsenal de Kyokkōshin. Su particularidad es que fue creada por Kinko.',
      'La razón registrada para esa creación es que Kyokkōshin no conocía la estructura necesaria para materializarla por sí mismo. El episodio muestra una diferencia de conocimiento técnico entre ambos.',
      'Kinko puede utilizar Deadeye con un dominio superior, de acuerdo con los registros narrativos disponibles.',
      'La ficha debe documentar la estructura del arma, su funcionamiento ficticio, las capacidades que el canon le atribuye y las condiciones de materialización.',
      'El alcance, precisión, munición, coste energético y limitaciones concretas no están suficientemente definidos. Estos campos permanecen PENDIENTES.'
    ]
  });


  /*
   * Desarrollo de lectura extensa:
   * conserva literalmente el párrafo base y añade contexto editorial específico.
   * La extensión es una referencia visual aproximada (el número de renglones
   * depende del ancho de pantalla y de la tipografía elegida).
   */
  const longformLenses = [
    (t,b)=>`La delimitación de «${t}» exige precisar qué pertenece a este tema y qué debe permanecer en expedientes vecinos. Esta separación evita que una descripción general se convierta en una explicación universal o que una característica propia de un caso se atribuya a todos los demás.`,
    (t,b)=>`Dentro de «${b}», este asunto se lee como una pieza de una secuencia mayor. Su contexto no se agota en el capítulo inmediato: debe permitir entender qué antecedentes necesita el lector, qué cuestiones prepara para apartados posteriores y cuáles son sus conexiones documentales sin convertir la proximidad temática en causalidad.`,
    (t,b)=>`La base documental debe organizarse por procedencia, fecha, autoría y grado de confirmación. Cuando existan testimonios diferentes, cada uno conservará su identidad y su alcance; la comparación podrá mostrar coincidencias, divergencias y silencios, pero no resolverá una discrepancia mediante una conjetura presentada como dato.`,
    (t,b)=>`La función de este registro es ofrecer una referencia estable para la consulta y la investigación. Una entrada bien desarrollada debe permitir localizar términos, reconocer sus límites, recuperar sus vínculos y volver a la lectura principal sin obligar al usuario a reconstruir por sí solo el contexto disperso en otros documentos.`,
    (t,b)=>`El marco interpretativo debe distinguir la descripción del fenómeno, la explicación que propone el Archivo y las lecturas culturales o filosóficas que puedan surgir alrededor de él. Es posible que distintas civilizaciones otorguen sentidos diferentes a un mismo acontecimiento; esas perspectivas pueden coexistir sin modificar el hecho histórico que cada fuente permita sostener.`,
    (t,b)=>`La referencia al equilibrio funciona como principio de lectura del universo, pero no autoriza a atribuir a «${t}» una función energética, moral o cosmológica que no haya sido establecida. El análisis debe explicar las relaciones demostrables y mantener abiertas las preguntas cuya respuesta dependa de una decisión posterior del creador.`,
    (t,b)=>`Para facilitar su consulta, la información debe distribuirse en componentes reconocibles: antecedentes, definición, estructura, funcionamiento, condiciones, consecuencias, relaciones y registro histórico. La organización puede adaptarse a la naturaleza del tema, de modo que una entidad, un fenómeno natural y una institución no tengan que utilizar una plantilla idéntica.`,
    (t,b)=>`La explicación de su funcionamiento debe avanzar desde los elementos conocidos hacia las interacciones documentadas. Cada etapa necesita indicar qué información la respalda, qué condiciones la hacen válida y qué elementos todavía requieren investigación. Si el asunto admite un esquema, el diagrama deberá representar la misma secuencia que el texto y no añadir conexiones decorativas.`,
    (t,b)=>`Los límites no son un apéndice secundario: determinan el alcance real de cualquier afirmación. Por ello, las restricciones conocidas, las excepciones confirmadas y los parámetros no establecidos se mostrarán por separado. La ausencia de un dato no equivale a libertad para completarlo mediante analogías con otros personajes, lugares o capacidades.`,
    (t,b)=>`Las conexiones deben establecerse por una relación identificable, como dependencia, antecedente, derivación, participación, parentesco, influencia cultural o referencia. El Archivo explicará el tipo de vínculo y permitirá recorrerlo en ambos sentidos cuando corresponda; una coincidencia de palabras, por sí sola, no bastará para afirmar una relación dentro del canon.`,
    (t,b)=>`La lectura histórica debe situar el asunto en una secuencia temporal comprensible. Cuando solo se conozca el orden relativo, se conservará ese orden sin fabricar fechas exactas; cuando existan versiones de épocas diferentes, el expediente explicará cuál es la referencia vigente y qué versiones anteriores se conservan únicamente como registro histórico.`,
    (t,b)=>`La representación visual debe cumplir una función documental: ubicar componentes, explicar escalas, mostrar comparaciones o resumir relaciones que el texto desarrolla con mayor profundidad. Las ilustraciones conceptuales se identificarán como tales, y los modelos científicos o anatómicos necesitarán fuentes y referencias propias para no confundirse con elementos ficticios del universo.`,
    (t,b)=>`Las referencias cruzadas deben conducir a documentos existentes y aportar una razón de consulta. El lector podrá pasar desde este artículo a un personaje, una región, una institución, una técnica o un acontecimiento y comprender por qué se relacionan. Las referencias todavía no resueltas quedarán marcadas como pendientes en lugar de convertirse en enlaces vacíos.`,
    (t,b)=>`El estado editorial expresa el nivel de confirmación del registro, no su importancia narrativa. Una materia marcada como pendiente puede contener antecedentes sólidos y preguntas abiertas; una entrada confirmada también puede reservar campos específicos para detalles que aún no se han definido. Cada afirmación conservará su propio alcance y procedencia.`,
    (t,b)=>`La ampliación futura deberá comenzar por las preguntas que realmente pueden cambiar la comprensión del tema. Se priorizarán las lagunas que afectan a la cronología, las relaciones, las condiciones o la interpretación general; los detalles ornamentales solo se incorporarán cuando aporten contexto y no desplacen la información necesaria.`,
    (t,b)=>`La síntesis no debe reducir el asunto a una frase que borre sus matices. Debe reunir la definición, el contexto y las relaciones principales, mostrar qué parte está establecida y dejar una ruta clara hacia las cuestiones abiertas. De ese modo, la entrada puede ser útil tanto para una lectura autónoma como para una investigación especializada.`,
    (t,b)=>`Las preguntas de investigación permiten convertir la lectura en un proceso ordenado. Cada una debe señalar qué información hace falta, qué fuente podría resolverla y qué otros expedientes se verían afectados por la respuesta. Cuando una pregunta quede resuelta, su respuesta se añadirá al texto y su historial conservará el camino seguido.`,
    (t,b)=>`La continuidad exige proteger la escritura de los nombres propios, las denominaciones vigentes y las decisiones más recientes. Si un documento histórico conserva una forma anterior, se citará como antecedente y no sustituirá silenciosamente la versión actual. Las ampliaciones nuevas deberán integrarse sin borrar la procedencia de los datos que ya estaban registrados.`
  ];

  function expandLongParagraph(base, subject, context, sectionTitle, index) {
    const topic = String(subject?.title || subject?.name || sectionTitle || 'este registro');
    const bookName = String(context?.name || context?.subtitle || 'el Archivo del Equilibrio');
    const brief = String(subject?.brief || subject?.description || subject?.subtitle || `El expediente de ${topic} reúne información contextual y documental.`);
    const objective = String(subject?.objective || subject?.role || `Organizar el conocimiento disponible sobre ${topic} y sus relaciones.`);
    const questions = Array.isArray(subject?.questions) ? subject.questions : [];
    const tags = Array.isArray(subject?.tags) ? subject.tags : [];
    const question = questions.length ? questions[index % questions.length] : `¿Qué información adicional permite comprender ${topic} sin alterar los datos establecidos?`;
    const tagLine = tags.length ? tags.slice(0,4).join(', ') : 'contexto, procedencia, continuidad y referencias';
    const lens = longformLenses[index % longformLenses.length](topic, bookName);
    const additions = [
      lens,
      `El resumen documental de esta entrada establece el punto de partida: ${brief} El objetivo editorial consiste en ${objective.toLowerCase()} Por ello, el desarrollo debe pasar de la definición general a los componentes particulares, explicando qué datos están respaldados y cuáles necesitan una investigación adicional.`,
      `La consulta se organiza mediante las etiquetas ${tagLine}, que facilitan la búsqueda y la comparación sin convertirse por sí mismas en pruebas de causalidad o dependencia. Una pregunta que guía esta sección es «${question}»; su respuesta deberá conservar procedencia y contexto antes de incorporarse como información confirmada.`,
      `La lectura debe poder comprenderse sin depender de imágenes, animaciones ni ventanas auxiliares. Los diagramas ampliarán la explicación, pero no añadirán relaciones no documentadas; las hipótesis conservarán su categoría y las nuevas propuestas requerirán revisión explícita antes de pasar al canon. La actualización de esta entrada deberá preservar versiones anteriores, revisar sus referencias dependientes y mantener la continuidad con el resto del Archivo.`
    ];
    return [String(base || '').trim(), ...additions].filter(Boolean).join(' ');
  }

  const proposedAppendices = {
    'b1-c6': {
      title: 'Propuesta de nomenclatura celeste',
      paragraphs: [
        'Como ampliación de la cartografía astronómica se propone utilizar Auralis como denominación candidata de una estrella central de referencia. Este nombre debe mantenerse claramente separado del personaje Sol: la coincidencia de una función luminosa o de una asociación simbólica no establece identidad, parentesco ni equivalencia entre ambos. La propuesta imagina que Auralis pueda servir como punto de orientación para una cartografía estelar usada por distintas culturas, aunque su posición, naturaleza física y relación con otros cuerpos todavía necesitan aprobación expresa.',
        'Atheria se propone como nombre de un mundo habitable cuya geografía podría servir de escenario para el desarrollo de civilizaciones, ecosistemas y tradiciones propias. Luneth se reserva como nombre candidato de una luna principal asociada a ese entorno, mientras Naevora aparece como denominación propuesta para un gran océano. La posible relación orbital y geográfica entre estos elementos es una idea de construcción narrativa y no una propiedad confirmada; deberá establecerse más adelante si comparten un mismo sistema, qué regiones habitan sus sociedades y qué condiciones ambientales distinguen a cada lugar.',
        'Asterel se propone como nombre de una constelación y Nebrialis como denominación de una nebulosa o región interestelar. Sus entradas podrán contener mapas, observaciones, representaciones artísticas y registros de las culturas que las estudien. La nomenclatura seguirá un criterio de pronunciación y etimología documentables: cada cultura podrá conservar variantes lingüísticas, pero el Archivo tendrá una forma de referencia estable para facilitar la búsqueda y evitar que una denominación regional se confunda con un nombre astronómico aprobado.',
        'Los nombres Vaeris y Elun se conservan como ejemplos de la sonoridad breve y elegante que el creador prefiere para otros cuerpos celestes; no se les asigna todavía un planeta, luna o región concreta. La propuesta de cartografía incluye un registro de nombres candidatos, pronunciación, significado, procedencia cultural y estado editorial. Ningún nombre nuevo sustituirá los nombres ya establecidos para personajes, entidades o poderes, y toda modificación futura quedará registrada como una decisión explícita.'
      ]
    },
    'b9-c1': {
      title: 'Propuesta de primeras culturas y cartografías',
      paragraphs: [
        'Como línea de expansión se propone que las primeras sociedades complejas del universo conocido no hayan desarrollado una única cultura originaria, sino varias tradiciones que evolucionaron de acuerdo con sus regiones, recursos y formas de interpretar el entorno. Esta diversidad permite construir historias paralelas sin establecer una jerarquía universal entre pueblos: una sociedad puede destacar por sus archivos, otra por sus redes comerciales y otra por la observación del cielo, mientras todas conservan conocimientos parciales de su propia historia.',
        'Eryndal se propone como nombre de una tradición cultural vinculada a ciudades de archivo, plazas públicas y centros de aprendizaje. Su identidad podría caracterizarse por la conservación de genealogías, registros de intercambio y textos de distintas épocas, con una lengua que haya desarrollado vocabulario preciso para clasificar materiales, territorios y acontecimientos. Esta propuesta no afirma que Eryndal sea la primera civilización ni que sus archivos sean completos; su interés narrativo reside en mostrar cómo una cultura puede preservar memoria colectiva y, al mismo tiempo, interpretar de forma parcial los hechos que registra.',
        'Vaeloria se propone como una confederación de comunidades costeras cuyo desarrollo cultural estaría ligado a la navegación, la construcción marítima y el intercambio entre regiones. Sus centros urbanos podrían combinar muelles, mercados, observatorios y casas comunales, mientras sus tradiciones musicales y culinarias reflejarían la mezcla de pueblos que llegan por rutas diferentes. La relación de Vaeloria con el océano Naevora quedaría pendiente de aprobación junto con el propio nombre geográfico; hasta entonces, la confederación es una propuesta cultural independiente y no una civilización confirmada.',
        'Otheryn se propone como una sociedad de regiones elevadas, asentamientos escalonados y centros de observación del cielo. Su arquitectura podría utilizar piedra, cerámica y materiales locales, con espacios públicos diseñados para reunir a comunidades dispersas y transmitir conocimientos mediante enseñanza, ceremonia y registro. La organización política de Otheryn no se presenta como un modelo perfecto ni uniforme: distintas ciudades podrían conservar autoridades locales y acuerdos comunes, lo que permitiría explorar las tensiones entre autonomía regional, cooperación y memoria compartida sin introducir conflictos como único motor de su historia.'
      ]
    },
    'b9-c5': {
      title: 'Propuesta de instituciones de conocimiento',
      paragraphs: [
        'Se propone el Observatorio de Asterel como una institución dedicada a registrar cuerpos celestes, ciclos de observación y cambios visibles en el firmamento. Su labor no consistiría en atribuir significado divino a cada fenómeno, sino en conservar observaciones repetibles, instrumentos, mapas y discrepancias entre calendarios culturales. Si el nombre Asterel cambia o no se aprueba, la institución podrá conservar una denominación provisional sin alterar el concepto de un observatorio compartido por investigadores de distintas procedencias.',
        'También se propone la Custodia de Nebrialis como una red de archivos regionales que conserva mapas, manuscritos, muestras ambientales y testimonios relacionados con fenómenos astronómicos. La red podría estar compuesta por instituciones autónomas que utilizan normas comunes de catalogación y procedencia, de manera que un documento encontrado en una región pueda ser comparado con registros de otra sin perder su autoría original. Esta estructura complementaría la función documental de la Alianza, pero no se afirma que sea una dependencia suya ni que pertenezca a una jerarquía ya confirmada.',
        'La propuesta institucional contempla además consejos de intercambio cultural, bibliotecas públicas, universidades y círculos de preservación que actúen en escalas distintas. Algunas entidades se especializarían en investigación científica; otras, en conservación lingüística, patrimonio, cartografía o enseñanza. Sus relaciones podrían expresarse mediante tratados, convenios de préstamo, catálogos comunes y proyectos de traducción. La existencia, los nombres definitivos, la ubicación y la autoridad de cada institución permanecen pendientes de aprobación antes de incorporarse como canon confirmado.'
      ]
    },
    'b9-c10': {
      title: 'Propuesta de reconstrucción cultural posterior al desenlace',
      paragraphs: [
        'Después de la desaparición de las aberraciones y de la destrucción del alma de Oblivion, se propone que la reconstrucción del mundo no sea un retorno instantáneo a una condición anterior. Las sociedades necesitarían interpretar lo sucedido, revisar sus instituciones y decidir qué conocimientos conservar, cuáles hacer públicos y cuáles mantener bajo custodia por razones históricas o científicas. Esta etapa puede dar lugar a una transformación cultural amplia sin afirmar que todas las regiones reaccionen de la misma manera ni que el proceso se complete al mismo tiempo.',
        'Una primera línea de reconstrucción podría organizarse alrededor de archivos públicos que reúnan testimonios, mapas de las regiones afectadas y registros de los cambios energéticos observados. La apertura de esos archivos permitiría contrastar historias que antes permanecían separadas y devolver contexto a documentos censurados, entre ellos los relacionados con el siglo borrado de Sol. La iniciativa no elimina las diferencias entre las fuentes: las presenta, identifica su origen y ofrece procedimientos para que generaciones posteriores puedan revisar las conclusiones.',
        'Una segunda línea de desarrollo podría centrarse en la cooperación entre instituciones educativas, centros científicos, comunidades culturales y organismos de conservación. La recuperación de bibliotecas, rutas comerciales, jardines, observatorios y espacios públicos demostraría que la vida posterior al desenlace comprende más que la ausencia de una amenaza. Las sociedades podrían recuperar festividades, reconstruir tradiciones y crear nuevas formas de convivencia, al mismo tiempo que debaten qué significado atribuir a la historia de Kyokkōshin y a la responsabilidad colectiva frente al equilibrio.',
        'Como denominación provisional se propone el término Periodo de Reencuentro para agrupar los primeros procesos de intercambio y reconstrucción posteriores al desenlace. No constituye todavía una era cronológica oficial ni establece una duración, fecha inicial o autoridad central. Su utilidad consiste en ofrecer una categoría de trabajo para organizar testimonios, acuerdos y transformaciones culturales mientras se completa la cronología general.'
      ]
    },
    'b10-c2': {
      title: 'Propuesta de términos astronómicos y culturales',
      paragraphs: [
        'El glosario podrá incorporar entradas provisionales para Auralis, Luneth, Atheria, Asterel, Nebrialis y Naevora, conservando en cada una la etiqueta «nombre propuesto». Auralis designaría una estrella de referencia y no al personaje Sol; Luneth sería una luna principal candidata; Atheria, un mundo habitable; Asterel, una constelación; Nebrialis, una nebulosa o región de nubes interestelares; y Naevora, un gran océano. La ficha de cada término deberá indicar que su elección procede del cuestionario de nomenclatura y que su aprobación canónica definitiva queda pendiente.',
        'El sistema de nombres debe admitir variantes lingüísticas, transliteraciones y cambios históricos de pronunciación sin multiplicar innecesariamente las identidades de un mismo lugar. Una denominación utilizada por una cultura podría diferir de la forma de referencia del Archivo; ambas formas se registrarían con su lengua, época, región y significado cuando estos datos estén disponibles. Esta regla permitirá crear civilizaciones con lenguas propias y conservar su diversidad sin alterar los nombres personales que ya tienen escritura y forma establecidas.',
        'La terminología científica, cultural y cosmológica deberá distinguir entre nombre propio, título descriptivo, clasificación y apodo histórico. Esta diferencia es importante para los siete dioses primordiales, cuyos nombres personales no están establecidos y que deben seguir identificándose por sus conceptos. Las culturas podrán desarrollar expresiones y títulos tradicionales para hablar del espacio, el tiempo, la justicia, el caos, la vida, la muerte y el conocimiento, pero esas denominaciones culturales no se presentarán como nombres verdaderos de las entidades.'
      ]
    },
    'b10-c5': {
      title: 'Propuesta de fenómenos y registros ambientales',
      paragraphs: [
        'Se propone incorporar un catálogo de fenómenos ambientales y astronómicos que permita distinguir observaciones naturales, interpretaciones culturales y acontecimientos de origen energético confirmado. Una misma manifestación podría recibir nombres distintos entre regiones, por lo que el expediente central deberá relacionar sus denominaciones sin suponer que todas las comunidades describen exactamente el mismo fenómeno. La clasificación incluirá origen observado, frecuencia conocida, localización, fuentes y estado de investigación.',
        'La expresión Mareas de Naevora se propone como un término cultural y geográfico para describir ciclos marítimos que podrían adquirir importancia en la vida de comunidades costeras vinculadas al océano candidato Naevora. El nombre no establece por sí mismo la causa física, la periodicidad ni la influencia de Luneth; esas relaciones deberán confirmarse antes de registrarse como explicación científica o regla del mundo. De este modo, el Archivo puede conservar una tradición local y, a la vez, dejar abierta la investigación sobre su fundamento.',
        'El término Velo de Nebrialis se propone para una categoría de observaciones visuales relacionadas con regiones de polvo y gas interestelar. La ficha futura podrá reunir imágenes, descripciones de observadores y diferencias entre instrumentos, sin atribuirle propiedades sobrenaturales por su apariencia. Si el fenómeno no existe en el canon final, la entrada permanecerá como propuesta archivada y no afectará la continuidad de los acontecimientos establecidos.'
      ]
    }
  };

  function chapterSections(c,b){
    const exact=canon[c.title]||[];
    const output=[];
    const titles=['Definición y alcance','Contexto del volumen','Base documental','Función dentro del Archivo','Marco de lectura','Relación con el equilibrio','Estructura del expediente','Funcionamiento o manifestación','Condiciones y límites','Conexiones narrativas','Lectura histórica','Representación visual','Referencias cruzadas','Control de canon','Líneas de ampliación','Síntesis del registro','Preguntas de investigación','Continuidad y cierre'];
    const chapterParagraphs=[
      c.brief,
      `${c.objective} Este objetivo delimita el alcance del artículo y evita que se confundan temas cercanos pero distintos.`,
      `Dentro de ${b.name.toLowerCase()}, «${c.title}» se estudia como parte de ${b.subtitle.toLowerCase()}. El capítulo aporta contexto para los registros que aparecen antes y después dentro del volumen.`,
      `La entrada funciona como una unidad de consulta independiente. Puede abrirse desde el índice, desde una referencia contextual, desde el grafo de conocimiento o desde un perfil relacionado.`,
      `El marco general del universo está atravesado por el equilibrio entre fuerzas y por la interacción entre poderes, voluntades y consecuencias. Este marco ayuda a situar el tema, pero no sustituye los hechos concretos que deben aparecer en su ficha.`,
      `La descripción debe diferenciar lo que ocurre, las condiciones bajo las que ocurre y la interpretación que se haga de sus consecuencias. Cuando una de esas partes no esté definida, se identifica de manera explícita como PENDIENTE.`,
      `El desarrollo editorial se divide en antecedentes, definición, componentes, funcionamiento, restricciones, relaciones y repercusiones. La estructura puede adaptarse cuando el tema exija mapas, árboles de habilidades, cronologías o diagramas técnicos.`,
      exact[0] || `La manifestación concreta de «${c.title}» necesita una descripción canónica más específica. Hasta recibirla, el Archivo reserva este apartado y no atribuye mecanismos, usuarios ni resultados que no estén establecidos.`,
      exact[1] || `Las condiciones de activación, alcance, duración, coste y restricciones de este asunto siguen siendo PENDIENTES cuando no aparecen en el material confirmado. No se estimarán valores ni se completarán por analogía con otras capacidades.`,
      `El artículo debe enlazarse con personajes, técnicas, objetos y acontecimientos que realmente guarden relación con «${c.title}». Las conexiones sugeridas son rutas de investigación y no una afirmación de causalidad cuando esta no esté documentada.`,
      `La dimensión histórica se integrará con la cronología general. Si un acontecimiento aparece en más de un volumen, se puede repetir el contexto necesario para que la página sea comprensible sin romper la coherencia entre versiones.`,
      `Los recursos visuales pueden incluir ilustraciones, banners, modelos, mapas y diagramas. Cada elemento tendrá un propósito explicativo y conservará los créditos y metadatos de procedencia.`,
      `Las referencias cruzadas permiten recorrer el universo sin duplicar la entrada central de un concepto. Los artículos que repitan información deberán señalar de qué registro procede y mantener la misma formulación canónica.`,
      `El estado editorial actual es ${c.status}. Este sello se refiere al nivel de desarrollo y confirmación del registro; cualquier campo todavía incompleto deberá llevar su propia marca PENDIENTE.`,
      `La ampliación futura de este capítulo puede incorporar tus propios documentos, imágenes, audios, modelos y notas. Los archivos añadidos desde el gestor personal se conservarán localmente hasta que decidas integrarlos en el repositorio público.`,
      `El resultado buscado es una explicación autónoma, extensa y conectada. Este registro debe permitir comprender «${c.title}», consultar sus límites y seguir investigando sin presentar como canon aquello que todavía no has definido.`,
      `Las preguntas de investigación de este expediente son: ${c.questions.join(' / ')}. Mantenerlas visibles permite que cada actualización responda a una necesidad documental concreta y que la siguiente revisión no pierda el contexto de lo que falta.`,
      `La continuidad del artículo depende de conservar los nombres, fechas, relaciones y condiciones más recientes. Si un informe antiguo discrepa de una decisión posterior del creador, el artículo principal seguirá la versión más reciente y la diferencia quedará registrada como antecedente pendiente de reconciliación.`
    ];
    titles.forEach((title,i)=>{
      const raw=i<exact.length?exact[i]:chapterParagraphs[i];
      const p=expandLongParagraph(raw,c,b,title,i);
      output.push(`<section class="article-section"><div class="article-section-heading"><span>${String(i+1).padStart(2,'0')}</span><h3>${title}</h3>${((c.status==='Pendiente'&&[7,8,13].includes(i))||/PENDIENTE/i.test(raw))?'<b class="pending-stamp">PENDIENTE</b>':''}</div><p>${E(p)}</p></section>`);
    });
    const proposal=proposedAppendices[c.id];
    if(proposal){
      output.push(`<section class="proposal-appendix"><div class="proposal-appendix-head"><span class="eyebrow">EXPANSIÓN NARRATIVA · REVISIÓN DEL CREADOR</span><h2>${E(proposal.title)}</h2><b class="proposal-stamp">PROPUESTA · PENDIENTE DE APROBACIÓN</b><p>Este material amplía el universo a partir de las decisiones de planificación. No sustituye datos confirmados ni modifica nombres establecidos.</p></div>${proposal.paragraphs.map((p,i)=>`<section class="article-section proposal-paragraph"><div class="article-section-heading"><span>PX-${String(i+1).padStart(2,'0')}</span><h3>${['Planteamiento','Desarrollo','Contexto y relaciones','Continuidad'][i]||'Ampliación'}</h3><b class="proposal-stamp">PROPUESTA</b></div><p>${E(expandLongParagraph(p,{title:proposal.title,brief:'Ampliación narrativa derivada de las respuestas seleccionadas por el creador.',objective:'Proponer contenido coherente, separando lo nuevo de los hechos confirmados.',questions:c.questions,tags:c.tags},b,proposal.title,i+20))}</p></section>`).join('')}</section>`);
    }
    return output.join('');
  }
  function characterSections(c){
    const key=c.id==='astra-ios'?'astra-ios':c.id==='dream-catcher'?'dream-catcher':c.id;
    const extras=characterExtras[key]||[];
    const basics=[
      `El expediente de ${c.name} forma parte del Archivo de Identidades de la Alianza. Su ficha reúne biografía, función narrativa, capacidades, vínculos y apariciones documentadas.`,
      `La función registrada es: ${c.role}. Esta etiqueta sirve como orientación inicial y no sustituye una biografía completa ni una jerarquía de poder.`,
      c.description,
      `Los datos principales actualmente disponibles son: ${c.facts.length?c.facts.join('; '):'la ficha todavía no contiene datos adicionales confirmados'}. Los campos ausentes permanecen pendientes.`,
      `La red de relaciones registra los siguientes vínculos: ${c.relations.length?c.relations.join(', '):'no existen relaciones suficientes para publicar una conexión confirmada'}. Cada relación deberá enlazar a su expediente central.`,
      `El personaje se interpretará dentro del contexto general del universo, distinguiendo su papel cosmológico, histórico, familiar o narrativo según corresponda. No se asignarán categorías no confirmadas.`,
      `Las capacidades deben aparecer en el catálogo correspondiente y enlazarse desde esta ficha. Cuando una habilidad tenga costes, condiciones o restricciones, estas se conservarán junto a su descripción.`,
      `La evolución se organizará mediante una cronología y etapas visuales. Las edades y fechas solo se mostrarán cuando estén establecidas; las secuencias relativas podrán utilizar periodos sin inventar calendarios.`,
      `El perfil combinará retrato, banner, información principal y texto biográfico. Las ilustraciones son recursos visuales y no sustituyen la información escrita del expediente.`,
      `Las relaciones se mostrarán mediante una red, un árbol y una matriz. Estas visualizaciones deberán diferenciar parentesco, alianza, conflicto, mentoría y cualquier otro vínculo que esté confirmado.`,
      `La comparación de personajes utilizará datos documentados y permitirá seleccionar hasta cuatro expedientes. La ausencia de un parámetro no se convertirá en una puntuación ficticia.`,
      `Los acontecimientos en los que participe el personaje se enlazarán con la cronología y el archivo de enfrentamientos. El propósito es reconstruir el contexto sin duplicar la entrada histórica principal.`,
      `El usuario podrá incorporar documentos, ilustraciones y otros recursos propios mediante el gestor de archivos. La procedencia y los créditos podrán completarse en el momento de la importación.`,
      `El estado editorial de este expediente es ${c.status}. Los detalles que no estén respaldados por el canon se identifican con el sello PENDIENTE para que puedan completarse en futuras revisiones.`,
      `La ficha permanecerá abierta a nuevas etapas, relaciones, capacidades y materiales. Las futuras modificaciones deberán conservar los nombres exactos y actualizar las referencias dependientes.`
    ];
    const paras=[...extras];
    for(const p of basics){if(paras.length>=15)break;paras.push(p);}
    while(paras.length<15)paras.push(`La sección «${c.name}» queda preparada para ampliar el expediente con información canónica adicional. El Archivo no añadirá motivaciones, técnicas, fechas o acontecimientos que todavía no hayan sido establecidos.`);
    return paras.slice(0,15).map((p,i)=>{const heading=['Identidad y función','Contexto','Biografía','Datos documentados','Relaciones','Papel en el universo','Capacidades','Evolución','Identidad visual','Red de vínculos','Comparación','Acontecimientos','Material complementario','Control de canon','Ampliación del expediente'][i];return `<section class="article-section"><div class="article-section-heading"><span>${String(i+1).padStart(2,'0')}</span><h3>${heading}</h3>${((c.status==='Pendiente'&&i>=12)||/PENDIENTE/i.test(p))?'<b class="pending-stamp">PENDIENTE</b>':''}</div><p>${E(expandLongParagraph(p,c,null,heading,i))}</p></section>`;}).join('');
  }
  function bookSections(b){
    const ps=[
      `El volumen ${b.number} reúne documentación correspondiente a ${b.name.toLowerCase()}. Su función es ofrecer una ruta temática coherente sin aislar sus capítulos del resto de la enciclopedia.`,
      `El enfoque editorial del libro es: ${b.subtitle}. Cada capítulo desarrolla una parte del tema y mantiene enlaces con registros anteriores y posteriores.`,
      'Los diez capítulos del volumen funcionan como artículos independientes. El lector podrá abrirlos desde el índice, desde la búsqueda global o desde una referencia contextual.',
      'La estructura permite repetir información fundamental cuando sea necesario para que un artículo pueda entenderse por sí mismo. La repetición debe mantener el mismo dato, nombre y contexto canónico.',
      'Los conceptos principales tendrán una entrada central. Cuando otro capítulo necesite explicarlos, podrá incorporar un resumen breve y enlazar la ficha principal para evitar duplicaciones contradictorias.',
      'Cada artículo podrá incluir texto extenso, ilustraciones, diagramas, fichas técnicas, modelos, cronologías y archivos complementarios según el tema.',
      'Los capítulos deben desarrollar aproximadamente quince a veinte párrafos sustanciales como objetivo editorial. La extensión no se completará mediante texto vacío: los campos sin información suficiente se marcarán como PENDIENTE.',
      'El panel contextual facilitará la consulta de relaciones, referencias y datos relacionados sin abandonar el artículo actual.',
      'Los registros confirmados se distinguirán de los apartados que todavía necesitan una decisión canónica. Los estados internos no deben transformarse en hechos por el mero hecho de estar publicados.',
      'La cronología del universo se conserva en un apartado independiente. Este libro puede enlazar sus hitos, pero no debe duplicar toda la línea temporal.',
      'Las imágenes y otros archivos podrán incorporarse mediante el gestor de recursos personales. Cada recurso podrá asociarse a un libro, capítulo, personaje o colección general.',
      'Las herramientas interactivas podrán abrirse en ventanas flotantes y organizarse dentro del escritorio personal del investigador.',
      'El progreso del usuario se registrará localmente para mostrar capítulos consultados, favoritos y descubrimientos.',
      'El contenido podrá exportarse como Markdown, HTML o PDF. Los datos locales y las preferencias tendrán mecanismos de respaldo y restauración.',
      'El libro se considerará editorialmente completo cuando sus capítulos estén desarrollados, sus referencias revisadas y sus pendientes resueltos o correctamente identificados.'
    ];
    return ps.map((p,i)=>{const heading=['Propósito del volumen','Enfoque temático','Independencia de capítulos','Continuidad editorial','Entrada central','Recursos y formatos','Profundidad documental','Consulta contextual','Control de canon','Relación cronológica','Material propio','Herramientas','Progreso','Exportación','Criterio de finalización'][i];return `<section class="article-section"><div class="article-section-heading"><span>${String(i+1).padStart(2,'0')}</span><h3>${heading}</h3>${/PENDIENTE/i.test(p)?'<b class="pending-stamp">PENDIENTE</b>':''}</div><p>${E(expandLongParagraph(p,b,null,heading,i))}</p></section>`;}).join('');
  }

  const moduleInfo={
    characters:['Personajes y entidades','expedientes híbridos de identidad, biografía, capacidades, relaciones y evolución','los nueve personajes del registro visual actual y los perfiles que se incorporen en el futuro','Los retratos se muestran como portadas editoriales y pueden ampliarse con imágenes propias asociadas desde Mis archivos. La biografía exhaustiva, la evolución completa y las relaciones de cada personaje siguen PENDIENTES de documentación canónica.'],
    abilities:['Habilidades y técnicas','una base de datos técnica de capacidades, requisitos, restricciones, usuarios y combinaciones','el repertorio documentado de Kyokkōshin y las capacidades relacionadas','Las estadísticas completas, las compatibilidades técnicas y los parámetros avanzados siguen PENDIENTES cuando no estén respaldados por el canon.'],
    arsenal:['Arsenal','un catálogo de armas, herramientas y manifestaciones con diseño, historia, usuario y técnicas asociadas','espadas, lanzas, martillos, dagas, guadañas, cadenas, escudos y Deadeye','Los modelos 3D manipulables de cada arma requieren incorporar modelos finales; por ahora las fichas estructurales llevan PENDIENTE.'],
    battles:['Archivo de enfrentamientos','expedientes analíticos que reconstruyen contexto, condiciones, fases, técnicas y consecuencias','el enfrentamiento de Kyokkōshin contra Oblivion y futuros combates documentados','No se generan puntuaciones ni resultados simulados que contradigan el desenlace narrativo. Las reconstrucciones completas por fases, estrategias y consecuencias permanecen PENDIENTES.'],
    cosmos:['Atlas cosmológico','una jerarquía visual para explorar existencia, universo, dimensiones, estructuras, entidades y fenómenos','las dimensiones infinitas, las leyes compartidas y las condiciones de colisión dimensional','El atlas actual es una representación conceptual interactiva; el visor espacial 3D con modelos detallados permanece PENDIENTE.'],
    laboratory:['Laboratorio energético','un entorno experimental para comprender polaridades, energía cinética, energía potencial y convergencias','las categorías energéticas registradas y sus limitaciones','Los controles actualizan una visualización didáctica; no son mediciones físicas ni añaden valores canónicos. La simulación avanzada, los experimentos encadenados y los modelos energéticos completos permanecen PENDIENTES.'],
    fragment:['Fragmento y Kinko','la documentación especializada del Fragmento del Equilibrio y la entidad autónoma Kinko','su origen común, la convergencia de los siete poderes, la herencia y el pacto con Kyokkōshin','Las representaciones SVG actuales son conceptuales; diagramas anatómicos y modelos interactivos más detallados permanecen PENDIENTES de definición visual.'],
    network:['Red de interconexiones','un mapa de conocimiento que relaciona libros, capítulos, personajes y sistemas','dependencia, derivación, evolución, combinación, participación y referencia','La vista actual emplea proyección geométrica 3D sobre Canvas y permite rotación, desplazamiento, zoom y apertura de nodos; un motor 3D de escena completa queda PENDIENTE.'],
    timeline:['Cronología','una línea temporal documental independiente conectada con personajes y acontecimientos','hitos primordiales, herencia, biografías, conflictos y desenlace','Las fechas o edades que todavía no encajan entre sí se mantienen señaladas como PENDIENTES para revisión y no se ordenan por conjetura.'],
    organizations:['Organizaciones y Alianza','la estructura institucional ficticia que administra el Archivo y agrupa áreas de investigación','la Alianza como responsable de recopilar, conservar, investigar y clasificar información','Los departamentos de la interfaz son categorías de organización documental; sus nombres, funciones y jerarquías canónicas siguen PENDIENTES de confirmación.'],
    classified:['Archivos clasificados','expedientes narrativos con sellos, códigos, advertencias y revelación progresiva','origen del Fragmento, anomalías, Oblivion, Kinko y SINGULARIDAD','Los niveles de acceso son ficción visual y no constituyen controles de seguridad reales. El contenido narrativo completo de varios expedientes permanece PENDIENTE.'],
    protocol:['EQUILIBRIUM: ENERGY PROTOCOL','un sistema de retos didácticos para aprender conceptos mediante acertijos, combinaciones y pruebas de comprensión','origen del Fragmento, sistemas energéticos, dominio y estructuras del equilibrio','Los desafíos actuales enseñan información del Archivo; los rompecabezas energéticos, combinaciones libres y progresión ampliada del juego siguen PENDIENTES. Las recompensas son conocimiento, no atributos inventados.'],
    multimedia:['Biblioteca multimedia','un repositorio visual y audiovisual con galerías, banners, ilustraciones, documentos y vídeos','las ilustraciones originales y los recursos visuales que el creador vaya incorporando','Cada archivo debe conservar autoría, procedencia, licencia y asociación con el artículo correspondiente. La colección audiovisual definitiva y los vídeos propios siguen PENDIENTES de incorporación.'],
    progress:['Progreso y descubrimientos','el seguimiento local de la exploración, las lecturas, favoritos, retos y desbloqueos','los cien capítulos, diez libros, herramientas y actividades interactivas','Los datos se almacenan en el navegador actual y pueden respaldarse; la sincronización entre dispositivos y los perfiles compartidos siguen PENDIENTES de un servicio adicional.'],
    'advanced-search':['Búsqueda avanzada','la localización filtrada de documentos por término, tipo, libro, personaje y estado','libros, capítulos, perfiles y módulos de investigación','La búsqueda semántica inteligente y los filtros adicionales de fecha, importancia, clasificación y procedencia siguen PENDIENTES; el sistema actual prioriza filtros documentales básicos.'],
    bibliography:['Bibliografía y fuentes','la trazabilidad de datos, procedencia de archivos, créditos y referencias internas','el documento maestro, el canon aportado por el creador y los recursos visuales incluidos','Las URLs, licencias externas y citas por capítulo deben añadirse manualmente cuando corresponda; la biblioteca bibliográfica completa permanece PENDIENTE y la aplicación no inventa fuentes.'],
    terminal:['Terminal de la Alianza','una consola ficticia con comandos permitidos para navegar y consultar el Archivo','apertura de libros, búsqueda, módulos, estado del sistema y respaldo','La terminal no ejecuta comandos del sistema operativo ni código arbitrario. Su lista de acciones es cerrada y segura.'],
    manual:['Manual de usuario','una guía de navegación, accesibilidad, herramientas, archivos y configuración','la interfaz completa del Archivo y los atajos principales','El manual general está disponible; los tutoriales interactivos dentro de cada módulo y la guía audiovisual completa permanecen PENDIENTES.'],
    editor:['Editor Universal y validación','la administración integral de los datos de la enciclopedia, las colecciones y los campos personalizados','libros, capítulos, personajes, habilidades, arsenal, organizaciones, cosmología, energías, civilizaciones, documentos y colecciones personalizadas','El Editor Universal permite modificar registros de contenido y campos estructurados desde la interfaz, con papelera, restauración, historial y sincronización Supabase. El código fuente HTML, JavaScript y CSS se sigue actualizando mediante archivos del proyecto; no desde el editor de contenido.'],
    versions:['Versiones y respaldo','la recuperación de preferencias, progreso, borradores, registros universales y configuraciones','exportación e importación de respaldos JSON, historial de registros remotos y exportaciones de documentos','Los registros universales, capítulos y apartados disponen de historial local o remoto según el módulo y la migración Supabase instalada. Los binarios multimedia se respaldan por separado y no quedan incluidos íntegramente en el respaldo JSON.'],
    settings:['Configuración','la personalización visual, sonora, de rendimiento, navegación y accesibilidad','temas, densidad, movimiento, brillo, audio y distribución de paneles','La interfaz se mantiene deliberadamente en español y no ofrece un selector de idioma incompleto. Las traducciones ES/EN de contenidos son opcionales y se gestionan en Traducciones editoriales.'],
    assets:['Mis archivos y recursos','la incorporación de archivos personales y compartidos para enriquecer perfiles, artículos y galerías','imágenes, audio, música, efectos, vídeo, PDF, Markdown, texto, JSON y ZIP','IndexedDB conserva los recursos locales. Con la cuenta propietaria y Supabase configurado, los archivos se suben a Storage y se publican para visitantes sin iniciar sesión; pueden asociarse a capítulos, personajes o la biblioteca general. El bucket usa URLs públicas: no cargar archivos confidenciales. GitHub Pages sigue alojando el código de la aplicación.']
  };
  function moduleSections(page){
    const info=moduleInfo[page];if(!info)return'';
    const [title,mission,scope,visual]=info;
    const texts=[
      `El módulo «${title}» forma parte del centro de investigación de la Alianza. Su propósito es ${mission}.`,
      `El alcance de esta herramienta comprende ${scope}. Los registros se consultan desde una vista principal y pueden enlazarse con artículos independientes.`,
      `La interfaz está diseñada para ofrecer una entrada compacta, controles visibles y una jerarquía de información clara. Los controles principales deben llevar a una función o documento real.`,
      `La navegación contextual permite abandonar temporalmente esta vista, abrir un artículo relacionado y regresar mediante el historial sin perder el hilo de la investigación.`,
      `Los resultados deben diferenciar hechos documentados, clasificación editorial e información todavía no definida. Un estado pendiente no se convierte en canon por aparecer dentro de una herramienta.`,
      `La plataforma permite incorporar material propio desde Mis archivos: imágenes, banners, audios, música, efectos sonoros, vídeos y documentos. El usuario puede asociar cada recurso a una entidad o capítulo.`,
      `La representación visual debe facilitar la comprensión. Los diagramas, mapas, gráficas y modelos se utilizarán cuando aporten contexto y no como decoración sin relación con el contenido.`,
      `La información repetida desde otros artículos sirve para contextualizar la consulta, pero debe conservar el mismo dato y la misma formulación que el expediente central.`,
      `Las relaciones del módulo se integran con el grafo de conocimiento. Cuando un nodo o una referencia se seleccione, debe conducir al registro correspondiente o informar de forma clara que todavía no existe.`,
      `El usuario puede guardar favoritos, consultar documentos recientes y utilizar el escritorio de ventanas para mantener varias fuentes visibles al mismo tiempo.`,
      `El diseño conserva la identidad monocromática y Liquid Glass, con acentos contextuales limitados a las categorías que requieren distinción visual.`,
      `Los efectos visuales y sonoros se adaptan al perfil de rendimiento y a las preferencias. Ninguna animación ni sonido debe ocultar información indispensable o impedir completar una acción.`,
      `Las preferencias, el progreso y parte del trabajo personal se guardan localmente. La consulta offline depende de que los recursos hayan sido almacenados en caché después de una primera carga válida.`,
      `${visual} Este límite se identifica aquí para que el usuario sepa qué está implementado y qué necesita una fase posterior.`,
      `El módulo puede ampliarse mediante nuevos expedientes, categorías, filtros, herramientas, recursos propios y relaciones, sin alterar la arquitectura central de la enciclopedia.`
    ];
    return `<section class="module-development"><div class="section-heading"><div><h2>Desarrollo funcional del módulo</h2><p>Quince criterios de uso, integridad y expansión</p></div><span class="micro-label">15 PÁRRAFOS</span></div><article class="article-body">${texts.map((p,i)=>{const heading=['Propósito','Alcance','Interfaz','Navegación','Integridad','Archivos propios','Visualización','Continuidad editorial','Interconexión','Personalización','Identidad visual','Experiencia','Persistencia','Estado de desarrollo','Escalabilidad'][i];return `<section class="article-section"><div class="article-section-heading"><span>${String(i+1).padStart(2,'0')}</span><h3>${heading}</h3>${(i===13&&/PENDIENTE/i.test(p))?'<b class="pending-stamp">PENDIENTE</b>':''}</div><p>${E(expandLongParagraph(p,{title,brief:scope,objective:mission,questions:[],tags:[title]},null,heading,i))}</p></section>`;}).join('')}</article></section>`;
  }
  function appendModuleSections(page,container){
    if(!container||['home'].includes(page)||page.startsWith('book:')||page.startsWith('chapter:')||page.startsWith('character:'))return;
    if(container.querySelector('.module-development'))return;
    const html=moduleSections(page);if(html)container.insertAdjacentHTML('beforeend',html);
  }
  window.ARCHIVE_EDITORIAL={chapterSections,characterSections,bookSections,moduleSections,appendModuleSections};
})();
