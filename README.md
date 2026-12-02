# אתר תדמית וקטלוג פרויקטים — חברת נדל"ן (Real Estate Practice)

מערכת Full-Stack להצגת פרויקטי נדל"ן, ניהול קטגוריות דינמי, קליטת לידים והצגת מידע תדמיתי בעברית מלאה (RTL).

---

## 1. ארכיטקטורה וטכנולוגיות (Tech Stack)

- **Frontend:** React + TypeScript + Vite + Tailwind CSS (תמיכה מלאה בעברית מימין לשמאל — `dir="rtl"`).
- **Backend:** Node.js + Express + TypeScript (מבנה מודולרי: `routes`, `controllers`, `models`, `middleware`).
- **Database:** MongoDB (Mongoose ODM) לשמירת פרויקטים ופניות צור קשר.
- **Media Storage:** Cloudinary לניהול ואופטימיזציה של תמונות הפרויקטים.
- **Deployment Architecture (יעד פרודקשן):**
  - Frontend: Vercel
  - Backend: Render
  - Database: MongoDB Atlas

---

## 2. מבנה התיקיות בפרויקט (Folder Structure)

```text
real-estate-practice/
├── client/                  # אפליקציית צד לקוח (React + TypeScript + Vite)
│   ├── src/
│   │   ├── components/      # קומפוננטות משותפות (Navbar, Footer, ProjectCard, FilterBar)
│   │   ├── pages/           # עמודי האתר (Home, Projects, ProjectDetails, About, Contact)
│   │   ├── services/        # קריאות API לשרת (Axios / Fetch)
│   │   ├── types/           # הגדרות טיפוסים ב-TypeScript (Project, Lead)
│   │   └── data/            # נתוני דמה (Mock Data) לשלב הפיתוח הראשוני
├── server/                  # שרת צד אחורי (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── models/          # סכמות Mongoose (Project.ts, Lead.ts)
│   │   ├── routes/          # נתיבי REST API
│   │   ├── controllers/     # לוגיקה עסקית וטיפול בשגיאות
│   │   └── index.ts         # נקודת כניסה והגדרות שרת
└── README.md                # מסמך אפיון וארכיטקטורה ראשי
```
