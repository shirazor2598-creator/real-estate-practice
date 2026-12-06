import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '../data/projects'
import Logo from './Logo'

/**
 * Print-only technical spec sheet for one project.
 * Hidden on screen; shown (alone) only while printing with the
 * `printing-spec` class on <html> — see printSpecSheet() and index.css.
 * Rendered straight into <body> so the print rules can hide everything else.
 */
function SpecSheet({ project }: { project: Project }) {
  // Date the sheet is produced (captured once, when the project is opened)
  const [today] = useState(() => new Date().toLocaleDateString('he-IL'))
  const scopeLabel = project.category === 'משרדים ומסחר' ? 'תמהיל שטחים' : 'תמהיל דירות'

  const keyData = [
    { label: 'מיקום', value: project.location },
    { label: 'סטטוס', value: project.status },
    { label: 'היקף', value: project.units },
    { label: 'צפי אכלוס', value: project.estimatedOccupancy },
    { label: scopeLabel, value: project.apartmentMix },
    { label: 'אדריכל', value: project.architect },
  ]

  return createPortal(
    <div className="print-only text-brand-dark" dir="rtl">
      <header className="flex items-end justify-between border-b-2 border-brand-dark pb-4">
        <Logo />
        <div className="text-left text-sm">
          <p className="font-bold">מפרט טכני</p>
          <p className="text-brand-dark/70">הופק בתאריך {today}</p>
        </div>
      </header>

      <section className="mt-6">
        <p className="text-sm font-medium text-brand-medium">{project.category}</p>
        <h1 className="mt-1 text-3xl font-extrabold">{project.title}</h1>
      </section>

      <img src={project.imageUrl} alt="" className="mt-5 h-64 w-full rounded-sm object-cover" />

      <section className="mt-6">
        <h2 className="border-b border-brand-medium/40 pb-1.5 text-base font-bold">נתוני מפתח</h2>
        <dl className="mt-3 grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
          {keyData.map((item) => (
            <div key={item.label} className="flex gap-2">
              <dt className="w-24 shrink-0 font-medium text-brand-medium">{item.label}</dt>
              <dd className="font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-brand-medium/40 pb-1.5 text-base font-bold">מפרט טכני</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {project.technicalSpecs.map((spec) => (
            <li key={spec} className="flex gap-2">
              <span className="font-bold text-brand-medium">✓</span>
              {spec}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-brand-medium/40 pb-1.5 text-base font-bold">על הפרויקט</h2>
        <p className="mt-3 text-sm leading-relaxed">{project.description}</p>
      </section>

      <footer className="mt-8 border-t border-brand-medium/40 pt-3 text-xs text-brand-dark/70">
        <p>
          המפרט להמחשה בלבד ואינו מהווה חלק מהסכם מכר. המפרט המחייב הוא המפרט המצורף להסכם. החברה רשאית
          לבצע שינויים בכפוף לכל דין.
        </p>
        <p className="mt-1 font-medium text-brand-dark">מרום יזמות ונדל"ן</p>
      </footer>
    </div>,
    document.body,
  )
}

export default SpecSheet
