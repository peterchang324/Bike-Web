import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Search, ShoppingBag } from 'lucide-react'
import { Title } from './Showroom'
import { firstVariant, guides, money, store, variantLabel } from './data'

function Price({ variant }) {
  return <div className="price">
    {money(variant.price)} USD
    {variant.compareAt > variant.price && <del>{money(variant.compareAt)}</del>}
  </div>
}

function ProductCard({ product, inspect }) {
  const variant = firstVariant(product)
  return <button className="product" onClick={() => inspect(product)}>
    <div className="photo">
      <img loading="lazy" src={variant.image || product.images[0]} alt=""/>
    </div>
    <strong>{product.name}</strong>
    <Price variant={variant}/>
    {!variant.available && <span className="stock">Sold out</span>}
  </button>
}

export function Catalog({ products, groups, category, setCategory, inspect }) {
  const [order, setOrder] = useState('')
  const [limit, setLimit] = useState(12)
  const matches = products.filter(product => !category || product.category === category)
  if (order) {
    const direction = order === 'asc' ? 1 : -1
    matches.sort((a, b) => direction * (firstVariant(a).price - firstVariant(b).price))
  }
  return <section className="wrap catalog" id="catalog">
    <div className="section-bar">
      <Title>All Parts</Title>
      <div className="filters">
        <label>Sort by
          <select value={order} onChange={e => {setOrder(e.target.value); setLimit(12)}}>
            <option value="">Featured</option>
            <option value="asc">Price low to high</option>
            <option value="desc">Price high to low</option>
          </select>
          <ChevronDown size={17}/>
        </label>
        <label>Category
          <select value={category} onChange={e => {setCategory(e.target.value); setLimit(12)}}>
            <option value="">All Categories</option>
            {groups.map(group => <option key={group.name}>{group.name}</option>)}
          </select>
          <ChevronDown size={17}/>
        </label>
      </div>
    </div>
    <div className="product-grid">
      {matches.slice(0, limit).map(item => <ProductCard key={item.id} product={item} inspect={inspect}/>)}
    </div>
    {limit < matches.length && <div className="more"><button className="cta" onClick={() => setLimit(limit + 12)}>Load more</button></div>}
  </section>
}

export function ProductDetails({ product, initialVariant, add, ask }) {
  const [variant, setVariant] = useState(initialVariant)
  const [photo, setPhoto] = useState(variant.image || product.images[0])
  const item = { product, variant }
  return <div className="product-detail">
    <div className="gallery">
      <div className="photo"><img src={photo} alt={product.name}/></div>
      {product.images.length > 1 && <div className="thumbnails">
        {product.images.map((src, index) => <button key={src} aria-label={'View photo ' + (index + 1)}
          aria-pressed={photo === src} onClick={() => setPhoto(src)}>
          <img alt="" src={src}/>
        </button>)}
      </div>}
    </div>
    <h2>{product.name}</h2>
    <Price variant={variant}/>
    {(product.variants.length > 1 || variantLabel(variant)) && <label>Option
      <select value={variant.id} onChange={event => {
        const selected = product.variants.find(v => v.id === event.target.value)
        setVariant(selected)
        setPhoto(selected.image || product.images[0])
      }}>
        {product.variants.map(v => <option key={v.id} value={v.id}>
          {v.title} · {money(v.price)}{v.available ? '' : ' · Sold out'}
        </option>)}
      </select>
    </label>}
    {variant.sku && <p className="fine">SKU {variant.sku}</p>}
    <div className="actions">
      <button disabled={!variant.available} className="solid" onClick={() => add(item)}>
        {variant.available ? 'Add to Bag' : 'Sold out'} <ShoppingBag size={19}/>
      </button>
      <button className="outline" onClick={() => ask(item)}>Ask about this part <ArrowUpRight size={19}/></button>
    </div>
    <p className="description">{product.description}</p>
    <a className="link" href={product.url} target="_blank" rel="noreferrer">View original listing <ArrowUpRight size={18}/></a>
  </div>
}

export function FitGuide({ guide, add, ask, initialChoice }) {
  const [choice, setChoice] = useState(initialChoice ?? guide.choices[0])
  const item = { guide, choice }
  return <div className="guide">
    <img className="banner" src={guide.photo} alt=""/>
    <p>{guide.tip}</p>
    <fieldset>
      <legend>Which part do you need?</legend>
      <div className="options">
        {guide.choices.map(name => <button key={name} aria-pressed={choice === name} onClick={() => setChoice(name)}>{name}</button>)}
      </div>
    </fieldset>
    <div className="actions">
      <button className="solid" onClick={() => ask(item)}>Ask for pricing <ArrowRight size={20}/></button>
      <button className="outline" onClick={() => add(item)}>Add to Bag <ShoppingBag size={18}/></button>
    </div>
    <a className="link" href={store} target="_blank" rel="noreferrer">Visit the original store <ArrowUpRight size={17}/></a>
  </div>
}

export function PartSearch({ products, inspect, showGuide, ask, autoFocus }) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const matches = value => value.toLowerCase().includes(term)
  const results = products.flatMap(product => {
    const exact = term && product.variants.find(v => v.sku.toLowerCase() === term)
    if (exact) return [{ product, variant: exact }]
    if (matches(product.name) || matches(product.category)) {
      return [{ product, variant: firstVariant(product) }]
    }
    return product.variants
      .filter(v => matches(variantLabel(v)) || matches(v.sku))
      .map(variant => ({ product, variant }))
  })
  const topics = products.length ? [] : guides.flatMap(guide =>
    guide.choices.filter(choice => (guide.name + ' ' + choice).toLowerCase().includes(term))
      .map(choice => ({guide, choice})))
  return <>
    <label className="search-field"><Search size={22}/>
      <input type="search" autoFocus={autoFocus} aria-label="Search parts" value={query} placeholder="Search parts" onChange={e => setQuery(e.target.value)}/>
    </label>
    {!products.length && <p className="hint">Choose a part to ask about fit and pricing, or <a href={store} target="_blank" rel="noreferrer">visit the original store</a>.</p>}
    <div className="results">
      {results.map(({product, variant}) => <button key={product.id + ':' + variant.id} onClick={() => inspect(product, variant)}>
        <img src={variant.image || product.images[0]} alt="" loading="lazy"/>
        <span>{product.name}<small>{[variantLabel(variant), money(variant.price), variant.available ? product.category : 'Sold out'].filter(Boolean).join(' · ')}</small></span>
        <ChevronRight/>
      </button>)}
      {topics.map(({guide,choice}) => <button key={choice} onClick={() => showGuide(guide, choice)}>
        <img src={guide.photo} alt=""/>
        <span>{choice}<small>{guide.name}</small></span>
        <ChevronRight/>
      </button>)}
    </div>
    {!results.length && !topics.length && <div className="empty">
      <p>No parts found for “{query}”.</p>
      <button className="solid" onClick={() => ask(query)}>Ask about this part <ArrowUpRight/></button>
    </div>}
  </>
}
