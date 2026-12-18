import Preloader from './components/Preloader.jsx'
import Background from './components/Background.jsx'
import RisingParticles from './components/RisingParticles.jsx'
import Meteors from './components/Meteors.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import ScrollReveal from './components/ScrollReveal.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Journey from './components/Journey.jsx'
import Music from './components/Music.jsx'
import Portfolio from './components/Portfolio.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <SmoothScroll>
      <Preloader />
      <a href="#main" className="skip-link">Lewati ke konten</a>
      <Background />
      <RisingParticles />
      <Meteors />
      <Navbar />
      <ScrollReveal />
      <main id="main" className="relative">
        <Hero />
        <About />
        <Journey />
        <Music />
        <Portfolio />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  )
}
