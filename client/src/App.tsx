import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import StatsStrip from './components/StatsStrip'
import ProjectsSection from './components/ProjectsSection'
import ProcessSection from './components/ProcessSection'
import AboutSection from './components/AboutSection'
import TestimonialsSection from './components/TestimonialsSection'
import FAQSection from './components/FAQSection'
import ContactSection from './components/ContactSection'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import AccessibilityMenu from './components/AccessibilityMenu'
import TenantPortalModal from './components/TenantPortalModal'

function App() {
  // Project chosen in the project modal ("I'm interested"), passed on to the contact form
  const [selectedProjectForInquiry, setSelectedProjectForInquiry] = useState<string | null>(null)
  // Tenant portal modal, opened from the navbar's "אזור דיירים" button
  const [isTenantPortalOpen, setIsTenantPortalOpen] = useState(false)

  return (
    <>
      <Navbar onOpenTenantPortal={() => setIsTenantPortalOpen(true)} />
      <Hero />
      <StatsStrip />
      <ProjectsSection onProjectInquiry={setSelectedProjectForInquiry} />
      <ProcessSection />
      <AboutSection />
      <TestimonialsSection />
      <FAQSection />
      <ContactSection
        selectedProjectForInquiry={selectedProjectForInquiry}
        onClearProject={() => setSelectedProjectForInquiry(null)}
      />
      <Footer />
      <FloatingWhatsApp />
      <AccessibilityMenu />
      <TenantPortalModal isOpen={isTenantPortalOpen} onClose={() => setIsTenantPortalOpen(false)} />
    </>
  )
}

export default App
