# دراسة أنماط التفكير وآليات التكيّف النفسي تحت الضغط

منصة بحثية مبنية بـ **Next.js (App Router + TypeScript + Tailwind CSS)** و**Prisma ORM + SQLite** لجمع البيانات السلوكية والسيكومترية باللغة العربية (`RTL`).

## التشغيل المحلي السريع

```bash
npm install
npx prisma migrate dev
npm run dev
```

- صفحة المشاركة: `http://localhost:3000`
- لوحة تحكم الباحثة: `http://localhost:3000/admin`
- كلمة مرور لوحة الباحثة تُقرأ من متغير البيئة `ADMIN_PASSWORD` في ملف `.env`.

## التحويل إلى PostgreSQL / Supabase في الإنتاج

1. غيّر `provider = "sqlite"` إلى `provider = "postgresql"` في `prisma/schema.prisma`.
2. حدّث `DATABASE_URL` في بيئة الإنتاج إلى رابط PostgreSQL/Supabase.
3. نفّذ `npx prisma migrate deploy` ثم `npm run build && npm run start`.

## تحليل البيانات المصدّرة (Python Pandas / SPSS)

- من `/admin` يمكنك تنزيل ملف **CSV (UTF-8 BOM)** أو **JSON** أو ملف أوامر **SPSS (`.sps`)** الجاهز لتعريف المتغيرات.
- مثال في Python:
  ```python
  import pandas as pd
  df = pd.read_csv("coping-study-export.csv")
  df.groupby("age_bracket")[["problem_focused_score", "resilience_score", "mean_reaction_time_ms"]].mean()
  ```
