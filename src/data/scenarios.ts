export type ScenarioDomain = "emotional" | "workplace" | "family" | "social";
export type PressureLevel = "moderate" | "high" | "acute";
export type ParticipantGender = "female" | "male";
export type StudyLanguage = "ar" | "en";

export interface PsychometricWeights {
  problemFocused: number;
  emotionFocused: number;
  resilience: number;
  emotionalRegulation: number;
  analytical: number;
  intuitive: number;
}

export interface ScenarioOption {
  id: string;
  text: string;
  textMale?: string;
  textEn?: string;
  weights: PsychometricWeights;
}

export interface ScenarioVignette {
  id: string;
  order: number;
  domain: ScenarioDomain;
  domainLabel: string;
  domainLabelEn?: string;
  pressureLevel: PressureLevel;
  pressureLabel: string;
  pressureLabelEn?: string;
  title: string;
  titleEn?: string;
  vignette: string;
  vignetteMale?: string;
  vignetteEn?: string;
  options: ScenarioOption[];
  active?: boolean;
}

export interface FeelingItem {
  code: string;
  label: string;
  labelEn?: string;
  valence: "negative" | "neutral" | "positive";
  order: number;
  active?: boolean;
}

export const DOMAIN_LABELS: Record<ScenarioDomain, string> = {
  workplace: "المجال المهني",
  family: "المجال الأسري",
  emotional: "المجال العاطفي",
  social: "المجال الاجتماعي",
};

export const DOMAIN_LABELS_EN: Record<ScenarioDomain, string> = {
  workplace: "Workplace",
  family: "Family",
  emotional: "Emotional & Relational",
  social: "Social",
};

export const PRESSURE_LABELS: Record<PressureLevel, string> = {
  moderate: "ضغط معتدل",
  high: "ضغط مرتفع",
  acute: "ضغط حاد ومفاجئ",
};

export const PRESSURE_LABELS_EN: Record<PressureLevel, string> = {
  moderate: "Moderate Pressure",
  high: "High Pressure",
  acute: "Acute Pressure",
};

export const DEFAULT_FEELINGS: FeelingItem[] = [
  { code: "anxiety_tension", label: "قلق وتوتّر", labelEn: "Anxiety & tension", valence: "negative", order: 1 },
  { code: "suppressed_anger", label: "غضب مكتوم أو انزعاج", labelEn: "Suppressed anger or irritation", valence: "negative", order: 2 },
  { code: "sadness_disappointment", label: "حزن أو خيبة أمل", labelEn: "Sadness or disappointment", valence: "negative", order: 3 },
  { code: "guilt_obligation", label: "شعور بالذنب أو ثقل الواجب", labelEn: "Guilt or heavy sense of duty", valence: "negative", order: 4 },
  { code: "social_embarrassment", label: "إحراج أو خشية كلام الناس", labelEn: "Embarrassment or social judgment fear", valence: "negative", order: 5 },
  { code: "helplessness_overwhelm", label: "إرهاق نفسي أو عجز", labelEn: "Emotional exhaustion or overwhelm", valence: "negative", order: 6 },
  { code: "fear_of_conflict", label: "خوف من الصدام أو القطيعة", labelEn: "Fear of conflict or estrangement", valence: "negative", order: 7 },
  { code: "hurt_betrayal", label: "جرح عاطفي أو خذلان", labelEn: "Emotional hurt or feeling let down", valence: "negative", order: 8 },
  { code: "confusion_hesitation", label: "حيرة وتردّد", labelEn: "Confusion & hesitation", valence: "neutral", order: 9 },
  { code: "calm_composure", label: "هدوء واتزان داخلي", labelEn: "Calm & inner composure", valence: "positive", order: 10 },
  { code: "patience_acceptance", label: "صبر واحتساب وطمأنينة", labelEn: "Patience, faith & acceptance", valence: "positive", order: 11 },
  { code: "determination_agency", label: "حزم وإصرار على المواجهة", labelEn: "Determination & firm resolve", valence: "positive", order: 12 },
];

