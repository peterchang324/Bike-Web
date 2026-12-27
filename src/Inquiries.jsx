import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, MessageCircleMore, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { contacts, store, money, variantLabel } from './data'

function Facebook() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.07A12 12 0 1 0 10.12 24v-8.44H7.08v-3.49h3.04V9.41c0-3.03 1.8-4.7 4.53-4.7 1.32 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.27h3.33l-.53 3.49h-2.8V24A12.04 12.04 0 0 0 24 12.07"/>
  </svg>
}

function WhatsApp() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M12 .5a11.43 11.43 0 0 0-9.94 17.1L.4 23.7l6.23-1.64A11.43 11.43 0 1 0 12 .5Zm0 1.98a9.45 9.45 0 1 1-4.86 17.56l-.35-.21-3.58.94.97-3.5-.23-.38A9.45 9.45 0 0 1 12 2.48ZM8.54 6.7c.35 0 .48.06.63.42l1.12 2.65c.12.29.07.53-.12.78l-.82 1.02c-.15.17-.19.32-.05.55.82 1.4 1.97 2.51 3.69 3.24.29.12.47.09.64-.12l1.17-1.44c.21-.27.4-.27.68-.17l2.54 1.2c.3.16.43.26.44.43.06.45-.11 1.51-.44 1.94-.43.59-1.56 1.3-2.67 1.26-1.35-.04-3.56-.85-5.53-2.39C7.8 14.45 5.8 11.68 5.8 9.84c0-1.29.59-2.13 1.17-2.73.29-.3.59-.41.86-.41Z"/>
  </svg>
}

const channels = [
  { key: 'facebook', name: 'Facebook', Icon: Facebook },
  { key: 'whatsapp', name: 'WhatsApp', Icon: WhatsApp },
  { key: 'sms', name: 'Text Us', Icon: MessageCircleMore },
]

function Channels({ selected, choose }) {
  return <div className="channels">
    {channels.map(({key, name, Icon}) => <button key={key} aria-pressed={selected === key} onClick={() => choose(key)}><Icon/>{name}</button>)}
  </div>
}

export function Help({ contact }) {
  return <section className="help">
    <div className="wrap">
      <div><h2>Need help?</h2><p>Ask us about fit, pricing, or availability.</p></div>
      <Channels choose={contact}/>
    </div>
  </section>
}

export function lineInfo({ product, variant, guide, choice }) {
  if (guide) return { name: choice, detail: guide.name, photo: guide.photo }
  return {
    name: product.name, photo: variant.image || product.images[0],
    detail: [variantLabel(variant), variant.sku, money(variant.price)].filter(Boolean).join(' · '),
  }
}

function compose(items, query) {
  if (query) return 'Hi König! Could you help me find ' + query + ' for my bike?'
  if (!items.length) return 'Hi König! I have a question about e-bike parts.'
  return 'Hi König! Could you confirm fit, availability and pricing for these parts?\n' +
    items.map(item => {
      const {name, detail} = lineInfo(item)
      return (item.quantity || 1) + ' × ' + name + ' (' + detail + ')'
    }).join('\n')
}

function destination(key, text) {
  if (!contacts[key]) return ''
  if (key === 'facebook') return contacts.facebook
  const number = contacts[key].replace(/\D/g, '')
  const message = encodeURIComponent(text)
  if (key === 'whatsapp') return 'https://wa.me/' + number + '?text=' + message
  const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?'
  return 'sms:+' + number + separator + 'body=' + message
}

export function Contact({ items, query, channel }) {
  const [selected, setSelected] = useState(channel || 'whatsapp')
  const [message, setMessage] = useState(() => compose(items, query))
  const [bike, setBike] = useState('')
  const [status, setStatus] = useState('')
  const text = message.trim() + (bike.trim() ? '\nMy bike: ' + bike.trim() : '')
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
    <label>Message
      <textarea rows={5} value={message} onChange={e => {setMessage(e.target.value); setStatus('')}}/>
    </label>
    {!href && <p className="hint">{selected === 'sms' ? 'Text messaging' : active.name} is currently unavailable. Copy your message and <a href={store} target="_blank" rel="noreferrer">visit the original store</a> to reach us.</p>}
    {href && selected === 'facebook' && <p className="hint">Copy your message, then paste it into Facebook Messenger.</p>}
    <div className="actions">
      {href && <a href={href} className="solid" target={selected === 'sms' ? undefined : '_blank'} rel="noreferrer">
        {selected === 'sms' ? 'Open Messages' : 'Open ' + active.name} <ArrowUpRight size={19}/>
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
    <p className="hint">Send your list to confirm fit, availability, and final pricing.</p>
    <div className="actions">
      <button className="solid" onClick={contact}>Request a quote <ArrowRight size={19}/></button>
      <button className="outline" onClick={shop}>Continue shopping</button>
    </div>
  </>
}

export function About({ contact }) {
  return <div className="about">
    <img className="banner" src="/trail.webp" alt="Rider on an electric dirt bike on a wooded trail"/>
    <p>At König E-Bike Parts, we help riders find the right parts for their electric bikes, from a replacement set of brake pads to a new suspension setup.</p>
    <p>Looking for a specific fit? Send us your bike’s make, model, and year, along with the part you’re replacing.</p>
    <button className="solid" onClick={contact}>Contact Us <ArrowUpRight size={19}/></button>
  </div>
}

export function FAQ({ contact }) {
  const questions = [
    ['How do I check if a part fits?', 'Send us your bike’s make, model, and year. Include the part number or a photo of the original part in your conversation if you can.'],
    ['How do I request a quote?', 'Add the parts you’re interested in to your bag. Choose “Request a quote” to prepare a message with your list. You can review quantities and add your bike details before sending.'],
    ['Where can I find current prices?', 'Visit the original store for current listings or request a quote for your setup. All prices shown here are in US dollars.'],
    ['How can I check shipping costs?', 'Include your ZIP code and the parts you need in your message so we can check shipping options.'],
  ]
  return <>
    {questions.map(([question, answer]) => <details key={question}>
      <summary>{question}<Plus size={18}/></summary>
      <p>{answer}</p>
    </details>)}
    <button className="solid" onClick={contact}>Contact Us <ArrowUpRight size={19}/></button>
  </>
}
