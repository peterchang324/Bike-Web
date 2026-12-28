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
      <p className="story-lead">Good upgrades start with the right fit.</p>
      <p>KÖNIG E-Bike Parts focuses on the components that shape how an electric dirt bike rides. A brake service, a worn chain, and a new suspension setup all start with knowing what’s already on your bike.</p>
      <p>Explore the fitment guide to see what to measure, or send us your bike’s details along with the parts on your list.</p>
      <a className="link" href="#fitment">Explore the fitment guide <ArrowRight size={18}/></a>
    </div>
  </section>
}

const commonQuestions = [
  ['How do I know which parts fit my bike?', 'Start with your bike’s make, model, and year. Use the fitment guide to find the measurements or markings to check on the original part. If anything is unclear, share the part number or a photo in your inquiry.'],
  ['How do I request a quote?', 'Add the parts you’re considering to your bag and select Request a quote. Your message includes the parts and quantities, and you can add your bike details before sending.'],
  ['Where can I see prices and availability?', 'Open a product and select the exact option you want. You can also check the original store or request a quote for your build. Listed prices are in US dollars.'],
  ['How can I check shipping to my address?', 'Include your ZIP code and the parts you need in your inquiry so the store can confirm shipping options and costs.'],
]

export function Questions() {
  return <section className="wrap questions" id="faq">
    <div>
      <Title>FAQ</Title>
      <p>Parts, fitment, and quotes.</p>
      <a className="link" href={store} target="_blank" rel="noreferrer">Visit the original store <ArrowRight size={16}/></a>
    </div>
    <div className="faq-list">
      {commonQuestions.map(([question, answer]) => <details key={question}>
        <summary>{question}<Plus size={20} aria-hidden="true"/></summary>
        <p>{answer}</p>
      </details>)}
    </div>
  </section>
}