export const SCENARIOS: ScenarioVignette[] = [
  {
    id: "scn_01_workplace_credit",
    order: 1,
    domain: "workplace",
    domainLabel: DOMAIN_LABELS.workplace,
    domainLabelEn: DOMAIN_LABELS_EN.workplace,
    pressureLevel: "high",
    pressureLabel: PRESSURE_LABELS.high,
    pressureLabelEn: PRESSURE_LABELS_EN.high,
    title: "نسب الجهد في اجتماع مهني",
    titleEn: "Uncredited Effort in a Professional Meeting",
    vignette:
      "أثناء اجتماع عمل مهم، ينسب زميل أو مسؤول مباشر فكرة مشروع عملتِ على إعداده وتطويره لنفسه أمام الإدارة العليا، في لحظة تتجه فيها الأنظار إليكِ بانتظار تعليقكِ الفوري.",
    vignetteMale:
      "أثناء اجتماع عمل مهم، ينسب زميل أو مسؤول مباشر فكرة مشروع عملتَ على إعداده وتطويره لنفسه أمام الإدارة العليا، في لحظة تتجه فيها الأنظار إليكَ بانتظار تعليقكَ الفوري.",
    vignetteEn:
      "During an important work meeting, a colleague or direct supervisor takes credit in front of senior management for a project idea you developed, while everyone turns to you awaiting your immediate reaction.",
    options: [
      {
        id: "A",
        text: "التريث لثوانٍ ثم استعادة الحديث بهدوء ومهنية لعرض التفاصيل التقنية والوثائق التي تثبت مساهمتكِ المباشرة دون انفعال.",
        textMale: "التريث لثوانٍ ثم استعادة الحديث بهدوء ومهنية لعرض التفاصيل التقنية والوثائق التي تثبت مساهمتكَ المباشرة دون انفعال.",
        textEn: "Pause for a few seconds, then calmly and professionally reclaim the floor to present the technical details and records showing your direct contribution.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "التدخل الفوري في اللحظة نفسها لتصحيح المعلومة أمام الحضور بنبرة مباشرة وحاسمة انطلاقاً من رفضكِ للظلم.",
        textMale: "التدخل الفوري في اللحظة نفسها لتصحيح المعلومة أمام الحضور بنبرة مباشرة وحاسمة انطلاقاً من رفضكَ للظلم.",
        textEn: "Intervene immediately in that exact moment to correct the record in front of everyone with a firm, direct tone.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 2, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
      {
        id: "C",
        text: "تهدئة نفسكِ داخلياً بالصبر وضبط الانفعال أثناء الاجتماع، ثم طلب لقاء فردي مغلق بعده لتوضيح الحدود المهنية واستعادة حقكِ.",
        textMale: "تهدئة نفسكَ داخلياً بالصبر وضبط الانفعال أثناء الاجتماع، ثم طلب لقاء فردي مغلق بعده لتوضيح الحدود المهنية واستعادة حقكَ.",
        textEn: "Stay composed and patient during the meeting, then request a private one-on-one conversation afterward to clarify professional boundaries.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "D",
        text: "استشارة شخص حكيم وذي خبرة في محيطكِ المهني أو الأسري بعد الاجتماع حول أنسب طريقة للمطالبة بحقكِ دون خسائر وظيفية.",
        textMale: "استشارة شخص حكيم وذي خبرة في محيطكَ المهني أو الأسري بعد الاجتماع حول أنسب طريقة للمطالبة بحقكَ دون خسائر وظيفية.",
        textEn: "Consult a trusted mentor or experienced person after the meeting on how best to protect your credit without harming your career.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 2, analytical: 2, intuitive: 1 },
      },
      {
        id: "E",
        text: "كتم الضيق والالتزام بالصمت طوال الاجتماع تجنباً للإحراج أو خلق توتر في بيئة العمل، مع الاحتساب وتفويض الأمر.",
        textMale: "كتم الضيق والالتزام بالصمت طوال الاجتماع تجنباً للإحراج أو خلق توتر في بيئة العمل، مع الاحتساب وتفويض الأمر.",
        textEn: "Suppress your frustration and remain silent throughout the meeting to avoid tension or embarrassment, choosing patience.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 1 },
      },
      {
        id: "F",
        text: "الانسحاب الصامت من النقاش والشعور بالخذلان، ثم التفكير في الابتعاد عن الفريق أو عدم المبادرة بأفكار جديدة مستقبلاً.",
        textMale: "الانسحاب الصامت من النقاش والشعور بالخذلان، ثم التفكير في الابتعاد عن الفريق أو عدم المبادرة بأفكار جديدة مستقبلاً.",
        textEn: "Withdraw silently from the discussion feeling betrayed, and consider stepping back from team initiatives in the future.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_02_family_autonomy",
    order: 2,
    domain: "family",
    domainLabel: DOMAIN_LABELS.family,
    domainLabelEn: DOMAIN_LABELS_EN.family,
    pressureLevel: "acute",
    pressureLabel: PRESSURE_LABELS.acute,
    pressureLabelEn: PRESSURE_LABELS_EN.acute,
    title: "تعارض الطموح الشخصي مع التوقعات الأسرية",
    titleEn: "Personal Ambition vs. Family Expectations",
    vignette:
      "تواجهين ضغطاً أسرياً متصاعداً لاتخاذ قرار مصيري يخص مساركِ المهني أو الدراسي بما يخالف طموحكِ الشخصي، مع تلميحات عاطفية بأن تمسّككِ بخياركِ يعني التقصير في حق العائلة.",
    vignetteMale:
      "تواجه ضغطاً أسرياً متصاعداً لاتخاذ قرار مصيري يخص مساركَ المهني أو الدراسي بما يخالف طموحكَ الشخصي، مع تلميحات عاطفية بأن تمسّكَك بخياركَ يعني التقصير في واجباتكَ نحو العائلة.",
    vignetteEn:
      "You face mounting family pressure to make a major career or academic decision that conflicts with your personal goals, accompanied by emotional hints that insisting on your choice means neglecting family duty.",
    options: [
      {
        id: "A",
        text: "إعداد خطة عملية واضحة ومناقشة الأسرة بالمعطيات الواقعية والضمانات التي تطمئن مخاوفهم مع التمسك بجوهر هدفكِ.",
        textMale: "إعداد خطة عملية واضحة ومناقشة الأسرة بالمعطيات الواقعية والضمانات التي تطمئن مخاوفهم مع التمسك بجوهر هدفكَ.",
        textEn: "Prepare a clear practical plan and discuss realistic facts and safeguards with your family to ease their concerns while keeping your goal.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "طلب مساعدة قريب أو فرد مؤثّر وموثوق داخل العائلة للتوسط وتقريب وجهات النظر بلطف واحترام.",
        textMale: "طلب مساعدة قريب أو فرد مؤثّر وموثوق داخل العائلة للتوسط وتقريب وجهات النظر بلطف واحترام.",
        textEn: "Ask a respected, trusted relative within the family to mediate gently and bridge perspectives.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 2, analytical: 2, intuitive: 1 },
      },
      {
        id: "C",
        text: "طلب مهلة زمنية لتهدئة المشاعر والاستخارة، ثم التعبير بصدق وهدوء عن احتياجاتكِ والبحث عن صيغة وسط توازن بين البر والطموح.",
        textMale: "طلب مهلة زمنية لتهدئة المشاعر والاستخارة، ثم التعبير بصدق وهدوء عن احتياجاتكَ والبحث عن صيغة وسط توازن بين البر والطموح.",
        textEn: "Ask for time to reflect calmly, then express your needs honestly to find a balanced middle ground between duty and ambition.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "D",
        text: "التمسك الفوري والحاسم بقراركِ انطلاقاً من قناعة داخلية سريعة بأن مستقبلكِ ومسؤوليته تعود لكِ وحدكِ.",
        textMale: "التمسك الفوري والحاسم بقراركَ انطلاقاً من قناعة داخلية سريعة بأن مستقبلكَ ومسؤوليته تعود لكَ وحدكَ.",
        textEn: "Firmly and immediately hold onto your decision based on your inner conviction that your future belongs to you.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 2, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
      {
        id: "E",
        text: "الشعور بثقل الذنب والامتثال مؤقتاً لرغبة الأسرة إرضاءً لهم وحفاظاً على السلم العائلي وتفادياً للقطيعة.",
        textMale: "الشعور بثقل الذنب والامتثال مؤقتاً لرغبة الأسرة إرضاءً لهم وحفاظاً على السلم العائلي وتفادياً للقطيعة.",
        textEn: "Feel weighed down by guilt and temporarily comply with your family's wishes to preserve family harmony.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "تجنّب فتح الموضوع والسكوت عن طموحكِ تماماً مع كبت مشاعر الإحباط في داخلكِ.",
        textMale: "تجنّب فتح الموضوع والسكوت عن طموحكَ تماماً مع كبت مشاعر الإحباط في داخلكَ.",
        textEn: "Avoid bringing up the subject and stay silent about your ambitions while suppressing frustration internally.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_03_emotional_withdrawal",
    order: 3,
    domain: "emotional",
    domainLabel: DOMAIN_LABELS.emotional,
    domainLabelEn: DOMAIN_LABELS_EN.emotional,
    pressureLevel: "high",
    pressureLabel: PRESSURE_LABELS.high,
    pressureLabelEn: PRESSURE_LABELS_EN.high,
    title: "الانسحاب العاطفي غير المفسّر",
    titleEn: "Unexplained Emotional Withdrawal",
    vignette:
      "في علاقة قريبة ومهمّة في حياتكِ (زوجية أو عاطفية أو قرابة وثيقة)، تلاحظين فجأة بروداً وانسحاباً غير مبرّر في التواصل من الطرف الآخر، في وقت تمرّين فيه أصلاً بأسبوع مثقل بالضغوط.",
    vignetteMale:
      "في علاقة قريبة ومهمّة في حياتكَ (زوجية أو عاطفية أو قرابة وثيقة)، تلاحظ فجأة بروداً وانسحاباً غير مبرّر في التواصل من الطرف الآخر، في وقت تمرّ فيه أصلاً بأسبوع مثقل بالضغوط.",
    vignetteEn:
      "In a close, meaningful relationship (marital, romantic, or close bond), you suddenly notice unexplained coldness and withdrawal from the other person during a week when you are already overwhelmed.",
    options: [
      {
        id: "A",
        text: "اختيار وقت هادئ لبدء حوار صريح ومباشر للسؤال عمّا يمرّ به الطرف الآخر وتوضيح أثر هذا الغموض عليكِ.",
        textMale: "اختيار وقت هادئ لبدء حوار صريح ومباشر للسؤال عمّا يمرّ به الطرف الآخر وتوضيح أثر هذا الغموض عليكَ.",
        textEn: "Choose a calm moment to initiate an honest conversation asking what they are going through and explaining how the distance affects you.",
        weights: { problemFocused: 3, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "B",
        text: "تنظيم طاقتكِ بالتركيز على واجباتكِ اليومية وتهدئة نفسكِ بالصبر والذكر أولاً، مع منح الموقف مهلة قصيرة قبل فتح النقاش.",
        textMale: "تنظيم طاقتكَ بالتركيز على واجباتكَ اليومية وتهدئة نفسكَ بالصبر والذكر أولاً، مع منح الموقف مهلة قصيرة قبل فتح النقاش.",
        textEn: "Regulate your energy by focusing on daily duties and calming yourself first, giving the situation a brief pause before discussing it.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "الفضفضة وطلب الدعم العاطفي من أخت أو صديقة مقرّبة وموثوقة لتخفيف ثقل الموقف واستيعابه.",
        textMale: "الفضفضة وطلب الدعم العاطفي من أخ أو صديق مقرّب وموثوق لتخفيف ثقل الموقف واستيعابه.",
        textEn: "Share your feelings and seek emotional support from a trusted sibling or close friend to process the weight of the situation.",
        weights: { problemFocused: 1, emotionFocused: 3, resilience: 2, emotionalRegulation: 2, analytical: 1, intuitive: 2 },
      },
      {
        id: "D",
        text: "الاستغراق في تحليل كل رسالة أو تفصيل صغير بحثاً عن سبب خفي، مما يزيد من قلقكِ واستنزافكِ الذهني.",
        textMale: "الاستغراق في تحليل كل رسالة أو تفصيل صغير بحثاً عن سبب خفي، مما يزيد من قلقكَ واستنزافكَ الذهني.",
        textEn: "Overanalyze every message and small detail looking for a hidden cause, increasing your anxiety and mental fatigue.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 2, intuitive: 2 },
      },
      {
        id: "E",
        text: "التزام الصمت والمجاملة الخارجية وكأن شيئاً لم يحدث حفاظاً على استقرار البيت أو العلاقة مع كتم الألم.",
        textMale: "التزام الصمت والمجاملة الخارجية وكأن شيئاً لم يحدث حفاظاً على استقرار البيت أو العلاقة مع كتم الألم.",
        textEn: "Keep quiet and act outwardly normal as if nothing happened to keep peace, while holding the hurt inside.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 1 },
      },
      {
        id: "F",
        text: "الانكفاء العاطفي السريع ومعاملة البرود بمثله لحماية كرامتكِ ومشاعركِ من أي خيبة محتملة.",
        textMale: "الانكفاء العاطفي السريع ومعاملة البرود بمثله لحماية كرامتكَ ومشاعركَ من أي خيبة محتملة.",
        textEn: "Pull back emotionally right away and match their coldness to protect your pride and feelings from disappointment.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 1, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
    ],
  },
  {
    id: "scn_04_social_judgment",
    order: 4,
    domain: "social",
    domainLabel: DOMAIN_LABELS.social,
    domainLabelEn: DOMAIN_LABELS_EN.social,
    pressureLevel: "moderate",
    pressureLabel: PRESSURE_LABELS.moderate,
    pressureLabelEn: PRESSURE_LABELS_EN.moderate,
    title: "التعليقات الاجتماعية المبطّنة في المناسبات",
    titleEn: "Subtle Social Criticism at Gatherings",
    vignette:
      "في تجمّع اجتماعي أو عائلي واسع، تُوجَّه إليكِ ملاحظات مبطّنة أو مقارنات محرجة أمام الحاضرين حول اختياراتكِ الشخصية أو عدم التزامكِ بتوقيت القوالب الاجتماعية المعتادة.",
    vignetteMale:
      "في تجمّع اجتماعي أو عائلي واسع، تُوجَّه إليكَ ملاحظات مبطّنة أو مقارنات محرجة أمام الحاضرين حول اختياراتكَ الشخصية أو وضعكَ المهني والاجتماعي.",
    vignetteEn:
      "At a large family or social gathering, subtle criticisms or awkward comparisons are directed at you in front of others regarding your personal choices or social timeline.",
    options: [
      {
        id: "A",
        text: "الرد باقتضاب لبق وتغيير مسار الحديث بذكاء ولطف، مع وضع حدّ واضح ومباشر إذا تكرّر التطفل.",
        textMale: "الرد باقتضاب لبق وتغيير مسار الحديث بذكاء ولطف، مع وضع حدّ واضح ومباشر إذا تكرّر التطفل.",
        textEn: "Respond briefly with tact and steer the conversation elsewhere, setting a clear boundary if the intrusion repeats.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "B",
        text: "إعادة تقييم الموقف داخلياً بأن التعليق يعكس نظرة قائله لا قيمتكِ، وتجاهله بهدوء واتزان دون استنزاف.",
        textMale: "إعادة تقييم الموقف داخلياً بأن التعليق يعكس نظرة قائله لا قيمتكَ، وتجاهله بهدوء واتزان دون استنزاف.",
        textEn: "Reframe the comment internally as a reflection of the speaker rather than your worth, and remain calm and composed.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "الرد التلقائي المباشر في اللحظة نفسها للدفاع عن خياراتكِ وإيقاف التعليق أمام الحاضرين.",
        textMale: "الرد التلقائي المباشر في اللحظة نفسها للدفاع عن خياراتكَ وإيقاف التعليق أمام الحاضرين.",
        textEn: "Respond spontaneously and directly on the spot to defend your choices and stop the remarks in front of everyone.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 2, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
      {
        id: "D",
        text: "الابتسامة الهادئة والرد بعبارة موجزة مثل «كل شيء بيد الله ونصيب» لإغلاق الباب بأدب مجتمعي رفيع.",
        textMale: "الابتسامة الهادئة والرد بعبارة موجزة مثل «كل شيء بيد الله وتيسيره» لإغلاق الباب بأدب مجتمعي رفيع.",
        textEn: "Smile calmly and offer a brief polite phrase of faith and acceptance to close the topic gracefully.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 1, intuitive: 2 },
      },
      {
        id: "E",
        text: "كتم الضيق بابتسامة مجاملة أمام الجميع احتراماً للمقام، ثم الشعور بثقل نفسي بعد العودة للبيت.",
        textMale: "كتم الضيق بابتسامة مجاملة أمام الجميع احتراماً للمقام، ثم الشعور بثقل نفسي بعد العودة للبيت.",
        textEn: "Hide your discomfort with a polite smile out of respect for the gathering, then feel emotionally drained afterward.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 1, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "الانسحاب السريع من الجلسة أو تجنّب حضور مثل هذه التجمعات الاجتماعية مستقبلاً.",
        textMale: "الانسحاب السريع من الجلسة أو تجنّب حضور مثل هذه التجمعات الاجتماعية مستقبلاً.",
        textEn: "Leave the gathering early or avoid attending similar social events in the future.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_05_workplace_crisis",
    order: 5,
    domain: "workplace",
    domainLabel: DOMAIN_LABELS.workplace,
    domainLabelEn: DOMAIN_LABELS_EN.workplace,
    pressureLevel: "acute",
    pressureLabel: PRESSURE_LABELS.acute,
    pressureLabelEn: PRESSURE_LABELS_EN.acute,
    title: "أزمة مفاجئة قبل موعد التسليم",
    titleEn: "Sudden Technical Crisis Before a Deadline",
    vignette:
      "قبل ساعات قليلة من موعد تسليم نهائي حرج، يتعطل الملف الرئيسي أو يظهر خلل جوهري في النتائج التي عملتِ عليها، بينما ينتظر فريق العمل أو المسؤول الإرسال من جهتكِ.",
    vignetteMale:
      "قبل ساعات قليلة من موعد تسليم نهائي حرج، يتعطل الملف الرئيسي أو يظهر خلل جوهري في النتائج التي عملتَ عليها، بينما ينتظر فريق العمل أو المسؤول الإرسال من جهتكَ.",
    vignetteEn:
      "A few hours before a critical final deadline, the main file corrupts or a major flaw appears in your results while your team and supervisor are waiting on your delivery.",
    options: [
      {
        id: "A",
        text: "تجزئة المشكلة فوراً إلى خطوات دقيقة قابلة للحل، وإبلاغ الفريق بشفافية لطلب دعم تقني منظّم.",
        textMale: "تجزئة المشكلة فوراً إلى خطوات دقيقة قابلة للحل، وإبلاغ الفريق بشفافية لطلب دعم تقني منظّم.",
        textEn: "Break the problem down into actionable steps immediately and transparently update the team to coordinate technical help.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "التوقف لدقيقتين لتهدئة التوتر والتنفس بعمق قبل مراجعة النسخ الاحتياطية وخيارات الاسترجاع المتاحة بعقلانية.",
        textMale: "التوقف لدقيقتين لتهدئة التوتر والتنفس بعمق قبل مراجعة النسخ الاحتياطية وخيارات الاسترجاع المتاحة بعقلانية.",
        textEn: "Pause for two minutes to breathe and regulate rising stress before methodically checking backups and recovery options.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "الاندفاع للعمل المتواصل وحدكِ بالاعتماد على حدسكِ وخبرتكِ السريعة لإنقاذ الموقف قبل فوات الأوان.",
        textMale: "الاندفاع للعمل المتواصل وحدكَ بالاعتماد على حدسكَ وخبرتكَ السريعة لإنقاذ الموقف قبل فوات الأوان.",
        textEn: "Dive straight into non-stop solo work relying on gut instinct and quick experience to salvage what you can in time.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 2, emotionalRegulation: 1, analytical: 1, intuitive: 3 },
      },
      {
        id: "D",
        text: "الاتصال بزميلة أو شخص متمرّس تثقين به للاستعانة بخبرته وتخفيف وطأة الضغط في تلك اللحظة.",
        textMale: "الاتصال بزميل أو شخص متمرّس تثق به للاستعانة بخبرته وتخفيف وطأة الضغط في تلك اللحظة.",
        textEn: "Call a trusted, experienced colleague to draw on their expertise and share the pressure of the moment.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 2, analytical: 2, intuitive: 1 },
      },
      {
        id: "E",
        text: "الشعور بالارتباك والضغط الشديد والقلق المتصاعد من ردود فعل المسؤولين وتبعات التأخير.",
        textMale: "الشعور بالارتباك والضغط الشديد والقلق المتصاعد من ردود فعل المسؤولين وتبعات التأخير.",
        textEn: "Feel overwhelmed, paralyzed, and increasingly anxious about supervisors' reactions and the consequences of delay.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "التأجيل أو التهرّب من المواجهة والاعتذار بعذر عام لتفادي إظهار الخلل أمام الآخرين.",
        textMale: "التأجيل أو التهرّب من المواجهة والاعتذار بعذر عام لتفادي إظهار الخلل أمام الآخرين.",
        textEn: "Delay confronting the issue and offer a vague excuse to avoid exposing the error to others.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_06_family_mediation",
    order: 6,
    domain: "family",
    domainLabel: DOMAIN_LABELS.family,
    domainLabelEn: DOMAIN_LABELS_EN.family,
    pressureLevel: "high",
    pressureLabel: PRESSURE_LABELS.high,
    pressureLabelEn: PRESSURE_LABELS_EN.high,
    title: "الوساطة القسرية في نزاع عائلي",
    titleEn: "Forced Side-Taking in a Family Conflict",
    vignette:
      "ينشب خلاف حاد ومفاجئ بين شخصين مقرّبين داخل الأسرة، ويُطلب منكِ في ذروة الانفعال أن تحسمي الموقف فوراً وتُعلني وقوفكِ إلى جانب أحدهما ضد الآخر.",
    vignetteMale:
      "ينشب خلاف حاد ومفاجئ بين شخصين مقرّبين داخل الأسرة، ويُطلب منكَ في ذروة الانفعال أن تحسم الموقف فوراً وتُعلن وقوفكَ إلى جانب أحدهما ضد الآخر.",
    vignetteEn:
      "A sharp, sudden argument breaks out between two close family members, and in the heat of the moment you are pressured to immediately take sides and declare one of them right.",
    options: [
      {
        id: "A",
        text: "الاعتذار بلطف عن إصدار حكم فوري، واقتراح تهدئة النفوس أولاً ثم الاستماع لكل طرف على حدة لإيجاد حل عملي.",
        textMale: "الاعتذار بلطف عن إصدار حكم فوري، واقتراح تهدئة النفوس أولاً ثم الاستماع لكل طرف على حدة لإيجاد حل عملي.",
        textEn: "Politely decline to pass immediate judgment, suggesting everyone cool down first before listening to each side separately.",
        weights: { problemFocused: 3, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "تفكيك الخلاف بموضوعية وتلخيص نقاط الاتفاق والاختلاف بمحايدة لمساعدتهما على تجاوز الانفعال.",
        textMale: "تفكيك الخلاف بموضوعية وتلخيص نقاط الاتفاق والاختلاف بمحايدة لمساعدتهما على تجاوز الانفعال.",
        textEn: "Objectively break down the disagreement and summarize points of agreement and difference neutrally to de-escalate emotion.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "استحضار قيم التسامح وصلة الرحم لتلطيف الأجواء وتذكيرهما بمصلحة الأسرة قبل مواصلة النقاش.",
        textMale: "استحضار قيم التسامح وصلة الرحم لتلطيف الأجواء وتذكيرهما بمصلحة الأسرة قبل مواصلة النقاش.",
        textEn: "Invoke values of forgiveness and family ties to soften the atmosphere and remind both of shared family harmony.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 1, intuitive: 2 },
      },
      {
        id: "D",
        text: "الاستجابة لإحساسكِ المباشر في اللحظة نفسها وتأييد الطرف الذي شعرتِ أنه أكثر تأثراً أو تعرّضاً للظلم.",
        textMale: "الاستجابة لإحساسكَ المباشر في اللحظة نفسها وتأييد الطرف الذي شعرتَ أنه أكثر تأثراً أو تعرّضاً للظلم.",
        textEn: "Follow your immediate gut feeling and side with the person you sense is more hurt or wronged in that moment.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 1, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
      {
        id: "E",
        text: "التوتر من حدة الصراع ومحاولة إرضاء الطرفين بعبارات مجاملة لإنهاء الخلاف سريعاً ولو على حساب قناعتكِ.",
        textMale: "التوتر من حدة الصراع ومحاولة إرضاء الطرفين بعبارات مجاملة لإنهاء الخلاف سريعاً ولو على حساب قناعتكَ.",
        textEn: "Feel tense from the shouting and try to appease both sides with agreeable phrases just to end the conflict quickly.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "مغادرة الغرفة والانسحاب تماماً من الموقف لحماية أعصابكِ من الاستنزاف.",
        textMale: "مغادرة الغرفة والانسحاب تماماً من الموقف لحماية أعصابكَ من الاستنزاف.",
        textEn: "Leave the room and withdraw completely from the situation to protect your mental peace from exhaustion.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_07_emotional_setback",
    order: 7,
    domain: "emotional",
    domainLabel: DOMAIN_LABELS.emotional,
    domainLabelEn: DOMAIN_LABELS_EN.emotional,
    pressureLevel: "acute",
    pressureLabel: PRESSURE_LABELS.acute,
    pressureLabelEn: PRESSURE_LABELS_EN.acute,
    title: "الإخفاق في هدف طويل الأمد",
    titleEn: "Unexpected Setback on a Long-Term Goal",
    vignette:
      "تتلقّين خبراً غير متوقع بعدم قبولكِ أو خسارة فرصة سعيتِ إليها طويلاً، بينما تتراكم أمامكِ التزامات أسرية ومهنية يومية لا تحتمل التوقف.",
    vignetteMale:
      "تتلقّى خبراً غير متوقع بعدم قبولكَ أو خسارة فرصة سعيتَ إليها طويلاً، بينما تتراكم أمامكَ التزامات أسرية ومهنية يومية لا تحتمل التوقف.",
    vignetteEn:
      "You receive unexpected news of rejection or loss of an opportunity you worked toward for a long time, while pressing daily family and work obligations leave no room to pause.",
    options: [
      {
        id: "A",
        text: "مراجعة تفاصيل التجربة بعقلانية لاستخلاص الدروس العملية وبناء خطة بديلة قابلة للتنفيذ.",
        textMale: "مراجعة تفاصيل التجربة بعقلانية لاستخلاص الدروس العملية وبناء خطة بديلة قابلة للتنفيذ.",
        textEn: "Rationally review the experience to extract practical lessons and build a realistic alternative plan.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "منح نفسكِ وقتاً محدوداً لتقبّل مشاعر الحزن واللجوء إلى الدعاء والصبر، ثم إعادة ترتيب أولويات الأسبوع بواقعية.",
        textMale: "منح نفسكَ وقتاً محدوداً لتقبّل مشاعر الحزن واللجوء إلى الدعاء والصبر، ثم إعادة ترتيب أولويات الأسبوع بواقعية.",
        textEn: "Allow yourself brief space to accept sadness through patience and prayer, then realistically reorganize your week's priorities.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "C",
        text: "التواصل مع شخص موثوق (أم أو أخت أو صديقة) لمشاركة مشاعركِ وطلب الاحتواء المعنوي قبل التفكير في الخطوة التالية.",
        textMale: "التواصل مع شخص موثوق (أب أو أخ أو صديق) لمشاركة مشاعركَ وطلب الاحتواء المعنوي قبل التفكير في الخطوة التالية.",
        textEn: "Reach out to a trusted loved one or close friend to share your feelings and receive emotional support before deciding next steps.",
        weights: { problemFocused: 1, emotionFocused: 3, resilience: 2, emotionalRegulation: 2, analytical: 1, intuitive: 2 },
      },
      {
        id: "D",
        text: "تجاهل الألم تماماً والانغماس المفرط في العمل والمهام المنزلية فوراً لإغلاق باب التفكير في ما حدث.",
        textMale: "تجاهل الألم تماماً والانغماس المفرط في العمل والمسؤوليات اليومية فوراً لإغلاق باب التفكير في ما حدث.",
        textEn: "Ignore the pain completely and throw yourself excessively into work and daily chores to shut out thoughts of the setback.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 1, emotionalRegulation: 1, analytical: 1, intuitive: 2 },
      },
      {
        id: "E",
        text: "الاستسلام للشعور بالإحباط ولوم الذات وتأجيل الالتزامات اليومية لفترة.",
        textMale: "الاستسلام للشعور بالإحباط ولوم الذات وتأجيل الالتزامات اليومية لفترة.",
        textEn: "Give in to discouragement and self-blame, postponing daily responsibilities for a while.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 0, intuitive: 2 },
      },
      {
        id: "F",
        text: "اتخاذ قرار متسرّع بالتخلي عن هذا المسار نهائياً والبحث عن تغيير جذري فوري.",
        textMale: "اتخاذ قرار متسرّع بالتخلي عن هذا المسار نهائياً والبحث عن تغيير جذري فوري.",
        textEn: "Impulsively decide to abandon this path altogether and seek a drastic immediate change.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 1, emotionalRegulation: 0, analytical: 0, intuitive: 3 },
      },
    ],
  },
  {
    id: "scn_08_social_trust_breach",
    order: 8,
    domain: "social",
    domainLabel: DOMAIN_LABELS.social,
    domainLabelEn: DOMAIN_LABELS_EN.social,
    pressureLevel: "moderate",
    pressureLabel: PRESSURE_LABELS.moderate,
    pressureLabelEn: PRESSURE_LABELS_EN.moderate,
    title: "تجاوز حدود الخصوصية في الصداقة",
    titleEn: "Breach of Privacy in a Close Friendship",
    vignette:
      "تكتشفين أن صديقة مقرّبة نقلت تفصيلاً شخصياً ائتمنتِها عليه إلى دائرة أوسع مما سبّب لكِ إحراجاً، وتلتقين بها وجهاً لوجه للمرة الأولى بعد معرفتكِ بالأمر.",
    vignetteMale:
      "تكتشف أن صديقاً مقرّباً نقل تفصيلاً شخصياً ائتمنتَه عليه إلى دائرة أوسع مما سبّب لكَ إحراجاً، وتلتقي به وجهاً لوجه للمرة الأولى بعد معرفتكَ بالأمر.",
    vignetteEn:
      "You discover that a close friend shared a private personal matter you entrusted to them with a wider circle, causing you embarrassment, and you meet them face-to-face for the first time afterward.",
    options: [
      {
        id: "A",
        text: "توضيح ما وصلَ إليكِ بهدوء وصراحة، وطلب تفسير مباشر مع إعادة رسم حدود الثقة بينكما بوضوح.",
        textMale: "توضيح ما وصلَ إليكَ بهدوء وصراحة، وطلب تفسير مباشر مع إعادة رسم حدود الثقة بينكما بوضوح.",
        textEn: "Calmly and candidly state what you heard, ask for a direct explanation, and clearly re-establish trust boundaries.",
        weights: { problemFocused: 3, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "B",
        text: "مراقبة تبريرها ومقارنته بسجلّ علاقتكما السابق بموضوعية لتقييم هل ما حدث هفوة عابرة أم نمطاً متكرراً.",
        textMale: "مراقبة تبريره ومقارنته بسجلّ علاقتكما السابق بموضوعية لتقييم هل ما حدث هفوة عابرة أم نمطاً متكرراً.",
        textEn: "Objectively evaluate their explanation against your past relationship history to judge if it was a lapse or a pattern.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "التعامل بحذر ولطف مجتمعي مؤقتاً مع تقليص مساحة الخصوصية في حديثكِ معها مستقبلاً دون صدام علني.",
        textMale: "التعامل بحذر ولطف مجتمعي مؤقتاً مع تقليص مساحة الخصوصية في حديثكَ معه مستقبلاً دون صدام علني.",
        textEn: "Stay polite yet cautious for now while quietly reducing how much personal information you share in the future.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "D",
        text: "مواجهتها بتلقائية وعاطفة واضحة فور لقائها للتعبير عن حجم خيبة أملكِ في تلك اللحظة.",
        textMale: "مواجهته بتلقائية وعاطفة واضحة فور لقائه للتعبير عن حجم خيبة أملكَ في تلك اللحظة.",
        textEn: "Confront them spontaneously with visible emotion as soon as you meet to express how deeply let down you feel.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 1, emotionalRegulation: 0, analytical: 0, intuitive: 3 },
      },
      {
        id: "E",
        text: "الانسحاب التدريجي من العلاقة دون فتح الموضوع لتجنب الجدال المؤلم والحفاظ على هدوئكِ.",
        textMale: "الانسحاب التدريجي من العلاقة دون فتح الموضوع لتجنب الجدال المؤلم والحفاظ على هدوئكَ.",
        textEn: "Gradually distance yourself from the friendship without raising the issue to avoid painful confrontation.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "التماس العذر لها في داخلكِ وكتم الانزعاج لتفادي خسارة الصداقة رغم استمرار ألمكِ.",
        textMale: "التماس العذر له في داخلكَ وكتم الانزعاج لتفادي خسارة الصداقة رغم استمرار ألمكَ.",
        textEn: "Make excuses for them internally and suppress your hurt to avoid losing the friendship.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
  {
    id: "scn_09_caregiving_burnout",
    order: 9,
    domain: "family",
    domainLabel: DOMAIN_LABELS.family,
    domainLabelEn: DOMAIN_LABELS_EN.family,
    pressureLevel: "acute",
    pressureLabel: PRESSURE_LABELS.acute,
    pressureLabelEn: PRESSURE_LABELS_EN.acute,
    title: "تراكم أعباء الرعاية والمسؤوليات الأسرية",
    titleEn: "Accumulated Family & Caregiving Burnout",
    vignette:
      "تتراكم عليكِ واجبات رعاية الأسرة والبيت والتزامات العمل أو الدراسة في آنٍ واحد حتى تشعرين باستنزاف جسدي ونفسي واضح، بينما يتوقع المحيطون استمرار عطائكِ المعتاد دون تقصير.",
    vignetteMale:
      "تتراكم عليكَ مسؤوليات إعالة الأسرة والتزاماتها المادية والاجتماعية وضغوط العمل في آنٍ واحد حتى تشعر باستنزاف جسدي ونفسي واضح، بينما يتوقع المحيطون استمرار عطائكَ المعتاد دون تقصير.",
    vignetteEn:
      "Family duties, household or financial responsibilities, and work demands pile up all at once until you feel physically and emotionally drained, while those around you expect your usual output without interruption.",
    options: [
      {
        id: "A",
        text: "إعادة جدولة الأولويات بوضوح، وطلب تقاسم المهام عملياً مع أفراد الأسرة بدل تحمّل العبء وحدكِ.",
        textMale: "إعادة جدولة الأولويات بوضوح، ومصارحة أفراد الأسرة لتقاسم المسؤوليات أو تقليص النفقات غير الضرورية بدل تحمّل العبء وحدكَ.",
        textEn: "Clearly reprioritize tasks and ask family members to share practical responsibilities instead of carrying the load alone.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "التعبير الصادق والهادئ عن حدود طاقتكِ الجسدية والنفسية في هذه المرحلة دون شعور بالذنب.",
        textMale: "التعبير الصادق والهادئ عن حدود طاقتكَ الجسدية والنفسية في هذه المرحلة دون شعور بالتقصير.",
        textEn: "Calmly and honestly communicate the limits of your physical and emotional energy right now without guilt.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "C",
        text: "الاحتساب والصبر ومحاولة استغلال فترات قصيرة للراحة النفسية أو الروحية لاستعادة التوازن ومواصلة العطاء.",
        textMale: "الاحتساب والصبر ومحاولة استغلال فترات قصيرة للراحة النفسية أو الروحية لاستعادة التوازن ومواصلة العطاء.",
        textEn: "Draw on patience, faith, and brief moments of spiritual or mental rest to restore balance and keep going.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 1, intuitive: 2 },
      },
      {
        id: "D",
        text: "الاستعانة بشخص قريب (أم، أخت، قريبة) أو خدمة مساندة مؤقتة لتخفيف الضغط حتى تتعافي.",
        textMale: "الاستعانة بشخص قريب وموثوق (أب، أخ، صديق) لمؤازرتكَ عملياً أو معنوياً حتى تتجاوز هذه المرحلة.",
        textEn: "Seek temporary practical or moral support from a trusted close relative or friend until you recover.",
        weights: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 2, analytical: 2, intuitive: 1 },
      },
      {
        id: "E",
        text: "الضغط على نفسكِ بصمت وتحمّل كل المهام خوفاً من التقصير أو نظرة المحيطين.",
        textMale: "الضغط على نفسكَ بصمت وتحمّل كل الأعباء خوفاً من الظهور بمظهر العجز أمام المحيطين.",
        textEn: "Push yourself silently and shoulder every burden alone out of fear of appearing weak or falling short.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
      {
        id: "F",
        text: "الانفعال السريع أو التوتر الحاد عند أبسط موقف بسبب امتلاء الكأس النفسي والشعور بالعجز.",
        textMale: "الانفعال السريع أو العصبية الحادة عند أبسط موقف بسبب امتلاء الكأس النفسي والشعور بالعجز.",
        textEn: "React with sudden irritability or sharp frustration at minor triggers due to emotional overload.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 0, intuitive: 3 },
      },
    ],
  },
  {
    id: "scn_10_reputation_rumor",
    order: 10,
    domain: "social",
    domainLabel: DOMAIN_LABELS.social,
    domainLabelEn: DOMAIN_LABELS_EN.social,
    pressureLevel: "high",
    pressureLabel: PRESSURE_LABELS.high,
    pressureLabelEn: PRESSURE_LABELS_EN.high,
    title: "مواجهة تأويل خاطئ أو كلام متداول في المحيط",
    titleEn: "Handling a Rumor or Misinterpretation in Your Circle",
    vignette:
      "يصلكِ خبر بأن حديثاً مغلوطاً أو تأويلاً غير دقيق عن تصرّف أو قرار اتخذتِه يُتداول في محيطكِ الاجتماعي أو المهني وقد يسيء إلى صورتكِ أمام من يهمّكِ أمرهم.",
    vignetteMale:
      "يصلكَ خبر بأن حديثاً مغلوطاً أو تأويلاً غير دقيق عن تصرّف أو قرار اتخذتَه يُتداول في محيطكَ الاجتماعي أو المهني وقد يسيء إلى صورتكَ أمام من يهمّكَ أمرهم.",
    vignetteEn:
      "Word reaches you that an inaccurate rumor or misinterpretation about a decision you made is circulating in your social or professional circle and may harm your reputation.",
    options: [
      {
        id: "A",
        text: "التحقق من مصدر الكلام بهدوء وتوضيح الحقائق مباشرة للأشخاص المعنيين بالأدلة دون الدخول في مهاترات.",
        textMale: "التحقق من مصدر الكلام بهدوء وتوضيح الحقائق مباشرة للأشخاص المعنيين بالأدلة دون الدخول في مهاترات.",
        textEn: "Calmly verify the source and clarify the facts directly to those concerned using clear evidence without engaging in petty arguments.",
        weights: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "B",
        text: "استشارة شخص حكيم تثقين برأيه لتحديد هل يستحق الأمر التوضيح أم أن التجاهل أبلغ وأحفظ للهيبة.",
        textMale: "استشارة شخص حكيم تثق برأيه لتحديد هل يستحق الأمر التوضيح أم أن التجاهل أبلغ وأحفظ للهيبة.",
        textEn: "Consult a wise, trusted person to evaluate whether the rumor merits clarification or is better ignored with dignity.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
      },
      {
        id: "C",
        text: "التفويض والاطمئنان الداخلي بأن سلوككِ الثابت عبر الوقت سيكشف الحقيقة، مع تجنّب استنزاف طاقتكِ في تبرير متكرر.",
        textMale: "التفويض والاطمئنان الداخلي بأن سلوكَكَ الثابت عبر الوقت سيكشف الحقيقة، مع تجنّب استنزاف طاقتكَ في تبرير متكرر.",
        textEn: "Trust that your consistent character over time will reveal the truth, avoiding exhausting repetitive self-defense.",
        weights: { problemFocused: 1, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
      },
      {
        id: "D",
        text: "الرد الحاسم والسريع على من نقل الكلام لردّ الاعتبار وإيقاف التداول فوراً.",
        textMale: "الرد الحاسم والسريع على من نقل الكلام لردّ الاعتبار وإيقاف التداول فوراً.",
        textEn: "Confront the person spreading the talk swiftly and decisively to restore your standing immediately.",
        weights: { problemFocused: 2, emotionFocused: 1, resilience: 2, emotionalRegulation: 1, analytical: 0, intuitive: 3 },
      },
      {
        id: "E",
        text: "الشعور بقلق مستمر من نظرة الناس والانشغال بتتبع ما يُقال عنكِ دون القدرة على الرد.",
        textMale: "الشعور بقلق مستمر من نظرة الناس والانشغال بتتبع ما يُقال عنكَ دون القدرة على الرد.",
        textEn: "Feel persistent anxiety about people's opinions and obsessively monitor what is being said without acting.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 1, intuitive: 2 },
      },
      {
        id: "F",
        text: "الابتعاد والانعزال عن المحيط مؤقتاً لتفادي نظرات الآخرين وأسئلتهم.",
        textMale: "الابتعاد والانعزال عن المحيط مؤقتاً لتفادي نظرات الآخرين وأسئلتهم.",
        textEn: "Pull away and isolate yourself temporarily from your circle to avoid people's stares and questions.",
        weights: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 1, analytical: 0, intuitive: 2 },
      },
    ],
  },
];

export const SCENARIO_MAP = new Map(SCENARIOS.map((s) => [s.id, s]));
