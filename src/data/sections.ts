export type QuestionType = 'multiple' | 'truefalse' | 'open'

export interface QuizQuestion {
  id: string
  prompt: string
  type: QuestionType
  options?: string[]
  answer: string | boolean | string[]
  explanation: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
}

export interface GameChallenge {
  prompt: string
  options: string[]
  answer: string
  feedback: string
}

export interface Game {
  id: string
  title: string
  description: string
  type: 'scenario' | 'match'
  challenges: GameChallenge[]
}

export interface GlossaryTerm {
  term: string
  definition: string
}

export interface Subtopic {
  id: string
  title: string
  definition: string
  justification: string
  usefulness: string
  objectives: string
  purpose: string
  functions: string
  characteristics: string
  keywords: string[]
}

export interface SectionContent {
  id: string
  title: string
  summary: string
  color: string
  learningGoals: string[]
  subtopics: Subtopic[]
  quiz: QuizQuestion[]
  games: Game[]
  glossary: GlossaryTerm[]
}

const createFlashcards = (sectionId: string, subtopics: Subtopic[]): Flashcard[] => {
  const cards: Flashcard[] = []

  subtopics.forEach((subtopic) => {
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-definition`,
      front: `${subtopic.title}: Definición`,
      back: subtopic.definition,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-justification`,
      front: `${subtopic.title}: ¿Por qué es importante?`,
      back: subtopic.justification,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-usefulness`,
      front: `${subtopic.title}: ¿Para qué sirve?`,
      back: subtopic.usefulness,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-objectives`,
      front: `${subtopic.title}: Objetivos clave`,
      back: subtopic.objectives,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-purpose`,
      front: `${subtopic.title}: Propósito esencial`,
      back: subtopic.purpose,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-functions`,
      front: `${subtopic.title}: Funciones`,
      back: subtopic.functions,
    })
    cards.push({
      id: `${sectionId}-fc-${subtopic.id}-characteristics`,
      front: `${subtopic.title}: Características destacadas`,
      back: subtopic.characteristics,
    })
  })

  return cards
}

const rotateArray = <T,>(items: T[], start: number): T[] => {
  if (items.length === 0) return items
  const shift = start % items.length
  return [...items.slice(shift), ...items.slice(0, shift)]
}

const buildOptions = (correct: string, pool: string[], index: number): string[] => {
  const distractors: string[] = []
  pool.forEach((item) => {
    if (item !== correct && !distractors.includes(item)) {
      distractors.push(item)
    }
  })
  const selected = distractors.slice(0, 3)
  const options = [correct, ...selected]
  return rotateArray(options, index % (options.length || 1))
}

const createQuizForSection = (
  sectionId: string,
  _sectionTitle: string,
  subtopics: Subtopic[],
): QuizQuestion[] => {
  const questions: QuizQuestion[] = []

  subtopics.forEach((subtopic, index) => {
    const others = subtopics.filter((item) => item.id !== subtopic.id)
    const rotatedOthers = rotateArray(others, index)

    const definitionOptions = buildOptions(
      subtopic.definition,
      rotatedOthers.map((item) => item.definition),
      index,
    )

    questions.push({
      id: `${sectionId}-def-${subtopic.id}`,
      prompt: `¿Cuál definición describe mejor «${subtopic.title}»?`,
      type: 'multiple',
      options: definitionOptions,
      answer: subtopic.definition,
      explanation: subtopic.definition,
    })

    const usefulnessOptions = buildOptions(
      subtopic.usefulness,
      rotatedOthers.map((item) => item.usefulness),
      index + 1,
    )

    questions.push({
      id: `${sectionId}-usefulness-${subtopic.id}`,
      prompt: `¿Para qué sirve prioritariamente «${subtopic.title}»?`,
      type: 'multiple',
      options: usefulnessOptions,
      answer: subtopic.usefulness,
      explanation: subtopic.usefulness,
    })

    questions.push({
      id: `${sectionId}-open-${subtopic.id}`,
      prompt: `Menciona una idea clave que justifique la relevancia de «${subtopic.title}».`,
      type: 'open',
      answer: subtopic.keywords,
      explanation: subtopic.justification,
    })

    const reference = rotatedOthers[0] ?? subtopic
    const isTrue = index % 2 === 0
    const functionStatement = isTrue ? subtopic.functions : reference.functions

    questions.push({
      id: `${sectionId}-functions-${subtopic.id}`,
      prompt: `La siguiente afirmación describe funciones propias de «${subtopic.title}»: ${functionStatement}`,
      type: 'truefalse',
      answer: isTrue,
      explanation: isTrue
        ? `Estas funciones pertenecen a «${subtopic.title}».`
        : `La descripción corresponde a «${reference.title}», no a «${subtopic.title}».`,
    })

    const objectiveOptions = buildOptions(
      subtopic.objectives,
      rotatedOthers.map((item) => item.objectives),
      index + 2,
    )

    questions.push({
      id: `${sectionId}-objectives-${subtopic.id}`,
      prompt: `¿Qué objetivo sintetiza mejor «${subtopic.title}»?`,
      type: 'multiple',
      options: objectiveOptions,
      answer: subtopic.objectives,
      explanation: subtopic.objectives,
    })
  })

  return questions
}

