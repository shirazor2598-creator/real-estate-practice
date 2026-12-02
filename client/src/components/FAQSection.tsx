import { useState } from 'react'
import ScrollReveal from './ScrollReveal'

interface FAQItem {
  question: string
  answer: string
}

// General information only — not legal advice. Have the company's legal counsel review before launch.
const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'אילו ערבויות ניתנות לרוכשים ולבעלי דירות?',
    answer:
      'רוכשי דירות מקבלים בטוחה לכל תשלום ששולם על חשבון המחיר, בהתאם לחוק המכר (הבטחת השקעות של רוכשי דירות) — לרוב ערבות בנקאית מהבנק המלווה את הפרויקט. בפרויקטים של התחדשות עירונית, בעלי הדירות מקבלים חבילת ערבויות מלאה: ערבות חוק מכר לדירה החדשה, ערבות להבטחת דמי השכירות לתקופת הבנייה וערבויות נוספות לפי ההסכם, כך שהזכויות מוגנות בכל שלב.',
  },
  {
    question: 'כיצד נקבע לוח הזמנים בפרויקט תמ"א 38 או פינוי-בינוי?',
    answer:
      'לוח הזמנים מורכב משלושה שלבים עיקריים: החתמת בעלי הדירות וגיבוש ההסכם, הליך התכנון והרישוי מול הוועדה המקומית, ותקופת הבנייה עצמה. משך הרישוי משתנה בין רשויות ופרויקטים, ולכן אנו מציגים לבעלי הדירות לוח זמנים מפורט כבר בשלב ההסכם ומעדכנים באופן שוטף על כל אבן דרך — ללא הפתעות.',
  },
  {
    question: 'האם ניתן לבצע שינויי דיירים ותכנון פנים?',
    answer:
      'כן. בשלב הביצוע נפתח חלון זמן מוגדר לשינויי דיירים, שבו ניתן לתאם שינויים במחיצות, בנקודות חשמל ואינסטלציה ובבחירת חומרי גמר מתוך מגוון ספקים. כל רוכש מקבל פגישה אישית עם מנהל הדיירים, תוכנית מעודכנת ומחירון שקוף לכל שינוי, כדי לקבל החלטות בראש שקט.',
  },
  {
    question: 'מי מממן את מפקח הדיירים והייעוץ המשפטי?',
    answer:
      'בפרויקטים של התחדשות עירונית, שכר עורך הדין המייצג את בעלי הדירות ושכר המפקח ההנדסי מטעמם ממומנים על ידי החברה, כמקובל בענף ובהתאם להסכם. בעלי הדירות בוחרים את אנשי המקצוע שמייצגים אותם, והם פועלים לטובתם בלבד — לאורך כל התכנון, הבנייה והמסירה.',
  },
  {
    question: 'מה כולל ליווי הבדק לאחר מסירת הדירה?',
    answer:
      'לאחר המסירה מתחילות תקופות הבדק והאחריות הקבועות בחוק המכר (דירות), המשתנות לפי סוג הליקוי. במהלכן מחלקת השירות שלנו מטפלת בכל קריאה: פתיחת קריאה באזור הדיירים, תיאום ביקור טכנאי ומעקב עד לסגירת הטיפול. בנוסף, כל דייר מקבל תיק דייר מלא עם הוראות תחזוקה, אחריות יצרנים ופרטי קשר לכל ספק.',
  },
]

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="border-t border-brand-medium/15 bg-brand-light">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        {/* Right side (RTL start): header */}
        <ScrollReveal className="lg:col-span-4">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">שאלות נפוצות</span>
          </div>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-brand-dark sm:text-5xl">
            כל מה שחשוב לדעת
          </h2>
          <p className="mt-6 text-lg leading-relaxed font-light text-brand-dark/80">
            ריכזנו את התשובות לשאלות שרוכשים ובעלי דירות שואלים אותנו לרוב — מערבויות ולוחות זמנים ועד ליווי
            לאחר המסירה.
          </p>
          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-2 border-b border-brand-medium/50 pb-1 text-sm font-medium text-brand-dark transition-colors duration-300 hover:border-brand-dark"
          >
            לא מצאתם תשובה? דברו איתנו
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </a>
        </ScrollReveal>

        {/* Left side (RTL end): accordion */}
        <ScrollReveal delay={150} className="lg:col-span-8">
          <ul className="divide-y divide-brand-medium/20 border-y border-brand-medium/20">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index
              const buttonId = `faq-question-${index}`
              const panelId = `faq-answer-${index}`

              return (
                <li key={item.question}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="group flex w-full items-center justify-between gap-6 py-6 text-start"
                    >
                      <span
                        className={`text-lg font-bold transition-colors duration-300 sm:text-xl ${
                          isOpen ? 'text-brand-dark' : 'text-brand-dark/85 group-hover:text-brand-dark'
                        }`}
                      >
                        {item.question}
                      </span>
                      {/* "+" that rotates into "×" when open */}
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? 'rotate-45 border-brand-dark bg-brand-dark text-brand-light'
                            : 'border-brand-medium/40 text-brand-dark group-hover:border-brand-dark'
                        }`}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  {/* Smooth height animation: grid rows 0fr -> 1fr */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    inert={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-3xl pb-7 leading-relaxed font-light text-brand-dark/80">{item.answer}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default FAQSection
