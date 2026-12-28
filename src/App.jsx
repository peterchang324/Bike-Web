import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { Header, Hero, Categories, Footer } from './Showroom'
import { Catalog, PartSearch, FitGuide, ProductDetails } from './Parts'
import { Help, Bag, Contact } from './Inquiries'
import { BrandStory, FitmentFinder, Questions } from './Editorial'
import { catalogGroups, firstVariant, guides } from './data'
import './shop.css'
import './editorial.css'

const titles = {
  search: 'Search Parts', browse: 'All Parts',
  contact: 'Contact Us', bag: 'Your Bag', product: 'Part Details', guide: 'Fitment Guide',
}

function Drawer({ panel, close, back, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  useEffect(() => {
    const element = dialog.current
    element.scrollTop = 0
    const target = panel.type === 'search' ? element.querySelector('input') : element.querySelector('.close')
    target.focus({preventScroll: true})
  }, [panel])

  const wide = panel.type === 'guide' || panel.type === 'product'
  return <dialog ref={dialog} className={wide ? 'parts-dialog' : undefined} aria-labelledby="drawer-title" onCancel={close} onClick={event => {
    if (event.target === dialog.current) close()
  }}>
    <div className="drawer">
      <div className="drawer-top">
        {back && <button className="icon" aria-label="Back" onClick={back}><ArrowLeft/></button>}
        <h2 id="drawer-title">{titles[panel.type]}</h2>
        <button className="icon close" aria-label="Close" onClick={close}><X/></button>
      </div>
      <div className="drawer-body" key={panel.type}>{children}</div>
    </div>
  </dialog>
}

const storageKey = 'konig-bag-v1'
function loadBag() {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(rows) ? rows.filter(row => row && Number.isSafeInteger(row.quantity) && row.quantity > 0) : []
  } catch {
    return []
  }
}

// Keep only identifiers in storage so a refreshed catalog always supplies the price and photo.
function resolveRow(row, products) {
  if (row.guideName) {
    const guide = guides.find(g => g.name === row.guideName)
    return guide?.choices.includes(row.choice) ? { ...row, guide } : null
  }
  const product = products.find(p => p.id === row.productId)
  const variant = product?.variants.find(v => v.id === row.variantId)
  return variant?.available ? { ...row, product, variant } : null
}

export default function App() {
  const [products, setProducts] = useState([])
  const [history, setHistory] = useState([])
  const [category, setCategory] = useState('')
  const [bag, setBag] = useState(loadBag)
  const panel = history.at(-1)
  const groups = catalogGroups(products)
  const items = bag.map(row => resolveRow(row, products)).filter(Boolean)
  const count = items.reduce((sum, row) => sum + row.quantity, 0)

  useEffect(() => {
    fetch('/catalog.json', { cache: 'no-cache' })
      .then(response => {
        if (!response.ok) throw new Error('Catalog unavailable')
        return response.json()
      })
      .then(data => { if (Array.isArray(data)) setProducts(data) })
      .catch(() => setProducts([]))
  }, [])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(bag)) }
    catch { /* The in-memory bag still works with browser storage disabled. */ }
  }, [bag])

  function open(type, props = {}) {
    setHistory(previous => [...previous, {type, ...props}])
  }
  function close() {
    setHistory([])
  }
  function contact(channel) {
    open('contact', { channel })
  }
  function inspect(product, initialVariant = firstVariant(product)) {
    open('product', { product, initialVariant })
  }
  function showGuide(guide, initialChoice, bike) {
    open('guide', { guide, initialChoice, bike })
  }
  function shop(name) {
    if (!products.length) {
      if (name) showGuide(guides.find(g => g.name === name))
      else open('browse')
      return
    }
    close()
    setCategory(name)
    requestAnimationFrame(() => document.getElementById('catalog')?.scrollIntoView())
  }

  function changeQuantity(key, amount) {
    setBag(rows => rows.map(row => row.key === key ? { ...row, quantity: row.quantity + amount } : row)
      .filter(row => row.quantity > 0))
  }

  function add({ product, variant, guide, choice, bike }) {
    const entry = guide ? { guideName: guide.name, choice } : { productId: product.id, variantId: variant.id }
    const key = JSON.stringify(entry)
    setBag(rows => rows.some(row => row.key === key)
      ? rows.map(row => row.key === key ? { ...row, quantity: row.quantity + 1, bike: bike || row.bike } : row)
      : [...rows, { ...entry, key, quantity: 1, bike }])
    setHistory([{type:'bag'}])
  }

  function panelContent() {
    switch (panel.type) {
      case 'browse':
      case 'search':
        return <PartSearch products={products} inspect={inspect} showGuide={showGuide}
          autoFocus={panel.type === 'search'} ask={query => open('contact', { query })}/>
      case 'guide':
        return <FitGuide guide={panel.guide} initialChoice={panel.initialChoice} bike={panel.bike}
          add={add} ask={item => open('contact', { item })}/>
      case 'product':
        return <ProductDetails product={panel.product} initialVariant={panel.initialVariant} add={add} ask={item => open('contact', { item })}/>
      case 'bag':
        return <Bag items={items} changeQuantity={changeQuantity} contact={() => contact()} shop={() => shop('')}/>
      case 'contact':
        return <Contact items={panel.item ? [panel.item] : items} query={panel.query} channel={panel.channel}
          bikeModels={[...new Set((panel.item ? [panel.item] : items).map(item => item.bike).filter(Boolean))].join(' / ')}/>
    }
  }

  return <div id="home">
    <Header open={open} count={count} groups={groups} shop={shop}/>
    <main>
      <Hero/>
      <Categories groups={groups} shop={shop}/>
      {products.length > 0 && <Catalog products={products} groups={groups}
        category={category} setCategory={setCategory} inspect={inspect}/>}
      <FitmentFinder showGuide={showGuide}/>
      <BrandStory/>
      <Questions/>
      <Help contact={contact}/>
    </main>
    <Footer/>
    {panel && <Drawer panel={panel} close={close}
      back={history.length > 1 ? () => setHistory(previous => {
        const stack = previous.slice(0, -1)
        if (panel.item) {
          const {variant, choice} = panel.item
          stack[stack.length - 1] = {...stack.at(-1), initialVariant: variant, initialChoice: choice}
        }
        return stack
      }) : null}>
      {panelContent()}
    </Drawer>}
  </div>
}
