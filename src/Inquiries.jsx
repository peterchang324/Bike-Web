import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { contacts, store, money, guidePart, variantLabel } from './data'

function Facebook() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.07A12 12 0 1 0 10.12 24v-8.44H7.08v-3.49h3.04V9.41c0-3.03 1.8-4.7 4.53-4.7 1.32 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.27h3.33l-.53 3.49h-2.8V24A12.04 12.04 0 0 0 24 12.07"/>
  </svg>
}

function Instagram() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
}

function WhatsApp() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M12 .5a11.43 11.43 0 0 0-9.94 17.1L.4 23.7l6.23-1.64A11.43 11.43 0 1 0 12 .5Zm0 1.98a9.45 9.45 0 1 1-4.86 17.56l-.35-.21-3.58.94.97-3.5-.23-.38A9.45 9.45 0 0 1 12 2.48ZM8.54 6.7c.35 0 .48.06.63.42l1.12 2.65c.12.29.07.53-.12.78l-.82 1.02c-.15.17-.19.32-.05.55.82 1.4 1.97 2.51 3.69 3.24.29.12.47.09.64-.12l1.17-1.44c.21-.27.4-.27.68-.17l2.54 1.2c.3.16.43.26.44.43.06.45-.11 1.51-.44 1.94-.43.59-1.56 1.3-2.67 1.26-1.35-.04-3.56-.85-5.53-2.39C7.8 14.45 5.8 11.68 5.8 9.84c0-1.29.59-2.13 1.17-2.73.29-.3.59-.41.86-.41Z"/>
  </svg>
}

const channels = [
  { key: 'email', name: 'Email', Icon: Mail },
  { key: 'instagram', name: 'Instagram', Icon: Instagram },
  { key: 'facebook', name: 'Facebook', Icon: Facebook },
]

function Channels({ selected, choose }) {
  return <div className="channels">
    {channels.map(({key, name, Icon}) => <button key={key} aria-pressed={selected === key} onClick={() => choose(key)}><Icon/>{name}</button>)}
  </div>
}

export function Help({ contact }) {
  return <section className="help">
    <div className="wrap">
      <div><h2>Need help?</h2><p>Email us about fit, pricing, or availability — a real person on the KONIG team replies. Or message us on Instagram / Facebook.</p></div>
      <Channels choose={contact}/>
    </div>
  </section>
}

export function lineInfo({ product, variant, guide, choice }) {
  if (guide) return { name: choice, detail: guide.name, photo: guidePart(choice).photo }
  return {
    name: product.name, photo: variant.image || product.images[0],
    detail: [variantLabel(variant), variant.sku, (variant.from ? 'From ' : '') + money(variant.price)].filter(Boolean).join(' · '),
  }
}

function compose(items, query) {
  if (query) return 'Hi König! Could you help me find ' + query + ' for my bike?'
  if (!items.length) return 'Hi König! I have a question about e-bike parts.'
  return 'Hi KONIG! Could you confirm fit, availability and pricing (including shipping to my ZIP) for these parts?\n' +
    items.map(item => {
      const {name, detail} = lineInfo(item)
      return (item.quantity || 1) + ' × ' + name + ' (' + detail + ')'
    }).join('\n')
}

function destination(key, text) {
  if (!contacts[key]) return ''
  if (key === 'email') {
    return 'mailto:' + contacts.email + '?subject=' + encodeURIComponent('KONIG parts inquiry') + '&body=' + encodeURIComponent(text)
  }
  return contacts[key]
}

