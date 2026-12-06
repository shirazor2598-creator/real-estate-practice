export type ProjectCategory = 'הכול' | 'מגורים' | 'משרדים ומסחר' | 'התחדשות עירונית'

export type ProjectStatus = 'בשיווק' | 'בבנייה מתקדמת' | 'אוכלס'

export interface Project {
  id: string
  title: string
  location: string
  category: Exclude<ProjectCategory, 'הכול'>
  status: ProjectStatus
  /** Scope as display text: housing units or floor area, e.g. '36 יחידות דיור' / '9,500 מ"ר' */
  units: string
  /** Apartment mix (or floor-space mix for offices), e.g. 'דירות 4, 5 חדרים, דירות גן ופנטהאוזים' */
  apartmentMix: string
  /** Estimated occupancy, e.g. 'רבעון 3, 2027', or 'אוכלס בהצלחה, 2023' once occupied */
  estimatedOccupancy: string
  /** 3–4 headline technical-spec items */
  technicalSpecs: string[]
  architect: string
  description: string
  /** Main image (card + first gallery slide) */
  imageUrl: string
  /** Additional gallery images, shown after the main image in the project modal */
  gallery: string[]
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'הכול',
  'מגורים',
  'משרדים ומסחר',
  'התחדשות עירונית',
]

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?w=1200&q=80&auto=format&fit=crop`

// Placeholder data — projects and architect names are illustrative only.
export const PROJECTS: Project[] = [
  {
    id: 'villot-hagefen',
    title: 'וילות הגפן',
    location: 'קיסריה',
    category: 'מגורים',
    status: 'אוכלס',
    units: '14 וילות',
    apartmentMix: 'וילות 6–7 חדרים בנות 2 קומות ומרתף',
    estimatedOccupancy: 'אוכלס בהצלחה, 2023',
    technicalSpecs: [
      'בריכת שחייה פרטית מחוממת בכל וילה',
      'חיפוי אבן טבעית וחלונות אלומיניום בבידוד תרמי',
      'מיזוג VRF מרכזי ומערכת בית חכם',
      'גינה מעוצבת עם מערכת השקיה ממוחשבת',
    ],
    architect: 'סטודיו קו ישר אדריכלים',
    description:
      'שכונת וילות פרטיות במרחק הליכה מהים, בתכנון אדריכלי נקי של קווים אופקיים, חזיתות אבן בהירה וחלונות ויטרינה מהרצפה עד התקרה. לכל וילה גינה פרטית, בריכת שחייה ומרתף אירוח, ומערכות בית חכם בסטנדרט המתקדם ביותר.',
    imageUrl: unsplash('photo-1512917774080-9991f1c4c750'),
    gallery: [
      unsplash('photo-1613490493576-7fde63acd811'),
      unsplash('photo-1600573472550-8090b5e0745e'),
      unsplash('photo-1600566752355-35792bedcfea'),
    ],
  },
  {
    id: 'beit-haetz',
    title: 'בית העץ',
    location: 'הרצליה פיתוח',
    category: 'מגורים',
    status: 'בשיווק',
    units: '8 יחידות דיור',
    apartmentMix: 'דירות גן 5 חדרים ופנטהאוזים 6 חדרים',
    estimatedOccupancy: 'רבעון 2, 2028',
    technicalSpecs: [
      'מיזוג VRF מרכזי ומערכת בית חכם',
      'חיפוי עץ טבעי ובטון אדריכלי חשוף',
      'חניון תת-קרקעי עם הכנה לעמדות טעינה לרכב חשמלי',
      'מטבח מעוצב עם משטחי אבן וכלים משולבים',
    ],
    architect: 'אטלייה אבן לבנה',
    description:
      'פרויקט בוטיק של שמונה דירות גן ופנטהאוז בלבד, המשלב חיפויי עץ טבעי, בטון חשוף וזכוכית. הבניין מתוכנן סביב חצר פנימית ירוקה, עם חניה תת-קרקעית, לובי מעוצב בגובה כפול ומפרט טכני מוקפד בכל פרט.',
    imageUrl: unsplash('photo-1600566753190-17f0baa2a6c3'),
    gallery: [
      unsplash('photo-1600607687939-ce8a6c25118c'),
      unsplash('photo-1554995207-c18c203602cb'),
      unsplash('photo-1484154218962-a197022b5858'),
    ],
  },
  {
    id: 'marom-city',
    title: 'מרום סיטי',
    location: 'רמת גן, מתחם הבורסה',
    category: 'משרדים ומסחר',
    status: 'בבנייה מתקדמת',
    units: '42,000 מ"ר',
    apartmentMix: 'קומות משרדים גמישות 400–1,800 מ"ר, קומות מסחר והסעדה',
    estimatedOccupancy: 'רבעון 4, 2027',
    technicalSpecs: [
      'מעטפת זכוכית כפולה בתקן בנייה ירוקה',
      '8 מעליות מהירות עם מערכת שליטה חכמה',
      'חניון תת-קרקעי בן 5 מפלסים עם עמדות טעינה',
      'גנרטור לגיבוי מלא של מערכות הבניין',
    ],
    architect: 'גבהים אדריכלות ותכנון',
    description:
      'מגדל משרדים בן 38 קומות בלב מתחם הבורסה, עם קומות מסחר ומסעדות בבסיסו ולובי כניסה בגובה שלוש קומות. הבניין מתוכנן לעמוד בתקן בנייה ירוקה מחמיר, עם קומות משרדים גמישות, מרפסות גג ונגישות ישירה לרכבת הקלה.',
    imageUrl: unsplash('photo-1486406146926-c627a92ad1ab'),
    gallery: [
      unsplash('photo-1582407947304-fd86f028f716'),
      unsplash('photo-1497215728101-856f4ea42174'),
      unsplash('photo-1431540015161-0bf868a2d407'),
    ],
  },
  {
    id: 'kiryat-hachadshanut',
    title: 'קריית החדשנות',
    location: 'פתח תקווה',
    category: 'משרדים ומסחר',
    status: 'אוכלס',
    units: '9,500 מ"ר',
    apartmentMix: 'קומות משרדים 1,000–1,200 מ"ר, אולם כנסים ומתחם הסעדה',
    estimatedOccupancy: 'אוכלס בהצלחה, 2024',
    technicalSpecs: [
      'תקרות גבוהות ותאורת LED חכמה',
      'מיזוג VRF מרכזי עם בקרה נפרדת לכל קומה',
      'תשתית תקשורת סיבים אופטיים',
      'חניון תת-קרקעי עם עמדות טעינה ומתקני אופניים',
    ],
    architect: 'מרחב אדריכלים',
    description:
      'בניין משרדי הייטק בן 8 קומות, המותאם לחברות טכנולוגיה צומחות. חללי עבודה פתוחים, תקרות גבוהות ותאורה טבעית לאורך כל היום, לצד חדרי ישיבות, מתחמי הסעדה ואולם כנסים משותף לכלל הדיירים.',
    imageUrl: unsplash('photo-1497366216548-37526070297c'),
    gallery: [
      unsplash('photo-1497366811353-6870744d04b2'),
      unsplash('photo-1524758631624-e2822e304c36'),
      unsplash('photo-1504384308090-c894fdcc538d'),
    ],
  },
  {
    id: 'mitcham-herzl',
    title: 'מתחם הרצל',
    location: 'ראשון לציון',
    category: 'התחדשות עירונית',
    status: 'בבנייה מתקדמת',
    units: '126 יחידות דיור',
    apartmentMix: 'דירות 4 ו-5 חדרים, דירות גן ופנטהאוזים',
    estimatedOccupancy: 'רבעון 3, 2027',
    technicalSpecs: [
      'ממ"ד ומרפסת שמש בכל דירה',
      'חיפוי אבן טבעית ולובי כניסה בגובה כפול',
      'חניון תת-קרקעי עם הכנה לעמדות טעינה לרכב חשמלי',
      'מעליות שבת ומערכת אינטרקום חכמה',
    ],
    architect: 'קו רקיע תכנון עירוני',
    description:
      'פרויקט פינוי-בינוי שבמסגרתו שלושה בניינים ישנים בני 40 דירות מוחלפים בשני בנייני מגורים מודרניים. כל בעלי הדירות המקוריים מקבלים דירה חדשה וגדולה יותר עם ממ"ד, מרפסת וחניה, ובמתחם משולבים גינה ציבורית ושטחי מסחר שכונתיים.',
    imageUrl: unsplash('photo-1545324418-cc1a3fa10c00'),
    gallery: [
      unsplash('photo-1515263487990-61b07816b324'),
      unsplash('photo-1618221195710-dd6b41faaea6'),
      unsplash('photo-1493809842364-78817add7ffb'),
    ],
  },
  {
    id: 'jabotinsky-14',
    title: 'ז\'בוטינסקי 14',
    location: 'גבעתיים',
    category: 'התחדשות עירונית',
    status: 'בשיווק',
    units: '36 יחידות דיור',
    apartmentMix: 'דירות 3, 4 ו-5 חדרים ופנטהאוזים עם מרפסות גג',
    estimatedOccupancy: 'רבעון 1, 2029',
    technicalSpecs: [
      'חיפוי לבנים חמות ואלומיניום אדריכלי',
      'הכנה למיזוג VRF מרכזי בכל דירה',
      'חניון תת-קרקעי עם עמדות טעינה',
      'מעליות שבת ולובי בעיצוב מעצב פנים',
    ],
    architect: 'סטודיו קו ישר אדריכלים',
    description:
      'פרויקט הריסה ובנייה מחדש (תמ"א 38/2) ברחוב מבוקש בגבעתיים. בניין משנות ה-60 יוחלף בבניין בן 9 קומות בחיפוי לבנים חמות, עם לובי מפואר, מעליות שבת, חניון תת-קרקעי ודירות פנטהאוז עם מרפסות גג.',
    imageUrl: unsplash('photo-1574362848149-11496d93a7c7'),
    gallery: [
      unsplash('photo-1460317442991-0ec209397118'),
      unsplash('photo-1522708323590-d24dbb6b0267'),
      unsplash('photo-1556911220-bff31c812dba'),
    ],
  },
]
