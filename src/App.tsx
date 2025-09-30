import { useMemo, useRef, useState } from 'react'
import './App.css'
import {
  type Flashcard,
  type QuizQuestion,
  type SectionContent,
  type Game,
  sections,
} from './data/sections'

type TabKey = 'concepts' | 'quiz' | 'flashcards' | 'games' | 'glossary'

interface SectionProgress {
  quizAnswered: number
  quizCorrect: number
  flashcardsReviewed: number
  gamesAnswered: number
  gamesCorrect: number
  glossaryViewed: boolean
  conceptsViewed: boolean
}

const tabs: { key: TabKey; label: string }[] = [
  { key: 'concepts', label: 'Conceptos' },
  { key: 'quiz', label: 'Cuestionario' },
  { key: 'flashcards', label: 'Flashcards' },
  { key: 'games', label: 'Juego Interactivo' },
  { key: 'glossary', label: 'Glosario' },
]

const getInitialProgress = (_content: SectionContent & { flashcards: Flashcard[] }): SectionProgress => ({
  quizAnswered: 0,
  quizCorrect: 0,
  flashcardsReviewed: 0,
  gamesAnswered: 0,
  gamesCorrect: 0,
  glossaryViewed: false,
  conceptsViewed: false,
})

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()

const evaluateOpenAnswer = (userAnswer: string, keywords: string[]) => {
  const cleaned = normalizeText(userAnswer)
  return keywords.every((keyword) => cleaned.includes(normalizeText(keyword)))
}

interface QuizTabProps {
  questions: QuizQuestion[]
  onProgressChange: (answered: number, correct: number) => void
}

interface QuizStateValue {
  answer?: string | boolean
  status: 'unanswered' | 'correct' | 'incorrect'
  feedback: string
}

