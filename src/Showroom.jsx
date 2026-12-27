import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Menu, Search, ShoppingBag, X,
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
    <button onClick={() => select(() => open('about'))}>About Us</button>
    <button onClick={() => select(() => open('faq'))}>FAQ</button>
  </>
  const shopLinks = <>
    <button onClick={() => select(() => shop(''))}>All Parts <ArrowUpRight size={18}/></button>
    {groups.map(group => <button key={group.name} onClick={() => select(() => shop(group.name))}>{group.name}</button>)}
  </>
  return <header ref={header}>
    <div className="wrap header-inner">
      <Logo/>
      <nav aria-label="Main navigation">
        <a href="#home" className="current" onClick={() => setMenu(null)}>Home</a>
        <div className="shop-menu">
          <button aria-expanded={menu === 'shop'} onClick={() => setMenu(menu === 'shop' ? null : 'shop')}>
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
  { photo: '/rider.webp', line: 'Power up', accent: 'your ride.', copy: 'Premium e-bike parts and upgrades for riders who demand more.', action: 'Shop Parts' },
  { photo: '/detail.webp', line: 'Dial in', accent: 'your build.', copy: 'Explore the parts that shape how your bike handles the trail.', action: 'Explore Parts' },
  { photo: '/trail.webp', line: 'Find the', accent: 'right fit.', copy: 'Tell us what you ride. We’ll help you choose parts that fit your bike.', action: 'Contact Us' },
]

export function Hero({ open }) {
  const [index, setIndex] = useState(0)
  const touch = useRef(null)
  const slide = slides[index]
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
  return <section aria-label="Featured e-bike upgrades" aria-roledescription="carousel" className="hero"
    onTouchStart={event => {touch.current = event.touches[0]}} onTouchEnd={swipe}>
    <div className="hero-art">
      {slides.map((item, i) => <img key={item.photo} alt="" src={item.photo}
        fetchPriority={i === 0 ? 'high' : 'low'} className={index === i ? 'active' : ''} />)}
    </div>
    <div className="wrap hero-inner">
      <div aria-live="polite" className="hero-copy">
        <div key={index} className="slide">
          <h1><span>{slide.line}</span><span>{slide.accent}</span></h1>
          <p>{slide.copy}</p>
        </div>
        <button className="cta" onClick={() => index === 2 ? open('contact') : document.getElementById('parts').scrollIntoView()}>
          {slide.action}<ArrowRight/>
        </button>
      </div>
      <div className="carousel-controls">
        <div className="pagination">
          {slides.map((item, i) => <button key={item.photo} aria-label={'Show slide ' + (i + 1)}
            aria-current={index === i} onClick={() => setIndex(i)}/>)}
          <span>0{index + 1} <em>/</em> 03</span>
        </div>
        <div className="arrows">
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
      {groups.slice(0, 4).map(group => <button key={group.name} className="tile" onClick={() => shop(group.name)}>
        <img src={group.photo} alt=""/>
        <span>{group.name}</span><ArrowUpRight/>
      </button>)}
    </div>
  </section>
}

export function Footer({ open }) {
  return <footer>
    <div className="wrap">
      <Logo/>
      <button onClick={() => open('about')}>About Us</button>
      <button onClick={() => open('faq')}>FAQ</button>
      <small>© {new Date().getFullYear()} KÖNIG E-Bike Parts. All rights reserved.</small>
    </div>
  </footer>
}
