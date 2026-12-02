import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsSection from './components/ProjectsSection'
import ProcessSection from './components/ProcessSection'
import AboutSection from './components/AboutSection'
import TestimonialsSection from './components/TestimonialsSection'
import ContactSection from './components/ContactSection'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import AccessibilityMenu from './components/AccessibilityMenu'

function App() {
  // Project chosen in the project modal ("I'm interested"), passed on to the contact form
  const [selectedProjectForInquiry, setSelectedProjectForInquiry] = useState<string | null>(null)

  return (
    <>
      <Navbar />
      <Hero />
      <ProjectsSection onProjectInquiry={setSelectedProjectForInquiry} />
      <ProcessSection />
      <AboutSection />
      <TestimonialsSection />
      <ContactSection
        selectedProjectForInquiry={selectedProjectForInquiry}
        onClearProject={() => setSelectedProjectForInquiry(null)}
      />
      <Footer />
      <FloatingWhatsApp />
      <AccessibilityMenu />
    </>
  )
}

export default App