const QuizTab = ({ questions, onProgressChange }: QuizTabProps) => {
  const [state, setState] = useState<Record<string, QuizStateValue>>(() =>
    questions.reduce<Record<string, QuizStateValue>>((acc, question) => {
      acc[question.id] = { status: 'unanswered', feedback: '' }
      return acc
    }, {}),
  )

  const handleAnswer = (question: QuizQuestion, userAnswer: string | boolean) => {
    let isCorrect = false

    if (question.type === 'multiple') {
      isCorrect = userAnswer === question.answer
    } else if (question.type === 'truefalse') {
      isCorrect = Boolean(userAnswer) === Boolean(question.answer)
    } else if (question.type === 'open') {
      const keywords = Array.isArray(question.answer)
        ? question.answer.map((value) => String(value))
        : [String(question.answer)]
      isCorrect = evaluateOpenAnswer(String(userAnswer), keywords)
    }

    setState((prev) => {
      const status: QuizStateValue['status'] = isCorrect ? 'correct' : 'incorrect'
      const next: Record<string, QuizStateValue> = {
        ...prev,
        [question.id]: {
          answer: userAnswer,
          status,
          feedback: status === 'correct' ? '¡Respuesta correcta!' : 'Sigue intentando, revisa la explicación.',
        },
      }

      const answered = Object.values(next).filter((value) => value.status !== 'unanswered').length
      const correct = Object.values(next).filter((value) => value.status === 'correct').length
      onProgressChange(answered, correct)

      return next
    })
  }

  return (
    <div className="tab-content quiz-tab">
      {questions.map((question, index) => {
        const current = state[question.id]

        return (
          <article key={question.id} className={`quiz-question ${current?.status}`}>
            <header>
              <span className="question-index">Pregunta {index + 1}</span>
              <p>{question.prompt}</p>
            </header>

            {question.type === 'multiple' && question.options && (
              <div className="quiz-options">
                {question.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={current?.answer === option ? 'selected' : ''}
                    onClick={() => handleAnswer(question, option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            {question.type === 'truefalse' && (
              <div className="quiz-options">
                <button
                  type="button"
                  className={current?.answer === true ? 'selected' : ''}
                  onClick={() => handleAnswer(question, true)}
                >
                  Verdadero
                </button>
                <button
                  type="button"
                  className={current?.answer === false ? 'selected' : ''}
                  onClick={() => handleAnswer(question, false)}
                >
                  Falso
                </button>
              </div>
            )}

            {question.type === 'open' && (
              <form
                className="quiz-open"
                onSubmit={(event) => {
                  event.preventDefault()
                  const formData = new FormData(event.currentTarget)
                  const response = String(formData.get('answer') ?? '')
                  handleAnswer(question, response)
                }}
              >
                <textarea
                  name="answer"
                  placeholder="Escribe tu respuesta..."
                  defaultValue={typeof current?.answer === 'string' ? current.answer : ''}
                />
                <button type="submit">Verificar</button>
              </form>
            )}

            {current?.status !== 'unanswered' && (
              <footer className="quiz-feedback">
                <strong>{current.feedback}</strong>
                <p>{question.explanation}</p>
              </footer>
            )}
          </article>
        )
      })}
    </div>
  )
}

interface ConceptTabProps {
  subtopics: SectionContent['subtopics']
  onViewed: () => void
  viewed: boolean
}

const ConceptsTab = ({ subtopics, onViewed, viewed }: ConceptTabProps) => (
  <div className="tab-content concepts-tab">
    <div className="concepts-actions">
      <button type="button" className={viewed ? 'completed' : ''} onClick={onViewed}>
        {viewed ? 'Conceptos revisados' : 'Marcar conceptos como revisados'}
      </button>
    </div>
    <div className="concepts-grid">
      {subtopics.map((subtopic) => (
        <article key={subtopic.id} className="concept-card">
          <h3>{subtopic.title}</h3>
          <p><strong>Definición:</strong> {subtopic.definition}</p>
          <p><strong>Justificación:</strong> {subtopic.justification}</p>
          <p><strong>¿Para qué sirve?</strong> {subtopic.usefulness}</p>
          <p><strong>Objetivos:</strong> {subtopic.objectives}</p>
          <p><strong>Propósito:</strong> {subtopic.purpose}</p>
          <p><strong>Funciones:</strong> {subtopic.functions}</p>
          <p><strong>Características:</strong> {subtopic.characteristics}</p>
        </article>
      ))}
    </div>
  </div>
)

interface FlashcardsTabProps {
  flashcards: Flashcard[]
  onProgressChange: (reviewed: number) => void
}

const FlashcardsTab = ({ flashcards, onProgressChange }: FlashcardsTabProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const reviewedSetRef = useRef<Set<string>>(new Set())

  const currentCard = flashcards[currentIndex]

  const handleFlip = () => {
    setFlipped((prev) => !prev)
    const set = reviewedSetRef.current
    if (!set.has(currentCard.id)) {
      set.add(currentCard.id)
      onProgressChange(set.size)
    }
  }

  const moveCard = (direction: -1 | 1) => {
    setFlipped(false)
    setCurrentIndex((prev) => {
      const nextIndex = prev + direction
      if (nextIndex < 0) return flashcards.length - 1
      if (nextIndex >= flashcards.length) return 0
      return nextIndex
    })
  }

  return (
    <div className="tab-content flashcards-tab">
      <div className="flashcard-controls">
        <button type="button" onClick={() => moveCard(-1)}>Anterior</button>
        <span>
          Tarjeta {currentIndex + 1} de {flashcards.length}
        </span>
        <button type="button" onClick={() => moveCard(1)}>Siguiente</button>
      </div>

      <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={handleFlip} role="button" tabIndex={0}>
        <div className="flashcard-face flashcard-front">
          <h4>{currentCard.front}</h4>
          <p>Haz clic para ver la respuesta.</p>
        </div>
        <div className="flashcard-face flashcard-back">
          <h4>{currentCard.front}</h4>
          <p>{currentCard.back}</p>
        </div>
      </div>

      <p className="flashcard-hint">Haz clic en la tarjeta para alternar entre pregunta y respuesta.</p>
    </div>
  )
}

interface GamesTabProps {
  games: Game[]
  onProgressChange: (answered: number, correct: number) => void
}

interface ChallengeState {
  selected?: string
  correct?: boolean
}

const GamesTab = ({ games, onProgressChange }: GamesTabProps) => {
  const [state, setState] = useState<Record<string, ChallengeState>>({})

  const handleSelect = (challengeId: string, selected: string, answer: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        [challengeId]: { selected, correct: selected === answer },
      }

      const entries = Object.values(next)
      const answered = entries.filter((entry) => entry.selected !== undefined).length
      const correct = entries.filter((entry) => entry.correct).length
      onProgressChange(answered, correct)
      return next
    })
  }

  return (
    <div className="tab-content games-tab">
      {games.map((game) => (
        <section key={game.id} className="game-card">
          <header>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
          </header>
          <div className="game-challenges">
            {game.challenges.map((challenge, index) => {
              const challengeId = `${game.id}-${index}`
              const current = state[challengeId]
              return (
                <div key={challengeId} className={`game-challenge ${current?.correct ? 'correct' : ''}`}>
                  <p className="challenge-prompt">{challenge.prompt}</p>
                  <div className="challenge-options">
                    {challenge.options.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={current?.selected === option ? 'selected' : ''}
                        onClick={() => handleSelect(challengeId, option, challenge.answer)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {current?.selected && (
                    <div className="challenge-feedback">
                      <strong>{current.correct ? '¡Muy bien!' : 'Revisa el concepto.'}</strong>
                      <p>{challenge.feedback}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

interface GlossaryTabProps {
  terms: SectionContent['glossary']
  viewed: boolean
  onViewed: () => void
}

const GlossaryTab = ({ terms, viewed, onViewed }: GlossaryTabProps) => (
  <div className="tab-content glossary-tab">
    <div className="glossary-actions">
      <button type="button" className={viewed ? 'completed' : ''} onClick={onViewed}>
        {viewed ? 'Glosario revisado' : 'Marcar glosario como revisado'}
      </button>
    </div>
    <dl>
      {terms.map((term) => (
        <div key={term.term} className="glossary-item">
          <dt>{term.term}</dt>
          <dd>{term.definition}</dd>
        </div>
      ))}
    </dl>
  </div>
)

interface ProgressTrackerProps {
  section: SectionContent & { flashcards: Flashcard[] }
  progress: SectionProgress
}

const ProgressTracker = ({ section, progress }: ProgressTrackerProps) => {
  const quizTotal = section.quiz.length
  const flashcardsTotal = section.flashcards.length
  const gamesTotal = section.games.reduce((total, game) => total + game.challenges.length, 0)
  const glossaryTotal = 1
  const conceptsTotal = 1
  const overallTotal = quizTotal + flashcardsTotal + gamesTotal + glossaryTotal + conceptsTotal
  const completed =
    progress.quizAnswered +
    progress.flashcardsReviewed +
    progress.gamesAnswered +
    (progress.glossaryViewed ? 1 : 0) +
    (progress.conceptsViewed ? 1 : 0)

  const overallPercentage = Math.round((completed / overallTotal) * 100)

  return (
    <div className="progress-panel">
      <div className="progress-summary">
        <h4>Progreso de la sección</h4>
        <span className="progress-percentage">{Number.isNaN(overallPercentage) ? 0 : overallPercentage}%</span>
      </div>
      <div className="progress-details">
        <div>
          <strong>Cuestionario:</strong> {progress.quizAnswered}/{quizTotal} respondidas ·{' '}
          {progress.quizCorrect} correctas
        </div>
        <div>
          <strong>Flashcards:</strong> {progress.flashcardsReviewed}/{flashcardsTotal} revisadas
        </div>
        <div>
          <strong>Juegos:</strong> {progress.gamesAnswered}/{gamesTotal} completados ·{' '}
          {progress.gamesCorrect} correctos
        </div>
        <div>
          <strong>Conceptos:</strong> {progress.conceptsViewed ? 'Revisados' : 'Pendientes'}
        </div>
        <div>
          <strong>Glosario:</strong> {progress.glossaryViewed ? 'Revisado' : 'Pendiente'}
        </div>
      </div>
      <div className="progress-bar" aria-hidden="true">
        <div className="progress-bar-fill" style={{ width: `${Number.isNaN(overallPercentage) ? 0 : overallPercentage}%` }} />
      </div>
    </div>
  )
}

const App = () => {
  const [activeSectionId, setActiveSectionId] = useState(sections[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState<TabKey>('concepts')
  const [progressMap, setProgressMap] = useState<Record<string, SectionProgress>>(() =>
    sections.reduce<Record<string, SectionProgress>>((acc, section) => {
      acc[section.id] = getInitialProgress(section)
      return acc
    }, {}),
  )
  const [shareMessage, setShareMessage] = useState<string>('')

  const activeSection = sections.find((section) => section.id === activeSectionId) ?? sections[0]

  const totals = useMemo(() => {
    if (!activeSection) {
      return { quiz: 0, flashcards: 0, games: 0 }
    }
    return {
      quiz: activeSection.quiz.length,
      flashcards: activeSection.flashcards.length,
      games: activeSection.games.reduce((sum, game) => sum + game.challenges.length, 0),
    }
  }, [activeSection])

  const updateSectionProgress = (
    sectionId: string,
    updates: Partial<SectionProgress>,
  ) => {
    setProgressMap((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], ...updates },
    }))
  }

  const handleShareProgress = async () => {
    const summary = sections
      .map((section) => {
        const progress = progressMap[section.id]
        if (!progress) return `${section.title}: sin progreso registrado.`
        const quizTotal = section.quiz.length
        const flashcardsTotal = section.flashcards.length
        const gamesTotal = section.games.reduce((total, game) => total + game.challenges.length, 0)
        const overallTotal = quizTotal + flashcardsTotal + gamesTotal + 2
        const completed =
          progress.quizAnswered +
          progress.flashcardsReviewed +
          progress.gamesAnswered +
          (progress.glossaryViewed ? 1 : 0) +
          (progress.conceptsViewed ? 1 : 0)
        const percentage = Math.round((completed / overallTotal) * 100)
        return `${section.title}: cuestionario ${progress.quizAnswered}/${quizTotal}, flashcards ${progress.flashcardsReviewed}/${flashcardsTotal}, juegos ${progress.gamesAnswered}/${gamesTotal}, progreso ${Number.isNaN(percentage) ? 0 : percentage}%.`
      })
      .join('\n')

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Progreso en Psicología Social Interactiva',
          text: summary,
        })
        setShareMessage('Progreso compartido exitosamente.')
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary)
        setShareMessage('Progreso copiado al portapapeles. ¡Compártelo con tu grupo!')
      } else {
        setShareMessage('No fue posible compartir automáticamente. Copia y pega el resumen manualmente.')
      }
    } catch (error) {
      console.error(error)
      setShareMessage('Ocurrió un error al compartir. Inténtalo nuevamente.')
    }
  }

  if (!activeSection) {
    return (
      <div className="app-shell">
        <p>No hay contenido disponible.</p>
      </div>
    )
  }

  const sectionProgress = progressMap[activeSection.id] ?? getInitialProgress(activeSection)

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Secciones del curso">
        <h1>Psicología Social Interactiva</h1>
        <p className="sidebar-subtitle">Basado en David G. Myers</p>
        <nav className="section-nav">
          {sections.map((section) => {
            const progress = progressMap[section.id] ?? getInitialProgress(section)
            const quizTotal = section.quiz.length
            const flashcardsTotal = section.flashcards.length
            const gamesTotal = section.games.reduce((total, game) => total + game.challenges.length, 0)
            const completed =
              progress.quizAnswered +
              progress.flashcardsReviewed +
              progress.gamesAnswered +
              (progress.glossaryViewed ? 1 : 0) +
              (progress.conceptsViewed ? 1 : 0)
            const total = quizTotal + flashcardsTotal + gamesTotal + 2
            const percentage = Math.round((completed / total) * 100)
            return (
              <button
                key={section.id}
                type="button"
                className={section.id === activeSectionId ? 'active' : ''}
                onClick={() => {
                  setActiveSectionId(section.id)
                  setActiveTab('concepts')
                }}
              >
                <span>{section.title}</span>
                <span className="section-progress">{Number.isNaN(percentage) ? 0 : percentage}%</span>
              </button>
            )
          })}
        </nav>
        <div className="share-panel">
          <button type="button" onClick={handleShareProgress}>
            Compartir progreso
          </button>
          {shareMessage && <p className="share-message">{shareMessage}</p>}
        </div>
      </aside>

      <main className="main-content">
        <header className="section-header" style={{ borderColor: activeSection.color }}>
          <div>
            <h2>{activeSection.title}</h2>
            <p>{activeSection.summary}</p>
          </div>
        </header>

        <ProgressTracker section={activeSection} progress={sectionProgress} />

        <div className="tab-navigation" role="tablist" aria-label="Opciones de aprendizaje">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={activeTab === tab.key ? 'active' : ''}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section className="tab-panel" role="tabpanel">
          {activeTab === 'concepts' && (
            <ConceptsTab
              subtopics={activeSection.subtopics}
              onViewed={() => updateSectionProgress(activeSection.id, { conceptsViewed: true })}
              viewed={sectionProgress.conceptsViewed}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizTab
              questions={activeSection.quiz}
              onProgressChange={(answered, correct) =>
                updateSectionProgress(activeSection.id, { quizAnswered: answered, quizCorrect: correct })
              }
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardsTab
              flashcards={activeSection.flashcards}
              onProgressChange={(reviewed) =>
                updateSectionProgress(activeSection.id, { flashcardsReviewed: Math.min(reviewed, totals.flashcards) })
              }
            />
          )}

          {activeTab === 'games' && (
            <GamesTab
              games={activeSection.games}
              onProgressChange={(answered, correct) =>
                updateSectionProgress(activeSection.id, {
                  gamesAnswered: Math.min(answered, totals.games),
                  gamesCorrect: correct,
                })
              }
            />
          )}

          {activeTab === 'glossary' && (
            <GlossaryTab
              terms={activeSection.glossary}
              viewed={sectionProgress.glossaryViewed}
              onViewed={() => updateSectionProgress(activeSection.id, { glossaryViewed: true })}
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default App
