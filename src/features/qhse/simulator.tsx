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
import { useLanguage, type Lang } from "./i18n";

interface TranslatedScenario {
  title: string;
  subtitle: string;
  questions: {
    prompt: string;
    options: string[];
    explanation: string;
  }[];
}

const simulatorCopy: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    description: string;
    badge: string;
    disclaimer: string;
    scenarioTag: (n: number) => string;
    metaDuration: string;
    startBtn: string;
    backBtn: string;
    finishedEyebrow: string;
    perfectTitle: string;
    keepGoingTitle: string;
    resultDesc: string;
    restartBtn: string;
    otherScenarioBtn: string;
    correctBadge: string;
    reviewBadge: string;
    stepLabel: (cur: number, total: number) => string;
    goodFeedback: string;
    badFeedback: string;
    seeScoreBtn: string;
    nextStepBtn: string;
    translatedScenarios?: TranslatedScenario[];
  }
> = {
  fr: {
    eyebrow: "APPRENDRE À AGIR",
    title: "Simulateur d’urgence",
    description: "Face à une urgence, chaque décision compte. Entraînez-vous aux bons réflexes.",
    badge: "Entraînement · sans chronomètre",
    disclaimer:
      "Ces mises en situation pédagogiques ne remplacent pas une formation pratique ni les procédures officielles du campus.",
    scenarioTag: (n) => `SCÉNARIO 0${n}`,
    metaDuration: "3 étapes · environ 2 minutes",
    startBtn: "Commencer",
    backBtn: "Tous les scénarios",
    finishedEyebrow: "SIMULATION TERMINÉE",
    perfectTitle: "Vous avez les bons réflexes !",
    keepGoingTitle: "Continuez à vous préparer.",
    resultDesc:
      "Score pédagogique de réactivité basé sur vos réponses, pas sur votre vitesse. Relisez les explications et entraînez-vous régulièrement.",
    restartBtn: "Recommencer",
    otherScenarioBtn: "Autre scénario",
    correctBadge: "✓ Bonne réponse",
    reviewBadge: "À revoir",
    stepLabel: (cur, total) => `Étape ${cur} / ${total}`,
    goodFeedback: "Le bon réflexe !",
    badFeedback: "Le bon réflexe à retenir",
    seeScoreBtn: "Voir mon score",
    nextStepBtn: "Étape suivante",
  },
  en: {
    eyebrow: "LEARN TO ACT",
    title: "Emergency Simulator",
    description: "In an emergency, every decision counts. Practice the right safety reflexes.",
    badge: "Training · untimed",
    disclaimer:
      "These educational scenarios do not replace hands-on training or official campus emergency procedures.",
    scenarioTag: (n) => `SCENARIO 0${n}`,
    metaDuration: "3 steps · about 2 minutes",
    startBtn: "Start",
    backBtn: "All scenarios",
    finishedEyebrow: "SIMULATION COMPLETED",
    perfectTitle: "You have the right reflexes!",
    keepGoingTitle: "Keep practicing to stay ready.",
    resultDesc:
      "Educational readiness score based on your choices, not your speed. Review the explanations and practice regularly.",
    restartBtn: "Restart",
    otherScenarioBtn: "Another scenario",
    correctBadge: "✓ Correct answer",
    reviewBadge: "To review",
    stepLabel: (cur, total) => `Step ${cur} / ${total}`,
    goodFeedback: "The right reflex!",
    badFeedback: "Key reflex to remember",
    seeScoreBtn: "See my score",
    nextStepBtn: "Next step",
    translatedScenarios: [
      {
        title: "Acid splash in the laboratory",
        subtitle: "A bottle of concentrated acid breaks on a bench during a practical session.",
        questions: [
          {
            prompt: "A classmate gets acid splashed on their forearm. What is your immediate action?",
            options: [
              "Apply a neutralizing base directly onto the skin",
              "Rinse immediately under the safety shower or tap for at least 15 minutes",
              "Cover the burn with a dry bandage before rinsing",
            ],
            explanation:
              "Abundant rinsing with temperate water for at least 15 minutes dilutes and removes the acid without causing an exothermic neutralization burn.",
          },
          {
            prompt: "While your classmate is rinsing, how do you secure the lab bench?",
            options: [
              "Wipe the acid with paper towels bare-handed",
              "Keep students away, alert the lab instructor, and wear proper PPE",
              "Pour a large bucket of water over the entire bench",
            ],
            explanation:
              "Never touch an unknown or corrosive spill without chemical-resistant gloves and goggles. Alert the supervisor immediately.",
          },
          {
            prompt: "Who should be notified after initial first aid?",
            options: [
              "No one if the pain stops after 5 minutes",
              "The ENPA infirmary and campus safety officer for medical evaluation",
              "Wait until the end of the day to mention it",
            ],
            explanation:
              "Chemical burns can deepen hours after contact. Medical evaluation at the ENPA infirmary is mandatory.",
          },
        ],
      },
      {
        title: "Fire outbreak in an IT room",
        subtitle: "Thick smoke and sparks appear behind a computer workstation.",
        questions: [
          {
            prompt: "What is your first action when noticing smoke and flames?",
            options: [
              "Trigger the fire alarm and alert people in the room",
              "Open all windows to air out the smoke",
              "Look for a bucket of water",
            ],
            explanation:
              "Triggering the alarm immediately warns the entire building. Opening windows feeds oxygen to the fire, and water conducts electricity.",
          },
          {
            prompt: "The fire is small and contained to one power strip. Which extinguisher do you pick?",
            options: [
              "Water spray extinguisher",
              "CO₂ (Carbon Dioxide) extinguisher",
              "Any wet cloth",
            ],
            explanation:
              "CO₂ is non-conductive and leaves no residue on electrical and IT equipment.",
          },
          {
            prompt: "Smoke rapidly fills the corridor. How do you evacuate?",
            options: [
              "Take the elevator to reach the ground floor faster",
              "Stay low near the floor, follow exit signs via stairs, and go to the assembly point",
              "Go back into the room to collect your laptop and backpack",
            ],
            explanation:
              "Never use elevators during a fire, never go back for belongings, and stay low where air is cooler and cleaner.",
          },
        ],
      },
      {
        title: "Earthquake during a lecture",
        subtitle: "The building starts shaking strongly while you are in an amphitheater.",
        questions: [
          {
            prompt: "During the shaking, what is the safest reflex?",
            options: [
              "Run immediately toward the stairs while the building shakes",
              "Drop, cover under a sturdy desk or away from windows, and hold on",
              "Stand right next to glass windows to see what is happening outside",
            ],
            explanation:
              "Most injuries happen from falling objects and shattered glass while running during shaking. Protect your head and wait until shaking stops.",
          },
          {
            prompt: "The main tremor has stopped. What do you do next?",
            options: [
              "Evacuate calmly via stairs toward the outdoor assembly point, away from facades",
              "Stay inside the amphitheater and wait for class to resume",
              "Use the elevator to evacuate",
            ],
            explanation:
              "Aftershocks can occur at any moment. Evacuate calmly using stairs and move away from buildings and power lines.",
          },
          {
            prompt: "Once at the assembly point, what should you avoid?",
            options: [
              "Reporting any missing or injured classmates to safety wardens",
              "Re-entering the building before official structural clearance",
              "Keeping emergency access lanes clear for Civil Protection",
            ],
            explanation:
              "Never re-enter a building after an earthquake until authorities and ENPA safety officers confirm it is structurally safe.",
          },
        ],
      },
    ],
  },
  ar: {
    eyebrow: "تعلّم كيف تتصرف",
    title: "محاكي الطوارئ",
    description: "في حالات الطوارئ، كل قرار مهم. تدرّب على ردود الفعل الصحيحة.",
    badge: "تدريب تفاعلي · بدون توقيت",
    disclaimer:
      "هذه الوضعيات البيداغوجية لا تغني عن التدريب التطبيقي ولا عن الإجراءات الرسمية المعتمدة في المدرسة.",
    scenarioTag: (n) => `السيناريو 0${n}`,
    metaDuration: "3 مراحل · حوالي دقيقتين",
    startBtn: "ابدأ المحاكاة",
    backBtn: "جميع السيناريوهات",
    finishedEyebrow: "انتهت المحاكاة",
    perfectTitle: "لديك ردود الفعل الصحيحة!",
    keepGoingTitle: "واصل التدريب لتكون مستعداً دائماً.",
    resultDesc:
      "تقييم بيداغوجي يعتمد على صحة إجاباتك وليس على السرعة. أعد قراءة الشروحات وتدرّب بانتظام.",
    restartBtn: "إعادة المحاكاة",
    otherScenarioBtn: "سيناريو آخر",
    correctBadge: "✓ إجابة صحيحة",
    reviewBadge: "تحتاج مراجعة",
    stepLabel: (cur, total) => `المرحلة ${cur} / ${total}`,
    goodFeedback: "تصرف سليم!",
    badFeedback: "التصرف الصحيح الواجب تذكره",
    seeScoreBtn: "عرض النتيجة",
    nextStepBtn: "المرحلة التالية",
    translatedScenarios: [
      {
        title: "انسكاب حمض داخل المخبر",
        subtitle: "انكسرت قارورة حمض مركّز فوق طاولة العمل أثناء حصة الأعمال التطبيقية.",
        questions: [
          {
            prompt: "أصيب زميلك برذاذ الحمض على ساعده. ما هو التصرف الفوري؟",
            options: [
              "وضع مادة قاعدية لمعادلة الحمض مباشرة على الجلد",
              "غسل المنطقة فوراً تحت دش السلامة أو الماء الجاري لمدة 15 دقيقة على الأقل",
              "تغطية الحرق بضمادة جافة قبل الغسل",
            ],
            explanation:
              "الغسل الغزير بالماء الفاتر لمدة 15 دقيقة على الأقل يخفف الحمض ويزيله دون إحداث تفاعل حراري يزيد من خطورة الحرق.",
          },
          {
            prompt: "أثناء قيام زميلك بالغسل، كيف تؤمّن طاولة المخبر؟",
            options: [
              "مسح الحمض بالمناديل الورقية باليدين العاريتين",
              "إبعاد الطلبة، إبلاغ أستاذ المخبر وارتداء معدات الحماية المناسبة",
              "سكب دلو كبير من الماء فوق الطاولة بالكامل",
            ],
            explanation:
              "لا تلمس أبداً مادة كيميائية مسكوبة دون قفازات ونظارات واقية مقاومة للمواد الكيميائية، وأبلغ المسؤول فوراً.",
          },
          {
            prompt: "من يجب إبلاغه بعد تقديم الإسعافات الأولية؟",
            options: [
              "لا أحد إذا توقف الألم بعد 5 دقائق",
              "عيادة المدرسة (ENPA) ومسؤول الأمن لإجراء فحص طبي",
              "الانتظار حتى نهاية اليوم للإبلاغ",
            ],
            explanation:
              "الحروق الكيميائية قد تتفاقم بعد ساعات من التلامس. الفحص الطبي في عيادة المدرسة ضروري.",
          },
        ],
      },
      {
        title: "اندلاع حريق في قاعة الإعلام الآلي",
        subtitle: "تصاعد دخان كثيف وشرارات كهربائية خلف أحد أجهزة الحاسوب.",
        questions: [
          {
            prompt: "ما هو أول تصرف تقوم به عند ملاحظة الدخان واللهب؟",
            options: [
              "تفعيل إنذار الحريق وتنبيه المتواجدين في القاعة",
              "فتح جميع النوافذ لتهوية الدخان",
              "البحث عن دلو ماء لسكبه",
            ],
            explanation:
              "تفعيل الإنذار ينبّه كامل المبنى فوراً. فتح النوافذ يغذي النار بالأكسجين، والماء ينقل التيار الكهربائي.",
          },
          {
            prompt: "الحريق صغير ومحصور في مأخذ كهربائي. أي مطفأة تختار؟",
            options: [
              "مطفأة الماء المرشوش",
              "مطفأة ثاني أكسيد الكربون (CO₂)",
              "قطعة قماش مبللة",
            ],
            explanation:
              "غاز CO₂ غير ناقل للكهرباء ولا يترك أي بقايا تتلف الأجهزة الإلكترونية والحواسيب.",
          },
          {
            prompt: "الدخان يملأ الرواق بسرعة. كيف تقوم بالإخلاء؟",
            options: [
              "استخدام المصعد للوصول بسرعة إلى الطابق الأرضي",
              "الانخفاض قرب الأرض، اتباع لافتات النجدة عبر الدرج والتوجه لنقطة التجمع",
              "العودة إلى القاعة لأخذ الحاسوب المحمول والحقيبة",
            ],
            explanation:
              "يُمنع استخدام المصعد أثناء الحريق أو العودة لأخذ الأغراض، ويجب البقاء منخفضاً حيث الهواء أنقى.",
          },
        ],
      },
      {
        title: "حدوث زلزال أثناء المحاضرة",
        subtitle: "بدأ المبنى يهتز بقوة أثناء تواجدك داخل المدرج.",
        questions: [
          {
            prompt: "أثناء الاهتزاز، ما هو التصرف الأكثر أماناً؟",
            options: [
              "الركض فوراً نحو الدرج أثناء اهتزاز المبنى",
              "الانحناء والاحتماء تحت طاولة متينة أو الابتعاد عن النوافذ وحماية الرأس",
              "الوقوف بجانب النوافذ الزجاجية لمراقبة ما يحدث في الخارج",
            ],
            explanation:
              "معظم الإصابات تحدث بسبب سقوط الأجسام وتطاير الزجاج أثناء الركض وقت الهزة. احمِ رأسك وانتظر توقف الاهتزاز.",
          },
          {
            prompt: "توقفت الهزة الرئيسية. ماذا تفعل بعد ذلك؟",
            options: [
              "الإخلاء بهدوء عبر الدرج نحو نقطة التجمع الخارجية بعيداً عن واجهات المباني",
              "البقاء داخل المدرج وانتظار استئناف الدرس",
              "استخدام المصعد للخروج بسرعة",
            ],
            explanation:
              "الهزات الارتدادية قد تحدث في أي لحظة. أخلِ المكان بهدوء عبر الدرج وابتعد عن المباني والأسلاك الكهربائية.",
          },
          {
            prompt: "بعد الوصول إلى نقطة التجمع، ما الذي يجب تجنبه؟",
            options: [
              "إبلاغ مسؤولي السلامة عن أي زميل مفقود أو مصاب",
              "العودة إلى داخل المبنى قبل صدور ترخيص رسمي بفحص السلامة",
              "ترك الممرات مفتوحة لسيارات الحماية المدنية",
            ],
            explanation:
              "يُمنع الدخول مجدداً إلى المبنى بعد الزلزال قبل تأكيد المصالح المختصة سلامته الإنشائية.",
          },
        ],
      },
    ],
  },
};

