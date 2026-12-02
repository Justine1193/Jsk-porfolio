import { useCallback, useState } from 'react'
import JskIntro from './components/JskIntro'
// Previous one-screen hero, kept for rollback: import HeroScrollExperience from './components/HeroScrollExperience'
// Previous long-scroll edition, kept for rollback: import EditionPage from './components/EditionPage'
import NotebookPage from './components/notebook/NotebookPage'

export default function App() {
  const [introActive, setIntroActive] = useState(true)
  // Becomes true as the JSK logo starts sliding away, so the hero entrance plays in view
  const [heroReveal, setHeroReveal] = useState(false)

  const handleSlideStart = useCallback(() => {
    setHeroReveal(true)
  }, [])

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false)
  }, [])

  return (
    <div id="top" className="w-full">
      {/* Cinematic JSK Brand Reveal + Slide-to-Header Overlay (Unchanged) */}
      <JskIntro
        targetLogoId="jsk-header-logo"
        onSlideStart={handleSlideStart}
        landColor="#2A2A2A"
        // Notebook-cover charcoal with a warm lamp glow (matches the Field Notebook)
        backdropColor="#262626"
        backdropGlow="radial-gradient(ellipse 60% 45% at 50% 45%, rgba(255, 238, 205, 0.1) 0%, rgba(255, 238, 205, 0) 70%), radial-gradient(ellipse 130% 100% at 50% 50%, rgba(0, 0, 0, 0) 55%, rgba(0, 0, 0, 0.35) 100%)"
        onComplete={handleIntroComplete}
      />

      {/* Field Notebook portfolio */}
      <NotebookPage introActive={introActive} revealReady={heroReveal} />
    </div>
  )
}