export function Contact({ items, query, channel, bikeModels = '' }) {
  const [selected, setSelected] = useState(channel || 'email')
  const [message, setMessage] = useState(() => compose(items, query))
  const [bike, setBike] = useState(bikeModels)
  const [zip, setZip] = useState('')
  const [status, setStatus] = useState('')
  const text = message.trim() + (bike.trim() ? '\nMy bike: ' + bike.trim() : '') + (zip.trim() ? '\nShip to ZIP: ' + zip.trim() : '')
  const href = destination(selected, text)
  const active = channels.find(channel => channel.key === selected)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select your message above to copy it manually.')
    }
  }

  return <div className="contact">
    <Channels selected={selected} choose={setSelected}/>
    <label>Your bike (optional)
      <input value={bike} onChange={e => {setBike(e.target.value); setStatus('')}} placeholder="Make, model and year"/>
    </label>
    <label>ZIP code (for shipping quote)
      <input value={zip} onChange={e => {setZip(e.target.value); setStatus('')}} placeholder="e.g. 02134" inputMode="numeric" maxLength={10}/>
    </label>
    <label>Message
      <textarea rows={5} value={message} onChange={e => {setMessage(e.target.value); setStatus('')}}/>
    </label>
    {!href && <p className="hint">{active.name} is currently unavailable. Copy your message and <a href={store} target="_blank" rel="noreferrer">visit konigebikeparts.com</a> to reach us.</p>}
    {href && selected !== 'email' && <p className="hint">Copy your message first, then paste it into {active.name}.</p>}
    {href && selected === 'email' && <p className="hint">Opens your email app addressed to {contacts.email}. Standard shipping is free on orders $100+ ($14 under $100); add your ZIP so we can quote expedited options.</p>}
    <div className="actions">
      {href && <a href={href} className="solid" target={selected === 'email' ? undefined : '_blank'} rel="noreferrer">
        {selected === 'email' ? 'Send email' : 'Open ' + active.name} <ArrowUpRight size={19}/>
      </a>}
      <button className={href ? 'outline' : 'solid'} onClick={copy} disabled={!text}>
        {status === 'Copied' ? <><Check size={18}/>Copied</> : <><Copy size={18}/>Copy message</>}
      </button>
    </div>
    <span role="status" className="fine" style={status === 'Copied' ? {position:'absolute', clipPath:'inset(50%)'} : undefined}>{status}</span>
  </div>
}

export function Bag({ items, changeQuantity, contact, shop }) {
  if (!items.length) return <div className="empty">
    <ShoppingBag size={44} strokeWidth={1.3}/>
    <p>Your bag is empty.</p>
    <button className="solid" onClick={shop}>Shop Parts <ArrowRight size={20}/></button>
  </div>

  const total = items.reduce((value, item) => value + Math.round((item.variant?.price ?? 0) * 100) * item.quantity, 0)
  return <>
    {items.map(item => {
      const {name, detail, photo} = lineInfo(item)
      return <div className="bag-line" key={item.key}>
        <img src={photo} alt=""/>
        <div><strong>{name}</strong>
          <p className="fine">{detail}</p>
          <div className="stepper">
            <button aria-label={'Decrease quantity of ' + name} disabled={item.quantity === 1} onClick={() => changeQuantity(item.key,-1)}><Minus size={15}/></button>
            <span>{item.quantity}</span>
            <button aria-label={'Increase quantity of ' + name} onClick={() => changeQuantity(item.key,1)}><Plus size={15}/></button>
          </div>
        </div>
        <button className="icon" aria-label={'Remove ' + name} onClick={() => changeQuantity(item.key,-item.quantity)}><Trash2 size={18}/></button>
      </div>
    })}
    {items.every(item => item.variant) && <div className="subtotal">Subtotal <span>{money(total / 100)} USD</span></div>}
    <p className="hint">Standard shipping from Taiwan is free on orders $100+ ($14 under $100, 10–14 business days). Expedited EMS is free over $500. Send your list to confirm fit, availability and final pricing. Items marked From are starting prices for built-to-order parts.</p>
    <div className="actions">
      <button className="solid" onClick={contact}>Request a quote <ArrowRight size={19}/></button>
      <button className="outline" onClick={shop}>Continue shopping</button>
    </div>
  </>
}
