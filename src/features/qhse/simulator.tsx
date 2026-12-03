import { useState } from "react";
import {
  FlaskConical,
  Flame,
  Activity,
  ArrowRight,
  ArrowLeft,
  Clock,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Status } from "./common";
import { scenarios, scoreAnswers } from "./data";
export function Simulator() {
  const [id, setId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const scenario = scenarios.find((s) => s.id === id);
  const question = scenario?.questions[step];
  function reset(next: string | null) {
    setId(next);
    setStep(0);
    setAnswers([]);
    setChoice(null);
    setFinished(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="APPRENDRE À AGIR"
        title="Simulateur d’urgence"
        description="Face à une urgence, chaque décision compte. Entraînez-vous aux bons réflexes."
        action={<Status tone="neutral">Entraînement · sans chronomètre</Status>}
      />
      {!scenario ? (
        <>
          <div className="local-note">
            <CheckCircle2 size={17} />
            Ces mises en situation pédagogiques ne remplacent pas une formation pratique ni les
            procédures officielles du campus.
          </div>
          <div className="scenario-grid">
            {scenarios.map((s, i) => {
              const Icon = i === 0 ? FlaskConical : i === 1 ? Flame : Activity;
              return (
                <article key={s.id} className="scenario-card">
                  <div
                    className={`scenario-visual tone-${i === 0 ? "info" : i === 1 ? "danger" : "warn"}`}
                  >
                    <Icon />
                    <span className="scenario-tag">SCÉNARIO 0{i + 1}</span>
                  </div>
                  <div className="scenario-body">
                    <h2>{s.title}</h2>
                    <p>{s.subtitle}</p>
                    <div className="scenario-meta">
                      <Clock size={13} />3 étapes · environ 2 minutes
                    </div>
                    <Button variant="safety" onClick={() => reset(s.id)}>
                      Commencer
                      <ArrowRight />
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="quiz">
          <Button variant="ghost" onClick={() => reset(null)}>
            <ArrowLeft />
            Tous les scénarios
          </Button>
          {finished ? (
            <div className="quiz-result">
              <div className="eyebrow">SIMULATION TERMINÉE</div>
              <h2>{scenario.title}</h2>
              <div className="score-circle">{scoreAnswers(answers, scenario.questions)} %</div>
              <h3>
                {scoreAnswers(answers, scenario.questions) === 100
                  ? "Vous avez les bons réflexes !"
                  : "Continuez à vous préparer."}
              </h3>
              <p>
                Score pédagogique de réactivité basé sur vos réponses, pas sur votre vitesse.
                Relisez les explications et entraînez-vous régulièrement.
              </p>
              <div className="flex gap-3 flex-wrap justify-center">
                <Button onClick={() => reset(scenario.id)}>
                  <RotateCcw />
                  Recommencer
                </Button>
                <Button variant="outline" onClick={() => reset(null)}>
                  Autre scénario
                  <ArrowRight />
                </Button>
              </div>
              <div className="content-band text-left">
                {scenario.questions.map((q, i) => (
                  <section key={q.prompt} className="mb-5">
                    <h3>
                      {i + 1}. {q.prompt}
                    </h3>
                    <p className="muted-note">
                      {answers[i] === q.correct ? "✓ Bonne réponse" : "À revoir"} — {q.explanation}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          ) : (
            question && (
              <>
                <div className="flex justify-between mt-6 text-xs text-muted-foreground">
                  <span>{scenario.title}</span>
                  <strong>
                    Étape {step + 1} / {scenario.questions.length}
                  </strong>
                </div>
                <div className="quiz-progress">
                  <span style={{ width: `${(step / scenario.questions.length) * 100}%` }} />
                </div>
                <h2>{question.prompt}</h2>
                <div className="quiz-options">
                  {question.options.map((option, i) => (
                    <Button
                      key={option}
                      variant={
                        choice === i ? (i === question.correct ? "safety" : "urgency") : "outline"
                      }
                      className="quiz-option"
                      disabled={choice !== null}
                      onClick={() => {
                        setChoice(i);
                        setAnswers((a) => [...a, i]);
                      }}
                    >
                      <span>{String.fromCharCode(65 + i)}</span>
                      {option}
                    </Button>
                  ))}
                </div>
                {choice !== null && (
                  <>
                    <div
                      className={`quiz-feedback ${choice === question.correct ? "" : "incorrect"}`}
                    >
                      <strong>
                        {choice === question.correct
                          ? "Le bon réflexe !"
                          : "Le bon réflexe à retenir"}
                      </strong>
                      <p>{question.explanation}</p>
                    </div>
                    <Button
                      onClick={() => {
                        if (step === scenario.questions.length - 1) setFinished(true);
                        else {
                          setStep(step + 1);
                          setChoice(null);
                        }
                      }}
                    >
                      {step === scenario.questions.length - 1 ? "Voir mon score" : "Étape suivante"}
                      <ArrowRight />
                    </Button>
                  </>
                )}
              </>
            )
          )}
        </div>
      )}
    </>
  );
}
