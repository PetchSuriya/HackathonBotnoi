import { FloatingCta } from './components/FloatingCta'
import { Channels } from './sections/Channels'
import { Clients } from './sections/Clients'
import { Cta } from './sections/Cta'
import { Developers } from './sections/Developers'
import { Faq } from './sections/Faq'
import { Features } from './sections/Features'
import { Footer } from './sections/Footer'
import { Header } from './sections/Header'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { IndustryDemo } from './sections/IndustryDemo'
import { News } from './sections/News'
import { Pricing } from './sections/Pricing'

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        <Hero />
        <Channels />
        <HowItWorks />
        <Features />
        <IndustryDemo />
        <Clients />
        <Pricing />
        <Developers />
        <News />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <FloatingCta />
    </div>
  )
}
