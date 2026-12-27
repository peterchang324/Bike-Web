export const store = 'https://konigebikeparts.com/'

// Public destinations for customer inquiries. Use international numbers with country code.
export const contacts = {
  facebook: '',
  whatsapp: '',
  sms: '',
}

export const guides = [
  {
    name: 'Suspension', photo: '/suspension.webp',
    choices: ['Rear shock', 'Suspension fork', 'Coil spring', 'Mounting hardware'],
    tip: 'For a shock, include its eye-to-eye length and stroke. For a fork, note your wheel size and travel.',
  },
  {
    name: 'Brakes', photo: '/brakes.webp',
    choices: ['Brake pads', 'Disc rotor', 'Caliper', 'Brake lever', 'Hydraulic brake set'],
    tip: 'Check the model printed on the caliper and the diameter marked on your rotor. Tell us whether you need front or rear brakes.',
  },
  {
    name: 'Wheels', photo: '/wheels.webp',
    choices: ['Front wheel', 'Rear wheel', 'Tire', 'Rim', 'Hub', 'Spokes'],
    tip: 'Look for the tire size on the sidewall. For a wheel or hub, include the axle diameter and hub spacing if you know them.',
  },
  {
    name: 'Drivetrain', photo: '/drivetrain.webp',
    choices: ['Chain', 'Sprocket', 'Chain guide', 'Chain tensioner'],
    tip: 'Include the chain size and sprocket tooth count. A close-up of any markings can help us check your setup.',
  },
]

export function catalogGroups(products) {
  if (!products.length) return guides
  return Array.from(new Set(products.map(item => item.category)), name => ({
    name,
    photo: guides.find(guide => guide.name.toLowerCase() === name.toLowerCase())?.photo
      ?? products.find(item => item.category === name).images[0],
  }))
}

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format
export function variantLabel(variant) {
  return variant.title === 'Default Title' ? '' : variant.title
}
export function firstVariant(item) {
  return item.variants.find(v => v.available) ?? item.variants[0]
}
