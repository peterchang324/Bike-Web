import { useState } from 'react'
import { ArrowRight, ChevronDown, Plus } from 'lucide-react'
import { Title } from './Showroom'
import { guidePart, guides, store } from './data'

export function FitmentFinder({ showGuide }) {
  const [guide, setGuide] = useState(guides[0])
  const [choice, setChoice] = useState(guides[0].choices[0])
  const [bike, setBike] = useState('')
  const part = guidePart(choice)

  return <section className="finder" id="fitment">
    <div className="wrap finder-inner">
      <div className="finder-copy">
        <Title>Start with your bike</Title>
        <p>Choose a part to see what it does and what to check before you buy. Add your bike details to get a more useful quote.</p>
        <form onSubmit={event => {
          event.preventDefault()
          showGuide(guide, choice, bike.trim())
        }}>
          <label>Bike model
            <input type="text" placeholder="Make, model, and year (optional)" value={bike}
              onChange={event => setBike(event.target.value)} maxLength={120}/>
          </label>
          <label><span id="finder-category-label">Part category</span>
            <span className="select-field">
              <select aria-labelledby="finder-category-label" value={guide.name} onChange={event => {
                const nextGuide = guides.find(item => item.name === event.target.value)
                setGuide(nextGuide)
                setChoice(nextGuide.choices[0])
              }}>
                {guides.map(item => <option key={item.name}>{item.name}</option>)}
              </select>
              <ChevronDown size={17} aria-hidden="true"/>
            </span>
          </label>
          <label><span id="finder-part-label">Part</span>
            <span className="select-field">
              <select aria-labelledby="finder-part-label" value={choice} onChange={event => setChoice(event.target.value)}>
                {guide.choices.map(item => <option key={item}>{item}</option>)}
              </select>
              <ChevronDown size={17} aria-hidden="true"/>
            </span>
          </label>
          <button className="cta" type="submit">View fitment details <ArrowRight/></button>
        </form>
      </div>
      <figure className="finder-photo">
        <img key={choice} src={part.photo} alt={choice + ' illustration'} loading="lazy"/>
        <figcaption><strong>{choice}</strong><span>Fitment illustration</span></figcaption>
      </figure>
    </div>
  </section>
}

export function BrandStory() {
  return <section className="story" id="story">
    <img className="story-image" src="/workshop.webp" alt="Illustration of a technician measuring an e-bike suspension part" loading="lazy"/>
    <div className="story-copy">
      <Title>Our story</Title>
      <p className="story-lead">Generic bicycle parts do not fit fat-tire e-bikes. Ours are designed around them.</p>
      <p>A rear hub motor, a fixed bench seat and serious weight break the assumptions ordinary parts are built on. KONIG parts are designed for exactly those constraints — rotors that match the motor face, cranks short enough for a fixed seat, wheels built for motor torque — and made in Taiwan.</p>
      <p>This is the US store. Prices are US prices; standard shipping from Taiwan is free on orders $100+ ($14 under $100), and expedited shipping is free over $500. Email us your bike model and ZIP and we will confirm fit and availability before you pay anything.</p>
      <a className="link" href="#fitment">Explore the fitment guide <ArrowRight size={18}/></a>
    </div>
  </section>
}

const commonQuestions = [
  ['How do I know which parts fit my bike?', 'Start with your bike’s make, model, and year. KONIG parts are fitted on SUPER73, COSWHEEL T20/CT20, CYBERCYCLE Rhino, SEIC Unimoke and similar fat-tire e-bikes. If anything is unclear, email us a photo of the part of your bike in question and we will confirm before you order.'],
  ['How do I order?', 'Add the parts you want to your bag and select Request a quote. That opens an email to our team with your parts, quantities, bike model and ZIP. We reply with fit confirmation, availability, shipping options and a secure payment link or invoice — we accept card (Stripe), PayPal and Zelle. Nothing is charged until you approve the quote.'],
  ['Why are US prices different from Taiwan prices?', 'US prices include import, US-side support and fitment help in English. Custom wheelsets, rims and the DNM top crown are built to order, so those show starting prices and are quoted by spec and color.'],
  ['How much is shipping, and how long does it take?', 'Standard shipping from Taiwan is free on orders of $100 or more ($14 under $100) and takes about 10–14 business days. Expedited EMS takes about 4–5 business days and costs only the difference over standard shipping (from $19 for most parts, quoted exactly in your inquiry) — and expedited is free on orders over $500. Fastest DHL Express is available on request for the difference. Built-to-order wheels need build time on top of transit; we will tell you before you pay.'],
  ['What is your return policy?', 'If a part arrives damaged, defective, or different from what we confirmed with you, email us within 14 days of delivery with photos and we will replace it or refund you in full, including shipping. If you ordered the wrong part, unused parts in original packaging can be returned within 30 days of delivery for a refund of the item price; return shipping is at your cost, and custom-built items (wheelsets, anodized rims, custom colors) are final sale unless defective. This is why we confirm fitment with you before payment — send us your bike model and photos, and we will make sure you order the right part the first time.'],
]

export function Questions() {
  return <section className="wrap questions" id="faq">
    <div>
      <Title>FAQ</Title>
      <p>Parts, fitment, and quotes.</p>
      <a className="link" href={store} target="_blank" rel="noreferrer">Visit konigebikeparts.com <ArrowRight size={16}/></a>
    </div>
    <div className="faq-list">
      {commonQuestions.map(([question, answer]) => <details key={question}>
        <summary>{question}<Plus size={20} aria-hidden="true"/></summary>
        <p>{answer}</p>
      </details>)}
    </div>
  </section>
}
