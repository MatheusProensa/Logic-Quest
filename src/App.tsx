import { useState } from 'react'
import './App.css'

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

interface Question {
  id: number
  context: string
  expression: string
  options: string[]
  correctIndex: number
  explanation: string
}

type GameState = 'start' | 'playing' | 'end'

// ---------------------------------------------------------------------------
// Banco de perguntas — Lógica Proposicional
// ---------------------------------------------------------------------------

const QUESTIONS: Question[] = [
  {
    id: 1,
    context: 'P = V, Q = F',
    expression: 'P ∧ Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 1,
    explanation: 'A conjunção (∧) só é verdadeira quando ambos os lados são verdadeiros. Como Q é falso, o resultado é F.',
  },
  {
    id: 2,
    context: 'Negação de um valor verdadeiro',
    expression: '¬(V)',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 1,
    explanation: 'A negação (¬) inverte o valor lógico. A negação de Verdadeiro é Falso.',
  },
  {
    id: 3,
    context: 'Conectivos lógicos',
    expression: 'Qual operador representa "OU" (disjunção)?',
    options: ['∧', '→', '∨', '¬'],
    correctIndex: 2,
    explanation: 'O símbolo ∨ representa a disjunção lógica ("OU"). ∧ é conjunção, → é implicação e ¬ é negação.',
  },
  {
    id: 4,
    context: 'Implicação lógica',
    expression: 'Quando P → Q é falsa?',
    options: ['Quando P é falso', 'Quando Q é verdadeiro', 'Quando P é verdadeiro e Q é falso', 'Nunca'],
    correctIndex: 2,
    explanation: 'A implicação só é falsa em um único caso: quando o antecedente (P) é verdadeiro e o consequente (Q) é falso.',
  },
  {
    id: 5,
    context: 'Disjunção simples',
    expression: 'V ∨ F',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: 'A disjunção (∨) é verdadeira quando pelo menos um dos lados é verdadeiro. Como V é verdadeiro, o resultado é V.',
  },
  {
    id: 6,
    context: 'P = F, Q = F',
    expression: 'P ∨ Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 1,
    explanation: 'A disjunção só é falsa quando ambos os lados são falsos. Como P e Q são falsos, o resultado é F.',
  },
  {
    id: 7,
    context: 'Bicondicional',
    expression: 'Qual operador representa "se e somente se"?',
    options: ['∧', '↔', '∨', '→'],
    correctIndex: 1,
    explanation: 'O símbolo ↔ representa o bicondicional ("se e somente se"), verdadeiro quando os dois lados têm o mesmo valor lógico.',
  },
  {
    id: 8,
    context: 'P = V, Q = V',
    expression: 'P ↔ Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: 'O bicondicional é verdadeiro quando ambos os lados têm o mesmo valor. Como P e Q são ambos V, o resultado é V.',
  },
  {
    id: 9,
    context: 'P = V, Q = F',
    expression: 'P → Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 1,
    explanation: 'A implicação é falsa apenas quando o antecedente é verdadeiro e o consequente é falso — exatamente este caso.',
  },
  {
    id: 10,
    context: 'P = F, Q = V',
    expression: 'P → Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: 'Quando o antecedente (P) é falso, a implicação é sempre considerada verdadeira, independentemente de Q.',
  },
  {
    id: 11,
    context: 'Raciocínio lógico',
    expression: 'Todos os gatos são mamíferos. Mimi é um gato. Logo:',
    options: ['Mimi é mamífero', 'Mimi não é mamífero', 'Não é possível saber', 'Mimi é um cachorro'],
    correctIndex: 0,
    explanation: 'Trata-se de um silogismo válido: se todo A é B, e x é A, então x é B. Logo, Mimi é mamífero.',
  },
  {
    id: 12,
    context: 'P = V, Q = V',
    expression: '¬P ∨ Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: '¬P é F (negação de V). F ∨ V é V, pois a disjunção é verdadeira quando ao menos um lado é verdadeiro.',
  },
  {
    id: 13,
    context: 'P = F, Q = F',
    expression: '¬(P ∧ Q)',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: 'P ∧ Q é F (ambos falsos). A negação de F é V. Logo, ¬(P ∧ Q) = V.',
  },
  {
    id: 14,
    context: 'P = V, Q = F',
    expression: '(P ∨ Q) ∧ ¬Q',
    options: ['V', 'F', 'Depende', 'Indefinido'],
    correctIndex: 0,
    explanation: 'P ∨ Q = V. ¬Q = V (negação de F). V ∧ V = V. Logo, o resultado final é V.',
  },
  {
    id: 15,
    context: 'Tautologia',
    expression: 'Uma proposição que é sempre verdadeira, para qualquer valor de suas variáveis, é chamada de:',
    options: ['Contradição', 'Contingência', 'Tautologia', 'Falácia'],
    correctIndex: 2,
    explanation: 'Uma tautologia é uma fórmula que é verdadeira em todas as linhas da tabela-verdade, independentemente dos valores atribuídos às variáveis.',
  },
]

