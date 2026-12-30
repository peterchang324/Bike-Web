import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Menu, Pause, Play, Search, ShoppingBag, X,
} from 'lucide-react'

export function Logo() {
  return <a className="logo" href="#home" aria-label="König E-Bike Parts home">
    <img src="/mark.svg" alt="" />
    <span><strong>KÖNIG</strong><small>E-BIKE PARTS</small></span>
  </a>
}

export function Title({ children }) {
  return <h2 className="title"><img src="/mark.svg" alt="" /><span>{children}</span></h2>
}

export function Header({ open, count, groups, shop }) {
  const [menu, setMenu] = useState(null)
  const header = useRef(null)

  useEffect(() => {
    if (!menu) return
    const outside = event => {
      if (!header.current.contains(event.target)) setMenu(null)
    }
    const escape = event => {
      if (event.key === 'Escape') setMenu(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

  function select(action) {
    setMenu(null)
    action()
  }

  const links = <>
    <a href="#fitment" onClick={() => setMenu(null)}>Fitment Guide</a>
    <a href="#story" onClick={() => setMenu(null)}>Our Story</a>
    <a href="#faq" onClick={() => setMenu(null)}>FAQ</a>
  </>
  const shopLinks = <>
    <button onClick={() => select(() => shop(''))}>All Parts <ArrowUpRight size={18}/></button>
    {groups.map(group => <button key={group.name} onClick={() => select(() => shop(group.name))}>{group.name}</button>)}
  </>
  return <header ref={header}>
    <div className="wrap header-inner">
      <Logo/>
      <nav aria-label="Main navigation">
        <div className="shop-menu">
          <button className="current" aria-expanded={menu === 'shop'} onClick={() => setMenu(menu === 'shop' ? null : 'shop')}>
            Shop Parts <ChevronDown size={17}/>
          </button>
          {menu === 'shop' && <div className="flyout">{shopLinks}</div>}
        </div>
        {links}
      </nav>
      <div className="utilities">
        <button className="icon" aria-label="Search parts" onClick={() => select(() => open('search'))}><Search/></button>
        <i className="divider"/>
        <button className="icon" aria-label={'Shopping bag, ' + count + ' items'} onClick={() => select(() => open('bag'))}>
          <ShoppingBag/>{count > 0 && <b className="count">{count}</b>}
        </button>
        <button className="contact-button" onClick={() => select(() => open('contact'))}>Contact Us <ArrowUpRight size={19}/></button>
        <button className="icon mobile-toggle" aria-expanded={menu === 'mobile'} aria-label="Navigation" onClick={() => setMenu(menu ? null : 'mobile')}>
          {menu ? <X/> : <Menu/>}
        </button>
      </div>
    </div>
    {menu === 'mobile' && <nav className="flyout mobile" aria-label="Mobile navigation">
      {shopLinks}{links}
      <button onClick={() => select(() => open('contact'))}>Contact Us <ArrowUpRight size={18}/></button>
    </nav>}
  </header>
}

const slides = [
  { photo: '/rider.webp', tab: 'Trail', line: 'Power up', accent: 'your ride.', copy: 'Premium upgrade parts for fat-tire e-bikes — SUPER73, COSWHEEL, CYBERCYCLE Rhino and more. Designed around the hub motor, made in Taiwan.', action: 'Shop Parts', href: '#parts' },
  { photo: '/detail.webp', tab: 'Workshop', line: 'Dial in', accent: 'your build.', copy: 'Floating rotors that bolt straight onto hub motors, 125mm short cranks, custom wheelsets and cockpit upgrades.', action: 'Explore Parts', href: '#parts' },
  { photo: '/trail.webp', tab: 'Find Your Fit', line: 'Find the', accent: 'right fit.', copy: 'Fat-tire e-bikes are not ordinary bicycles. See what to check before you order — or email us your model and we will confirm fit.', action: 'Fitment Guide', href: '#fitment' },
]
const slideDuration = 6500

export function Hero() {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(true)
  const section = useRef(null)
  const touch = useRef(null)
  const slide = slides[index]
  const rotating = playing && visible

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const changeMotion = event => {
      if (event.matches) setPlaying(false)
    }
    media.addEventListener('change', changeMotion)
    return () => media.removeEventListener('change', changeMotion)
  }, [])

  useEffect(() => {
    let onScreen = true
    const update = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    }, { threshold: 0.2 })
    observer.observe(section.current)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!rotating) return
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), slideDuration)
    return () => clearTimeout(timer)
  }, [index, rotating])

  function move(step) {
    setIndex(current => (current + step + slides.length) % slides.length)
  }
  function swipe(event) {
    if (!touch.current) return
    const end = event.changedTouches[0]
    const delta = end.clientX - touch.current.clientX
    if (Math.abs(delta) > 55 && Math.abs(delta) > Math.abs(end.clientY - touch.current.clientY)) {
      move(delta > 0 ? -1 : 1)
    }
    touch.current = null
  }
  return <section ref={section} aria-label="Featured e-bike upgrades" aria-roledescription="carousel" className="hero"
    onFocus={event => {
      if (event.target.matches(':focus-visible') && !event.target.closest('.rotation')) setPlaying(false)
    }}
    onTouchStart={event => {touch.current = event.touches[0]}} onTouchEnd={swipe}
    onTouchCancel={() => {touch.current = null}}>
    <div className="hero-art">
      {slides.map((item, i) => <img key={item.photo} alt="" src={item.photo}
        fetchPriority={i === 0 ? 'high' : 'low'} className={index === i ? 'active' : ''} />)}
    </div>
    <div className="wrap hero-inner">
      <div aria-live={rotating ? 'off' : 'polite'} className="hero-copy">
        <div key={index} className="slide">
          <h1><span>{slide.line}</span><span>{slide.accent}</span></h1>
          <p>{slide.copy}</p>
        </div>
        <div className="hero-actions">
          <a className="cta" href={slide.href}>{slide.action}<ArrowRight/></a>
          {slide.href !== '#fitment' && <a className="link" href="#fitment">Explore the fitment guide <ArrowRight size={18}/></a>}
        </div>
      </div>
      <div className="carousel-controls">
        <div className="pagination">
          {slides.map((item, i) => <button key={item.photo} aria-label={'Show slide ' + (i + 1) + ': ' + item.tab}
            aria-current={index === i} onClick={() => setIndex(i)}>
            <span className="tab-number">0{i + 1}</span>
            <span>{item.tab}</span>
            <span className="tab-track">
              {index === i && <i key={String(rotating)} className={rotating ? 'running' : ''} style={{animationDuration: slideDuration + 'ms'}}/>}
            </span>
          </button>)}
        </div>
        <div className="arrows">
          <button className="rotation" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={17}/> : <Play size={17}/>}</button>
          <button aria-label="Previous slide" onClick={() => move(-1)}><ArrowLeft/></button>
          <button aria-label="Next slide" onClick={() => move(1)}><ArrowRight/></button>
        </div>
      </div>
    </div>
  </section>
}

export function Categories({ groups, shop }) {
  return <section className="wrap categories" id="parts">
    <div className="section-bar">
      <Title>Shop by Category</Title>
      <button className="link" onClick={() => shop('')}>View all parts <ArrowUpRight size={19}/></button>
    </div>
    <div className="tiles">
      {groups.map(group => <div key={group.name}>
        <button className="tile" onClick={() => shop(group.name)}>
          <img src={group.photo} alt="" loading="lazy"/>
          <span>{group.name}</span><ArrowUpRight/>
        </button>
        {group.choices && <p className="category-caption">{group.choices.slice(0, 3).join(' · ')}</p>}
      </div>)}
    </div>
  </section>
}

export function Footer() {
  return <footer>
    <div className="wrap">
      <Logo/>
      <a href="#story">Our Story</a>
      <a href="#faq">FAQ</a>
      <a href="/blog/">Guides</a>
      <small>© {new Date().getFullYear()} KÖNIG E-Bike Parts. All rights reserved.</small>
    </div>
  </footer>
}