const introduccionSubtopics: Subtopic[] = [
  {
    id: 'definicion-psicologia-social',
    title: 'Definición de Psicología Social',
    definition:
      'Estudio científico de cómo las personas piensan, se influyen y se relacionan con las demás.',
    justification:
      'Comprender la psicología social es fundamental para entender el comportamiento humano en contextos sociales y cómo las personas construyen su realidad.',
    usefulness:
      'Ayuda a interpretar fenómenos sociales, predecir comportamientos grupales y mejorar las relaciones interpersonales.',
    objectives:
      'Analizar cómo construimos nuestra realidad social, cómo nos influenciamos mutuamente y cómo nos relacionamos.',
    purpose:
      'Establecer una base teórica para comprender los procesos sociales complejos.',
    functions: 'Explicar, predecir y controlar fenómenos sociales.',
    characteristics:
      'Combina métodos científicos con análisis de comportamientos sociales reales; estudia pensamiento social, influencia social y relaciones sociales.',
    keywords: ['pensamiento social', 'influencia social', 'relaciones'],
  },
  {
    id: 'construccion-realidad-social',
    title: 'Construcción de la Realidad Social',
    definition:
      'Proceso mediante el cual las personas interpretan y dan significado a su entorno social basándose en sus creencias, valores y expectativas.',
    justification:
      'Comprender que nuestra percepción del mundo social es subjetiva y está moldeada por nuestras experiencias previas.',
    usefulness:
      'Permite entender por qué personas diferentes interpretan el mismo evento social de manera distinta.',
    objectives:
      'Demostrar cómo nuestras expectativas y creencias influyen en la percepción de eventos sociales.',
    purpose: 'Ilustrar que no vemos el mundo como es, sino como somos.',
    functions:
      'Organizar la información social, formar impresiones y tomar decisiones en contextos sociales.',
    characteristics:
      'Incluye sesgos cognitivos, interpretaciones personales y la influencia de las expectativas en la percepción.',
    keywords: ['subjetividad', 'creencias', 'percepción'],
  },
  {
    id: 'procesamiento-dual',
    title: 'Procesamiento Dual',
    definition:
      'El pensamiento humano opera en dos niveles: consciente (deliberado, lento) e inconsciente (automático, rápido).',
    justification:
      'Comprender cómo los seres humanos procesamos información social de manera simultánea a través de dos sistemas.',
    usefulness:
      'Ayuda a entender por qué a veces actuamos basándonos en intuiciones sin reflexionar profundamente.',
    objectives:
      'Explicar cómo ambos sistemas interactúan en la formación de juicios sociales.',
    purpose:
      'Mostrar que las decisiones sociales no siempre son racionales y deliberadas.',
    functions:
      'Facilitar respuestas rápidas a estímulos sociales (sistema automático) y análisis profundo de situaciones complejas (sistema deliberado).',
    characteristics:
      'El sistema automático opera sin esfuerzo, mientras el deliberado requiere atención y recursos cognitivos.',
    keywords: ['automático', 'deliberado', 'intuición'],
  },
  {
    id: 'sesgo-retrospectivo',
    title: 'Sesgo Retrospectivo',
    definition:
      'Tendencia a exagerar la propia capacidad para predecir el desenlace de algo después de conocer el resultado.',
    justification:
      'Comprender este sesgo es clave para evitar la ilusión de que “siempre lo supe”.',
    usefulness:
      'Ayuda a evaluar críticamente las decisiones pasadas y mejorar el juicio futuro.',
    objectives:
      'Demostrar cómo la información posterior distorsiona nuestra percepción de las predicciones previas.',
    purpose:
      'Ilustrar que los eventos son más “obvios” en retrospectiva que en el momento de ocurrir.',
    functions:
      'Afectar la evaluación de errores pasados y la confianza en las predicciones futuras.',
    characteristics:
      'Se manifiesta en situaciones cotidianas y profesionales; reduce la percepción de la complejidad de los eventos sociales.',
    keywords: ['predicción', 'juicio crítico', 'aprendizaje'],
  },
  {
    id: 'ilusion-unanimidad',
    title: 'Efecto de Ilusión de Unanimidad',
    definition:
      'Tendencia a sobrestimar la consistencia de nuestras creencias y comportamientos con los de los demás.',
    justification:
      'Comprender este fenómeno ayuda a evitar la presión para conformarse con creencias falsamente compartidas.',
    usefulness:
      'Permite reconocer que nuestras creencias pueden no ser tan comunes como pensamos.',
    objectives:
      'Mostrar cómo la percepción de consenso influye en la presión social para conformarse.',
    purpose:
      'Ilustrar que la percepción de unanimidad puede ser más poderosa que la realidad.',
    functions:
      'Influir en la autoconfianza, la toma de decisiones y la resistencia a la presión social.',
    characteristics:
      'Es más fuerte en grupos pequeños y cuando las opiniones no son públicas.',
    keywords: ['consenso', 'presión social', 'conformidad'],
  },
  {
    id: 'influencia-cultura',
    title: 'Influencia de la Cultura',
    definition:
      'Formas de comportamiento, ideas, actitudes y tradiciones duraderas, compartidas por un gran grupo de personas.',
    justification:
      'Comprender cómo la cultura moldea el pensamiento y comportamiento social es esencial para la psicología social.',
    usefulness:
      'Ayuda a interpretar las diferencias en el comportamiento entre distintas sociedades.',
    objectives:
      'Analizar cómo las normas culturales influyen en las percepciones y comportamientos sociales.',
    purpose:
      'Mostrar que no existe una única manera de ser humano, sino múltiples interpretaciones culturales.',
    functions:
      'Establecer marcos de referencia para el comportamiento y definir lo que es aceptable o inaceptable.',
    characteristics:
      'Incluye valores compartidos, creencias, normas y prácticas que se transmiten de generación en generación.',
    keywords: ['normas culturales', 'valores', 'tradiciones'],
  },
]