export function Simulator() {
  const { lang } = useLanguage();
  const copy = simulatorCopy[lang];
  const [id, setId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const scenarioIndex = scenarios.findIndex((s) => s.id === id);
  const scenario = scenarioIndex >= 0 ? scenarios[scenarioIndex] : undefined;
  const translatedScenario =
    scenarioIndex >= 0 && copy.translatedScenarios
      ? copy.translatedScenarios[scenarioIndex]
      : undefined;

  const displayTitle = translatedScenario?.title ?? scenario?.title ?? "";
  const question = scenario?.questions[step];
  const translatedQuestion = translatedScenario?.questions[step];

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
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        action={<Status tone="neutral">{copy.badge}</Status>}
      />
      {!scenario ? (
        <>
          <div className="local-note">
            <CheckCircle2 size={17} />
            {copy.disclaimer}
          </div>
          <div className="scenario-grid">
            {scenarios.map((s, i) => {
              const Icon = i === 0 ? FlaskConical : i === 1 ? Flame : Activity;
              const tItem = copy.translatedScenarios?.[i];
              return (
                <article key={s.id} className="scenario-card">
                  <div
                    className={`scenario-visual tone-${i === 0 ? "info" : i === 1 ? "danger" : "warn"}`}
                  >
                    <Icon />
                    <span className="scenario-tag">{copy.scenarioTag(i + 1)}</span>
                  </div>
                  <div className="scenario-body">
                    <h2>{tItem?.title ?? s.title}</h2>
                    <p>{tItem?.subtitle ?? s.subtitle}</p>
                    <div className="scenario-meta">
                      <Clock size={13} />
                      {copy.metaDuration}
                    </div>
                    <Button variant="safety" onClick={() => reset(s.id)}>
                      {copy.startBtn}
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
            {copy.backBtn}
          </Button>
          {finished ? (
            <div className="quiz-result">
              <div className="eyebrow">{copy.finishedEyebrow}</div>
              <h2>{displayTitle}</h2>
              <div className="score-circle">{scoreAnswers(answers, scenario.questions)} %</div>
              <h3>
                {scoreAnswers(answers, scenario.questions) === 100
                  ? copy.perfectTitle
                  : copy.keepGoingTitle}
              </h3>
              <p>{copy.resultDesc}</p>
              <div className="flex gap-3 flex-wrap justify-center">
                <Button onClick={() => reset(scenario.id)}>
                  <RotateCcw />
                  {copy.restartBtn}
                </Button>
                <Button variant="outline" onClick={() => reset(null)}>
                  {copy.otherScenarioBtn}
                  <ArrowRight />
                </Button>
              </div>
              <div className="content-band" style={{ textAlign: "start" }}>
                {scenario.questions.map((q, i) => {
                  const tQ = translatedScenario?.questions[i];
                  return (
                    <section key={q.prompt} className="mb-5">
                      <h3>
                        {i + 1}. {tQ?.prompt ?? q.prompt}
                      </h3>
                      <p className="muted-note">
                        {answers[i] === q.correct ? copy.correctBadge : copy.reviewBadge} —{" "}
                        {tQ?.explanation ?? q.explanation}
                      </p>
                    </section>
                  );
                })}
              </div>
            </div>
          ) : (
            question && (
              <>
                <div className="flex justify-between mt-6 text-xs text-muted-foreground">
                  <span>{displayTitle}</span>
                  <strong>{copy.stepLabel(step + 1, scenario.questions.length)}</strong>
                </div>
                <div className="quiz-progress">
                  <span style={{ width: `${(step / scenario.questions.length) * 100}%` }} />
                </div>
                <h2>{translatedQuestion?.prompt ?? question.prompt}</h2>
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
                      {translatedQuestion?.options[i] ?? option}
                    </Button>
                  ))}
                </div>
                {choice !== null && (
                  <>
                    <div
                      className={`quiz-feedback ${choice === question.correct ? "" : "incorrect"}`}
                    >
                      <strong>
                        {choice === question.correct ? copy.goodFeedback : copy.badFeedback}
                      </strong>
                      <p>{translatedQuestion?.explanation ?? question.explanation}</p>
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
                      {step === scenario.questions.length - 1
                        ? copy.seeScoreBtn
                        : copy.nextStepBtn}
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
