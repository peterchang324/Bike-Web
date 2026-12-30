export const store = 'https://konigebikeparts.com/'

// Public destinations for customer inquiries. Use international numbers with country code.
export const contacts = {
  email: 'mochi324@muse.ai',
  instagram: 'https://www.instagram.com/konigebikeparts.usa/',
  facebook: 'https://www.facebook.com/share/1B6D8aAExJ/?mibextid=wwXIfr',
}

export const guides = [
  {
    name: 'Brakes', photo: 'https://konigebikeparts.com/assets/parts/konig-m2d2.webp',
    choices: ['M2D2 Floating Rotor 203mm', 'M2D1 Floating Rotor 203mm'],
    tip: 'Tell us your bike model and current rotor sizes. The M2D bolts straight onto hub motors; some bikes need a caliper adapter for 203mm.',
  },
  {
    name: 'Drivetrain', photo: 'https://konigebikeparts.com/assets/parts/konig-crank.webp',
    choices: ['52T / 125mm Short Crankset', 'Black Titanium-Coated Chain (8-speed)', 'Octagonal Folding Pedals'],
    tip: 'For the crankset, send photos of your bottom bracket and crank — square taper and torque-sensor versions are not interchangeable.',
  },
  {
    name: 'Wheels', photo: 'https://konigebikeparts.com/assets/photo/rhino-anodized-silver.webp',
    choices: ['Custom Wheelsets 20" / 24"', 'Custom Anodized Rims'],
    tip: 'Include wheel size, tire width, hub type and fork. Wheelsets are built to order in Taiwan; price and lead time depend on spec and color.',
  },
  {
    name: 'Cockpit', photo: 'https://konigebikeparts.com/assets/parts/konig-bar-high.webp',
    choices: ['Alloy High-Rise Bar 730mm', 'Alloy Low-Rise Bar 730mm'],
    tip: 'Check your stem clamp diameter and whether brake, gear and electrical cables are long enough for a taller bar.',
  },
  {
    name: 'Chassis', photo: 'https://konigebikeparts.com/assets/photo/fender-rhino.webp',
    choices: ['Extended Rear Fender for the Rhino', 'Heavy-Duty Kickstand', 'One-Piece Top Crown for DNM Forks'],
    tip: 'The extended fender fits the CYBERCYCLE Rhino only. For the kickstand and top crown, tell us your frame and fork model.',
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

// Fitment references are generic part illustrations and measurement guides.
// The product catalog supplies the exact photos, prices, and options for each listing.
const fitmentReferences = {
  'M2D2 Floating Rotor 203mm': ['https://konigebikeparts.com/assets/parts/konig-m2d2.webp', '203mm floating rotor whose bore and bolt seats match the hub motor face directly — no shims, no lathe work.', [
    ['Bike and motor', 'Fits SUPER73 rear motors, BAFANG motors and most hub motors. Tell us your exact model.'],
    ['Caliper alignment', 'Your caliper must line up with a 203mm rotor; some bikes need an adapter.'],
  ]],
  'M2D1 Floating Rotor 203mm': ['https://konigebikeparts.com/assets/parts/konig-m2d1.webp', '203mm × 1.8mm floating rotor from the M2D range, bolting straight onto the rear hub motor.', [
    ['M2D1 or M2D2', 'Message us your model first so we can confirm which one suits your bike.'],
    ['Caliper alignment', 'Your caliper must line up with a 203mm rotor; some bikes need an adapter.'],
  ]],
  '52T / 125mm Short Crankset': ['https://konigebikeparts.com/assets/parts/konig-crank.webp', '125mm arms for fixed-seat fat-tire e-bikes, with a 52T ring for about 18% more speed at the same cadence.', [
    ['Bottom bracket version', 'Square taper and torque-sensor versions exist; the wrong one can damage the bottom bracket or sensor. Send photos first.'],
    ['Chain length', 'A larger ring usually needs a longer chain — recheck before riding.'],
  ]],
  'Black Titanium-Coated Chain (8-speed)': ['https://konigebikeparts.com/assets/parts/konig-chain.webp', '8-speed chain with a black titanium coating to black out the drivetrain.', [
    ['Drivetrain', 'For 8-speed drivetrains only. Tell us your chainring and cassette sizes.'],
    ['Length', 'Length depends on ring and cassette and must be rechecked after fitting a larger ring.'],
  ]],
  'Octagonal Folding Pedals': ['https://konigebikeparts.com/assets/parts/konig-pedal.webp', 'Octagonal folding pedals, sold as a pair, that fold away for parking and transport.', [
    ['Crank thread', 'Pedals must match your crank thread — send us your model before ordering.'],
  ]],
  'Custom Wheelsets 20" / 24"': ['https://konigebikeparts.com/assets/photo/rhino-anodized-silver.webp', 'Fat-tire wheelsets with rims, hubs, spokes and nipples made in Taiwan, runout held within ±0.7mm.', [
    ['Size and hub', 'Choose 20" or 24", and quick-release, thru-axle or FF150 hub to suit your fork.'],
    ['Finish', 'Anodized or painted, with spoke and nipple colors on request. Complex colors take longer.'],
  ]],
  'Custom Anodized Rims': ['https://konigebikeparts.com/assets/parts/konig-rim.webp', 'Rims anodized to match your bike, usually ordered with a custom wheel build.', [
    ['Spec and color', 'Pricing depends on wheel size, tire width, hub and the anodized color.'],
  ]],
  'Alloy High-Rise Bar 730mm': ['https://konigebikeparts.com/assets/parts/konig-bar-high.webp', 'U-shaped 730mm high-rise bar in 6061 aluminum, made in Taiwan, for a more upright riding position.', [
    ['Stem and cables', 'Check stem clamp diameter and cable lengths before swapping to a taller bar.'],
  ]],
  'Alloy Low-Rise Bar 730mm': ['https://konigebikeparts.com/assets/parts/konig-bar-low.webp', '730mm low-rise bar in 6061 aluminum, made in Taiwan, with a flatter, cleaner line.', [
    ['Stem and cables', 'Check stem clamp diameter and cable lengths before swapping bars.'],
  ]],
  'Extended Rear Fender for the Rhino': ['https://konigebikeparts.com/assets/photo/fender-rhino.webp', 'Extended rear fender for the CYBERCYCLE Rhino, using stock mounts with purpose-made wide reinforced stays.', [
    ['Model', 'CYBERCYCLE Rhino only — no drilling, uses the stock mounting holes.'],
    ['Tire clearance', 'Check tire width and inflated size if you run wider tires.'],
  ]],
  'Heavy-Duty Kickstand': ['https://konigebikeparts.com/assets/parts/konig-kickstand.webp', 'Thicker, adjustable-length stand for heavy fat-tire e-bikes whose stock stand wobbles or sinks.', [
    ['Mounting point', 'Mounting points vary by frame, so send us your model before ordering.'],
  ]],
  'One-Piece Top Crown for DNM Forks': ['https://konigebikeparts.com/assets/parts/konig-dnm-crown.webp', 'One-piece top crown made for DNM upside-down forks.', [
    ['Fork model', 'For DNM upside-down forks only. Tell us your fork and bike for compatibility and pricing.'],
  ]],
}

export function guidePart(choice) {
  const [file, description, checks] = fitmentReferences[choice]
  return { photo: file.startsWith('http') ? file : '/guide/' + file + '.webp', description, checks }
}