const pensamientoSubtopics: Subtopic[] = [
  {
    id: 'autoconcepto-esquemas',
    title: 'Autoconcepto y Esquemas de Sí Mismo',
    definition:
      'Respuestas que una persona da a la pregunta «¿Quién soy yo?» y patrones mentales que organizan la información sobre nosotros mismos.',
    justification:
      'Comprender el autoconcepto es fundamental para entender cómo procesamos información social.',
    usefulness:
      'Ayuda a interpretar cómo la percepción de nosotros mismos influye en la percepción de los demás.',
    objectives:
      'Analizar cómo construimos nuestra identidad y cómo esta nos guía en el procesamiento social.',
    purpose:
      'Demostrar que el yo es central en nuestra percepción del mundo social.',
    functions:
      'Organizar la información social, guiar la atención, afectar la memoria y el juicio.',
    characteristics:
      'Incluye aspectos cognitivos, afectivos y conductuales; es dinámico y puede cambiar con el tiempo.',
    keywords: ['identidad', 'esquemas', 'autoconcepto'],
  },
  {
    id: 'individualismo-colectivismo',
    title: 'Individualismo vs. Colectivismo',
    definition:
      'El individualismo prioriza metas personales y define la identidad por atributos propios; el colectivismo prioriza metas del grupo y define la identidad en relación con los demás.',
    justification:
      'Comprender esta distinción es clave para interpretar diferencias culturales en el comportamiento social.',
    usefulness:
      'Permite entender variaciones en la toma de decisiones, la autoestima y las relaciones interpersonales entre culturas.',
    objectives:
      'Analizar cómo estas orientaciones culturales afectan el pensamiento, los sentimientos y los comportamientos.',
    purpose:
      'Mostrar que la identidad no es universal, sino que varía según el contexto cultural.',
    functions:
      'Guiar las decisiones, influir en la percepción del éxito y definir la relación con los demás.',
    characteristics:
      'El individualismo se asocia con “ser responsable”; el colectivismo con “hacer lo propio”.',
    keywords: ['metas personales', 'grupo', 'cultura'],
  },
  {
    id: 'efecto-reflector',
    title: 'Efecto de Reflector (Spotlight Effect)',
    definition:
      'Creencia de que los demás prestan más atención a nuestra apariencia y comportamiento de lo que realmente lo hacen.',
    justification:
      'Comprender este efecto ayuda a reducir la ansiedad social y la autocrítica excesiva.',
    usefulness:
      'Permite evaluar más objetivamente cómo los demás nos perciben.',
    objectives:
      'Demostrar que nuestra percepción de la atención ajena está sistemáticamente exagerada.',
    purpose:
      'Ilustrar que nos sentimos más observados de lo que realmente estamos.',
    functions:
      'Influir en la autoestima, la toma de decisiones en contextos sociales y el comportamiento en público.',
    characteristics:
      'Es más fuerte en adolescentes y personas con alta ansiedad social; disminuye con la experiencia.',
    keywords: ['spotlight', 'ansiedad', 'autoobservación'],
  },
  {
    id: 'error-fundamental-atribucion',
    title: 'Error Fundamental de Atribución',
    definition:
      'Tendencia de los observadores a subestimar las influencias situacionales y sobrestimar las disposicionales al explicar el comportamiento de los demás.',
    justification:
      'Comprender este sesgo es crucial para evitar malentendidos en las relaciones interpersonales.',
    usefulness:
      'Ayuda a interpretar el comportamiento de los demás de manera más equilibrada.',
    objectives:
      'Mostrar cómo tendemos a ver las acciones de los demás como reflejo de su carácter, no de las circunstancias.',
    purpose:
      'Ilustrar que juzgamos a los demás por sus actos, pero a nosotros mismos por nuestras intenciones.',
    functions:
      'Afectar las relaciones interpersonales, la empatía y la resolución de conflictos.',
    characteristics:
      'Se manifiesta en situaciones cotidianas; es menos probable que lo cometamos al explicar nuestro propio comportamiento.',
    keywords: ['situación', 'disposición', 'atribución'],
  },
  {
    id: 'profecia-autocumplida',
    title: 'Profecía Autocumplida',
    definition:
      'Creencia que conduce a su propio cumplimiento a través de los comportamientos que la creencia provoca.',
    justification:
      'Comprender este fenómeno ayuda a reconocer el poder de las expectativas en la formación de realidades sociales.',
    usefulness:
      'Permite evitar ciclos negativos causados por expectativas iniciales.',
    objectives:
      'Demostrar cómo las expectativas iniciales pueden moldear el comportamiento de los demás.',
    purpose:
      'Ilustrar que las expectativas pueden convertirse en fuerzas que determinan los resultados.',
    functions:
      'Afectar las relaciones interpersonales, el aprendizaje y el rendimiento en diversos contextos.',
    characteristics:
      'Es especialmente poderosa en relaciones de poder desiguales, como profesores-estudiantes.',
    keywords: ['expectativas', 'comportamiento', 'resultados'],
  },
]