// ---------------------------------------------------------------------------
// Componente principal
// ---------------------------------------------------------------------------

function App() {
  const [gameState, setGameState] = useState<GameState>('start')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)

  const currentQuestion = QUESTIONS[currentIndex]
  const progress = ((currentIndex + (answered ? 1 : 0)) / QUESTIONS.length) * 100

  function startGame() {
    setGameState('playing')
    setCurrentIndex(0)
    setScore(0)
    setSelectedIndex(null)
    setAnswered(false)
  }

  function selectAnswer(index: number) {
    if (answered) return
    setSelectedIndex(index)
    setAnswered(true)
    if (index === currentQuestion.correctIndex) {
      setScore((s) => s + 1)
    }
  }

  function nextQuestion() {
    if (currentIndex + 1 < QUESTIONS.length) {
      setCurrentIndex((i) => i + 1)
      setSelectedIndex(null)
      setAnswered(false)
    } else {
      setGameState('end')
    }
  }

  function resultMessage(): string {
    const ratio = score / QUESTIONS.length
    if (ratio === 1) return 'Perfeito! Você domina a lógica proposicional.'
    if (ratio >= 0.7) return 'Excelente! Você manda muito bem em lógica.'
    if (ratio >= 0.5) return 'Bom trabalho! Ainda dá pra evoluir um pouco.'
    return 'Vale a pena revisar os conectivos lógicos e tentar de novo.'
  }

  return (
    <div className="app-container">
      {gameState === 'start' && (
        <section className="screen fade-in">
          <span className="badge">Lógica para Computação</span>
          <h1>Logic Quest</h1>
          <p className="subtitle">
            Uma missão de 15 desafios sobre lógica proposicional: conectivos, tabelas-verdade e raciocínio
            dedutivo. Responda corretamente para avançar e conclua a missão.
          </p>

          <div className="legend">
            <div className="legend-item"><strong>∧</strong>&nbsp;Conjunção (E)</div>
            <div className="legend-item"><strong>∨</strong>&nbsp;Disjunção (OU)</div>
            <div className="legend-item"><strong>¬</strong>&nbsp;Negação (NÃO)</div>
            <div className="legend-item"><strong>→</strong>&nbsp;Implicação</div>
            <div className="legend-item"><strong>↔</strong>&nbsp;Bicondicional</div>
            <div className="legend-item"><strong>V / F</strong>&nbsp;Verdadeiro / Falso</div>
          </div>

          <button className="btn-primary" onClick={startGame}>
            Iniciar missão
          </button>
        </section>
      )}

      {gameState === 'playing' && currentQuestion && (
        <section className="screen fade-in" key={currentQuestion.id}>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="question-meta">
            <span>Pergunta {currentIndex + 1} de {QUESTIONS.length}</span>
            <span>Pontos: {score}</span>
          </div>

          <div className="question-card">
            <p className="question-context">{currentQuestion.context}</p>
            <p className="question-expression">{currentQuestion.expression}</p>

            <div className="options-grid">
              {currentQuestion.options.map((option, index) => {
                let optionClass = 'option-btn'
                if (answered) {
                  if (index === currentQuestion.correctIndex) {
                    optionClass += ' option-correct'
                  } else if (index === selectedIndex) {
                    optionClass += ' option-wrong'
                  }
                }
                return (
                  <button
                    key={index}
                    className={optionClass}
                    onClick={() => selectAnswer(index)}
                    disabled={answered}
                  >
                    {option}
                  </button>
                )
              })}
            </div>

            {answered && (
              <div className={`feedback ${selectedIndex === currentQuestion.correctIndex ? 'feedback-correct' : 'feedback-wrong'}`}>
                <strong>{selectedIndex === currentQuestion.correctIndex ? 'Correto!' : 'Não foi dessa vez.'}</strong>
                <p>{currentQuestion.explanation}</p>
              </div>
            )}
          </div>

          {answered && (
            <button className="btn-primary" onClick={nextQuestion}>
              {currentIndex + 1 < QUESTIONS.length ? 'Próxima pergunta' : 'Ver resultado'}
            </button>
          )}
        </section>
      )}

      {gameState === 'end' && (
        <section className="screen fade-in">
          <span className="badge">Missão concluída</span>
          <h1>{score} / {QUESTIONS.length}</h1>
          <p className="subtitle">{resultMessage()}</p>
          <button className="btn-primary" onClick={startGame}>
            Jogar novamente
          </button>
        </section>
      )}
    </div>
  )
}

export default App
