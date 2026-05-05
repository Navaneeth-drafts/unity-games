import SmoothScroll from '../components/layout/SmoothScroll'
import CinematicCanvas from '../components/canvas/CinematicCanvas'
import GlobalBackground from '../components/layout/GlobalBackground'
import CustomCursor from '../components/ui/CustomCursor'
import Navbar from '../components/ui/Navbar'
import HeroSection from '../components/ui/HeroSection'
import WhatThisIsSection from '../components/ui/WhatThisIsSection'
import LiveGameSection from '../components/ui/LiveGameSection'
import HowItWorksSection from '../components/ui/HowItWorksSection'
import LiveCompetitionsSection from '../components/ui/LiveCompetitionsSection'
import AgentMarketplaceSection from '../components/ui/AgentMarketplaceSection'
import EarnRewardsSection from '../components/ui/EarnRewardsSection'
import GameEnvironmentsSection from '../components/ui/GameEnvironmentsSection'
import FinalCtaSection from '../components/ui/FinalCtaSection'
import ContactSection from '../components/ui/ContactSection'
import Footer from '../components/ui/Footer'

export default function LandingPage() {
  return (
    <>
      <GlobalBackground />
      {/*
        ── Layer 0 (fixed): Cinematic 3D Canvas ────────────────────────────────
        Always behind all HTML content. Never intercepts events.
        The 3D scene evolves as the page scrolls (0→1 progress drives 4 phases).
      */}
      <CinematicCanvas />

      {/*
        ── Layer 1+: HTML content — scrolls normally via Lenis ─────────────────
        Sections with transparent/glass backgrounds reveal the canvas behind them.
        Cursor and navbar are highest z-index layers.
      */}
      <SmoothScroll>
        <CustomCursor />
        <Navbar />
        <main style={{ position: 'relative', zIndex: 1 }}>
          <HeroSection />
          <WhatThisIsSection />
          <LiveGameSection />
          <HowItWorksSection />
          <LiveCompetitionsSection />
          <AgentMarketplaceSection />
          <EarnRewardsSection />
          <GameEnvironmentsSection />
          <FinalCtaSection />

          <ContactSection />
        </main>
        <Footer />
      </SmoothScroll>
    </>
  )
}