const influenciaSubtopics: Subtopic[] = [
  {
    id: 'conformidad',
    title: 'Conformidad (Acatamiento vs. Aceptación)',
    definition:
      'Cambio en el comportamiento o creencias para coincidir con los demás; el acatamiento implica actuar según la norma sin creerla y la aceptación supone asumirla genuinamente.',
    justification:
      'Comprender la conformidad es clave para entender la presión social y el poder de las normas grupales.',
    usefulness:
      'Ayuda a evaluar cuándo la conformidad es adaptativa y cuándo puede resultar perjudicial.',
    objectives:
      'Analizar los factores que influyen en la conformidad y sus diferentes formas.',
    purpose:
      'Mostrar que la conformidad tiene diversas motivaciones y manifestaciones.',
    functions:
      'Mantener la cohesión grupal, facilitar la cooperación y establecer normas sociales.',
    characteristics:
      'Aumenta con el tamaño del grupo hasta cierto punto y disminuye con la presencia de un aliado.',
    keywords: ['normas', 'presión social', 'acatamiento'],
  },
  {
    id: 'asch-sherif',
    title: 'Experimentos de Asch y Sherif',
    definition:
      'Estudios clásicos que examinaron la presión grupal; Asch mostró conformidad ante información objetiva y Sherif la formación de normas en situaciones ambiguas.',
    justification:
      'Estos experimentos son fundamentales para entender los mecanismos de la influencia social.',
    usefulness:
      'Proporcionan ejemplos concretos de cómo las personas se adaptan a las normas grupales.',
    objectives:
      'Ilustrar los factores que influyen en la conformidad y la formación de normas sociales.',
    purpose:
      'Mostrar que incluso ante realidades objetivas la presión social puede alterar la percepción.',
    functions:
      'Establecer la base experimental para estudiar la conformidad y la influencia social.',
    characteristics:
      'Revelan la potente influencia de la presión social incluso frente a la evidencia sensorial.',
    keywords: ['Asch', 'Sherif', 'experimentos'],
  },
  {
    id: 'obediencia-autoridad',
    title: 'Obediencia a la Autoridad (Experimento de Milgram)',
    definition:
      'Cambio en el comportamiento en respuesta a una orden directa de una autoridad; Milgram estudió la obediencia a órdenes que violaban principios éticos.',
    justification:
      'Comprender la obediencia es crucial para explicar comportamientos que van en contra de la ética personal.',
    usefulness:
      'Ayuda a interpretar fenómenos como el cumplimiento de órdenes en contextos jerárquicos.',
    objectives:
      'Analizar los factores que llevan a obedecer órdenes que contravienen la conciencia.',
    purpose:
      'Ilustrar que bajo ciertas condiciones personas “normales” pueden cometer actos inmorales.',
    functions:
      'Explicar comportamientos en situaciones jerárquicas y de autoridad.',
    characteristics:
      'La obediencia aumenta con la proximidad de la autoridad y la distancia de la víctima; disminuye con modelos de desobediencia.',
    keywords: ['autoridad', 'Milgram', 'obediencia'],
  },
  {
    id: 'persuasion-rutas',
    title: 'Persuasión: Ruta Central vs. Ruta Periférica',
    definition:
      'La ruta central se basa en argumentos sólidos cuando hay motivación y capacidad; la periférica usa señales superficiales cuando el procesamiento profundo es bajo.',
    justification:
      'Comprender estas rutas es fundamental para diseñar mensajes persuasivos efectivos.',
    usefulness:
      'Ayuda a evaluar la calidad de los argumentos e identificar estrategias de influencia.',
    objectives:
      'Analizar cómo el procesamiento de la información afecta la persuasión.',
    purpose:
      'Mostrar que la persuasión opera mediante procesos cognitivos distintos según las circunstancias.',
    functions:
      'Explicar la resistencia a la persuasión y la duración de los cambios de actitud.',
    characteristics:
      'La ruta central produce cambios duraderos; la periférica es más eficaz cuando hay poca motivación para pensar.',
    keywords: ['ruta central', 'ruta periférica', 'argumentos'],
  },
  {
    id: 'disonancia-cognitiva',
    title: 'Teoría de la Disonancia Cognitiva',
    definition:
      'Malestar psicológico que surge de tener dos cogniciones inconsistentes y motiva cambios en actitudes, creencias o comportamientos.',
    justification:
      'Comprender esta teoría es clave para explicar cambios de actitud y justificaciones posteriores a decisiones.',
    usefulness:
      'Ayuda a interpretar por qué las personas defienden decisiones que les han hecho sufrir.',
    objectives:
      'Analizar cómo las personas resuelven conflictos entre sus creencias y acciones.',
    purpose:
      'Ilustrar que las personas buscan coherencia interna además de responder a incentivos externos.',
    functions:
      'Explicar cambios de actitud posteriores a comportamientos inconsistentes con las creencias.',
    characteristics:
      'La disonancia es más intensa cuando las decisiones son importantes, libres y tienen consecuencias negativas.',
    keywords: ['coherencia', 'actitudes', 'conflicto'],
  },
]

