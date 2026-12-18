export interface DemographicOption {
  value: string;
  label: string;
  labelEn: string;
}

export interface DemographicFieldDef {
  key: "ageBracket" | "maritalStatus" | "educationLevel" | "employmentStatus";
  label: string;
  labelEn: string;
  options: DemographicOption[];
}

export const GENDER_OPTIONS = [
  { value: "female", label: "أنثى (المرأة)", labelEn: "Female" },
  { value: "male", label: "ذكر (الرجل)", labelEn: "Male" },
] as const;

export const DEMOGRAPHIC_FIELDS: DemographicFieldDef[] = [
  {
    key: "ageBracket",
    label: "الفئة العمرية",
    labelEn: "Age Bracket",
    options: [
      { value: "18_24", label: "18 – 24 سنة", labelEn: "18 – 24 years" },
      { value: "25_34", label: "25 – 34 سنة", labelEn: "25 – 34 years" },
      { value: "35_44", label: "35 – 44 سنة", labelEn: "35 – 44 years" },
      { value: "45_54", label: "45 – 54 سنة", labelEn: "45 – 54 years" },
      { value: "55_plus", label: "55 سنة فأكثر", labelEn: "55 years and above" },
    ],
  },
  {
    key: "maritalStatus",
    label: "الحالة الاجتماعية",
    labelEn: "Marital Status",
    options: [
      { value: "single", label: "أعزب / عزباء", labelEn: "Single" },
      { value: "engaged", label: "خاطب / مخطوبة", labelEn: "Engaged" },
      { value: "married", label: "متزوج / متزوجة", labelEn: "Married" },
      { value: "divorced", label: "مطلّق / مطلّقة", labelEn: "Divorced" },
      { value: "widowed", label: "أرمل / أرملة", labelEn: "Widowed" },
    ],
  },
  {
    key: "educationLevel",
    label: "المستوى التعليمي",
    labelEn: "Education Level",
    options: [
      { value: "high_school_or_less", label: "ثانوي فأقل", labelEn: "High school or less" },
      { value: "diploma", label: "دبلوم / تكوين مهني", labelEn: "Diploma / Vocational" },
      { value: "bachelor", label: "جامعي (بكالوريوس / ليسانس)", labelEn: "Bachelor's degree" },
      { value: "master_phd", label: "دراسات عليا (ماجستير / دكتوراه)", labelEn: "Postgraduate (Master's / PhD)" },
    ],
  },
  {
    key: "employmentStatus",
    label: "الوضع المهني",
    labelEn: "Employment Status",
    options: [
      { value: "student", label: "طالب / طالبة", labelEn: "Student" },
      { value: "employed_full", label: "موظف / موظفة بدوام كامل", labelEn: "Employed full-time" },
      { value: "employed_part", label: "عمل بدوام جزئي", labelEn: "Employed part-time" },
      { value: "self_employed", label: "عمل حر / ريادة أعمال", labelEn: "Self-employed / Business" },
      { value: "homemaker", label: "ربّة منزل / تفرّغ أسري", labelEn: "Homemaker / Caregiver" },
      { value: "seeking_work", label: "باحث / باحثة عن عمل", labelEn: "Seeking employment" },
    ],
  },
];