const relacionesSubtopics: Subtopic[] = [
  {
    id: 'prejuicio-estereotipos',
    title: 'Prejuicio, Estereotipos y Discriminación',
    definition:
      'Prejuicio es actitud negativa preconcebida hacia un grupo, estereotipo es la creencia sobre sus características y discriminación es el comportamiento negativo hacia sus miembros.',
    justification:
      'Comprender estos conceptos es fundamental para abordar problemas sociales de injusticia y desigualdad.',
    usefulness:
      'Ayuda a identificar y reducir sesgos en las interacciones sociales.',
    objectives:
      'Analizar las componentes cognitivas, afectivas y conductuales del prejuicio.',
    purpose:
      'Mostrar que el prejuicio es un fenómeno complejo con múltiples manifestaciones.',
    functions:
      'Organizar información social y simplificar la percepción del mundo, aunque pueda producir errores de juicio.',
    characteristics:
      'Los estereotipos pueden ser positivos o negativos, pero siempre generalizan ignorando la variabilidad dentro de los grupos.',
    keywords: ['prejuicio', 'estereotipo', 'discriminación'],
  },
  {
    id: 'efecto-espectador',
    title: 'Efecto del Espectador (Bystander Effect)',
    definition:
      'Menor probabilidad de ayudar en una emergencia cuando hay otros presentes.',
    justification:
      'Comprender este efecto es clave para explicar por qué las personas a veces no ayudan en situaciones de emergencia.',
    usefulness:
      'Ayuda a diseñar estrategias para aumentar la ayuda en situaciones críticas.',
    objectives:
      'Analizar los factores que influyen en la decisión de ayudar cuando hay otros presentes.',
    purpose:
      'Ilustrar que la presencia de otros puede reducir la probabilidad de ayuda.',
    functions:
      'Explicar la difusión de la responsabilidad y la influencia social en la toma de decisiones prosociales.',
    characteristics:
      'La probabilidad de ayuda disminuye con el número de espectadores y es más fuerte cuando la emergencia es ambigua.',
    keywords: ['ayuda', 'responsabilidad', 'espectadores'],
  },
  {
    id: 'altruismo-intercambio',
    title: 'Altruismo y Teoría del Intercambio Social',
    definition:
      'El altruismo es conducta desinteresada que beneficia a otros; la teoría del intercambio social sugiere que las interacciones humanas buscan maximizar recompensas y minimizar costos.',
    justification:
      'Comprender estas perspectivas es esencial para analizar la motivación detrás del comportamiento prosocial.',
    usefulness:
      'Ayuda a evaluar si las acciones prosociales son desinteresadas o buscan beneficios.',
    objectives:
      'Analizar las diferentes explicaciones del comportamiento prosocial.',
    purpose:
      'Mostrar que el altruismo puede coexistir con consideraciones de intercambio.',
    functions:
      'Explicar la toma de decisiones en situaciones donde se requiere ayuda a otros.',
    characteristics:
      'El altruismo auténtico se produce sin esperar recompensa; la teoría del intercambio reconoce beneficios personales potenciales.',
    keywords: ['prosocial', 'recompensas', 'costos'],
  },
  {
    id: 'atraccion-interpersonal',
    title: 'Atracción Interpersonal',
    definition:
      'Proceso mediante el cual nos sentimos atraídos hacia otras personas, basado en factores como la proximidad, la similitud y la reciprocidad.',
    justification:
      'Comprender la atracción es fundamental para analizar cómo se forman las relaciones interpersonales.',
    usefulness:
      'Ayuda a predecir y entender la formación de amistades y relaciones románticas.',
    objectives:
      'Analizar los factores que influyen en la atracción interpersonal.',
    purpose:
      'Mostrar que la atracción no es aleatoria, sino que sigue patrones predecibles.',
    functions:
      'Guiar la formación de redes sociales y facilitar la cooperación y el apoyo mutuo.',
    characteristics:
      'La proximidad física, la similitud en actitudes y la reciprocidad fortalecen la atracción.',
    keywords: ['proximidad', 'similitud', 'reciprocidad'],
  },
  {
    id: 'teoria-triangular-amor',
    title: 'Teoría Triangular del Amor (Sternberg)',
    definition:
      'El amor se compone de intimidad, pasión y compromiso, combinaciones que generan diferentes tipos de relaciones.',
    justification:
      'Comprender esta teoría es clave para analizar la complejidad de las relaciones románticas.',
    usefulness:
      'Ayuda a identificar y evaluar diferentes tipos de relaciones.',
    objectives:
      'Analizar cómo los tres componentes se combinan para formar distintos tipos de amor.',
    purpose:
      'Mostrar que el amor no es un fenómeno unitario, sino multidimensional.',
    functions:
      'Explicar el desarrollo y la evolución de las relaciones románticas.',
    characteristics:
      'La combinación de los tres componentes produce amor consumado; la ausencia de alguno genera relaciones incompletas.',
    keywords: ['intimidad', 'pasión', 'compromiso'],
  },
]

const buildGlossaryFromSubtopics = (subtopics: Subtopic[], extraTerms: GlossaryTerm[] = []): GlossaryTerm[] => {
  const baseTerms = subtopics.map((subtopic) => ({
    term: subtopic.title,
    definition: subtopic.definition,
  }))
  return [...baseTerms, ...extraTerms].sort((a, b) => a.term.localeCompare(b.term))
}

const introduceExtraGlossary: GlossaryTerm[] = [
  {
    term: 'Sesgo cognitivo',
    definition: 'Atajo mental que puede distorsionar la interpretación y las decisiones sociales.',
  },
  {
    term: 'Subjetividad',
    definition: 'Propiedad de la percepción influida por experiencias y creencias personales.',
  },
  {
    term: 'Pensamiento social',
    definition: 'Procesos mediante los cuales interpretamos e integramos información sobre personas y eventos.',
  },
]

const pensamientoExtraGlossary: GlossaryTerm[] = [
  {
    term: 'Autoesquema',
    definition: 'Estructura cognitiva que organiza la información sobre uno mismo.',
  },
  {
    term: 'Enfoque cultural',
    definition: 'Perspectiva que resalta la influencia del contexto cultural en cogniciones y comportamientos.',
  },
  {
    term: 'Expectativa',
    definition: 'Creencia anticipada sobre un resultado que puede moldear la conducta propia o ajena.',
  },
]

const influenciaExtraGlossary: GlossaryTerm[] = [
  {
    term: 'Norma social',
    definition: 'Regla compartida que guía el comportamiento aceptado dentro de un grupo.',
  },
  {
    term: 'Autoridad legítima',
    definition: 'Figura reconocida socialmente como capaz de emitir órdenes o decisiones.',
  },
  {
    term: 'Ruta persuasiva',
    definition: 'Camino cognitivo mediante el cual se procesa y evalúa un mensaje persuasivo.',
  },
]

const relacionesExtraGlossary: GlossaryTerm[] = [
  {
    term: 'Empatía',
    definition: 'Capacidad de comprender y compartir los sentimientos de otra persona.',
  },
  {
    term: 'Responsabilidad difusa',
    definition: 'Percepción de que la obligación de actuar se distribuye entre varios espectadores.',
  },
  {
    term: 'Reciprocidad',
    definition: 'Tendencia a corresponder las acciones positivas o negativas recibidas.',
  },
]

const createScenarioGame = (
  id: string,
  title: string,
  description: string,
  prompts: { prompt: string; options: string[]; answer: string; feedback: string }[],
): Game => ({
  id,
  title,
  description,
  type: 'scenario',
  challenges: prompts,
})

const createMatchGame = (
  id: string,
  title: string,
  description: string,
  prompts: { prompt: string; options: string[]; answer: string; feedback: string }[],
): Game => ({
  id,
  title,
  description,
  type: 'match',
  challenges: prompts,
})

const buildGamesForSection = (sectionId: string, subtopics: Subtopic[]): Game[] => {
  const matchPrompts = subtopics.slice(0, 6).map((subtopic, index) => ({
    prompt: `Asocia la siguiente descripción con el concepto apropiado: ${subtopic.justification}`,
    options: subtopics
      .slice(index, index + 4)
      .concat(subtopics.slice(0, Math.max(0, 4 - (subtopics.length - index))))
      .map((item) => item.title),
    answer: subtopic.title,
    feedback: subtopic.definition,
  }))

  const scenarioPrompts = subtopics.slice(0, 5).map((subtopic, index) => ({
    prompt: `Escenario ${index + 1}: ${subtopic.usefulness}`,
    options: rotateArray(subtopics, index).slice(0, 4).map((item) => item.title),
    answer: subtopic.title,
    feedback: subtopic.purpose,
  }))

  return [
    createMatchGame(
      `${sectionId}-match`,
      'Vinculación Conceptual',
      'Relaciona descripciones y funciones con el concepto correspondiente.',
      matchPrompts,
    ),
    createScenarioGame(
      `${sectionId}-scenario`,
      'Escenarios Aplicados',
      'Analiza situaciones concretas y selecciona el concepto que mejor explica la dinámica social.',
      scenarioPrompts,
    ),
  ]
}

export const sections: (SectionContent & { flashcards: Flashcard[] })[] = [
  {
    id: 'introduccion',
    title: 'Introducción a la Psicología Social',
    summary:
      'Explora los fundamentos de la psicología social, la construcción de la realidad y los sesgos que moldean nuestra percepción colectiva.',
    color: '#3498db',
    learningGoals: [
      'Reconocer los fundamentos de la psicología social para interpretar fenómenos sociales.',
      'Explicar cómo construimos la realidad social mediante creencias y experiencias previas.',
      'Diferenciar el procesamiento dual y su impacto en los juicios sociales.',
      'Identificar sesgos clave que influyen en la percepción social.',
      'Valorar el papel de la cultura como marco interpretativo de la conducta social.',
    ],
    subtopics: introduccionSubtopics,
    quiz: createQuizForSection('introduccion', 'Introducción a la Psicología Social', introduccionSubtopics),
    games: buildGamesForSection('introduccion', introduccionSubtopics),
    glossary: buildGlossaryFromSubtopics(introduccionSubtopics, introduceExtraGlossary),
    flashcards: createFlashcards('introduccion', introduccionSubtopics),
  },
  {
    id: 'pensamiento',
    title: 'Pensamiento Social',
    summary:
      'Analiza cómo el yo, la cultura y los sesgos cognitivos influyen en nuestra interpretación del mundo social.',
    color: '#2c3e50',
    learningGoals: [
      'Comprender cómo el autoconcepto organiza la información social.',
      'Identificar diferencias culturales en la construcción de la identidad.',
      'Evaluar sesgos perceptivos como el efecto de reflector y el error fundamental de atribución.',
      'Examinar la influencia de las expectativas en la creación de realidades sociales.',
      'Aplicar estrategias para reconocer y mitigar distorsiones cognitivas en la vida cotidiana.',
    ],
    subtopics: pensamientoSubtopics,
    quiz: createQuizForSection('pensamiento', 'Pensamiento Social', pensamientoSubtopics),
    games: buildGamesForSection('pensamiento', pensamientoSubtopics),
    glossary: buildGlossaryFromSubtopics(pensamientoSubtopics, pensamientoExtraGlossary),
    flashcards: createFlashcards('pensamiento', pensamientoSubtopics),
  },
  {
    id: 'influencia',
    title: 'Influencia Social',
    summary:
      'Estudia cómo las normas, la autoridad y los procesos persuasivos moldean el comportamiento y las actitudes.',
    color: '#1f2b3a',
    learningGoals: [
      'Distinguir entre acatamiento y aceptación dentro de la conformidad.',
      'Describir los hallazgos de Asch, Sherif y Milgram como bases de la influencia social.',
      'Comparar las rutas central y periférica de la persuasión para diseñar mensajes efectivos.',
      'Explicar cómo la disonancia cognitiva impulsa cambios de actitud.',
      'Aplicar estrategias para fomentar la independencia de juicio y la resistencia a presiones indebidas.',
    ],
    subtopics: influenciaSubtopics,
    quiz: createQuizForSection('influencia', 'Influencia Social', influenciaSubtopics),
    games: buildGamesForSection('influencia', influenciaSubtopics),
    glossary: buildGlossaryFromSubtopics(influenciaSubtopics, influenciaExtraGlossary),
    flashcards: createFlashcards('influencia', influenciaSubtopics),
  },
  {
    id: 'relaciones',
    title: 'Relaciones Sociales',
    summary:
      'Explora cómo se forman, mantienen y transforman las relaciones interpersonales bajo la influencia de factores sociales.',
    color: '#333333',
    learningGoals: [
      'Definir prejuicio, estereotipo y discriminación identificando sus componentes.',
      'Comprender el efecto del espectador y estrategias para promover la ayuda.',
      'Evaluar motivaciones prosociales desde el altruismo y el intercambio social.',
      'Reconocer los factores que impulsan la atracción interpersonal.',
      'Analizar la teoría triangular del amor para clasificar tipos de relaciones.',
    ],
    subtopics: relacionesSubtopics,
    quiz: createQuizForSection('relaciones', 'Relaciones Sociales', relacionesSubtopics),
    games: buildGamesForSection('relaciones', relacionesSubtopics),
    glossary: buildGlossaryFromSubtopics(relacionesSubtopics, relacionesExtraGlossary),
    flashcards: createFlashcards('relaciones', relacionesSubtopics),
  },
]
