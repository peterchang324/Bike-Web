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

// Fitment references are generic part illustrations and measurement guides.
// The product catalog supplies the exact photos, prices, and options for each listing.
const fitmentReferences = {
  'Rear shock': ['rear-shock', 'Controls how the rear wheel moves through its travel.', [
    ['Eye-to-eye length', 'Measure from the center of the upper mounting bolt to the center of the lower bolt.'],
    ['Stroke', 'Use the stroke specified on the shock or in the bike manual.'],
    ['Mounting hardware', 'Note the width of each mount and the bolt diameter.'],
  ]],
  'Suspension fork': ['fork', 'Supports the front wheel and absorbs impacts at the front of the bike.', [
    ['Wheel size and travel', 'Check the tire sidewall and the fork model or service manual.'],
    ['Steerer and crown', 'Match the steerer profile, diameter, and available length.'],
    ['Axle and brake mount', 'Record the axle dimensions and the type of caliper mount.'],
  ]],
  'Coil spring': ['spring', 'Supports the rider and bike through the rear suspension travel.', [
    ['Spring rate', 'Look for a rate printed on the spring, often in lb/in or N/mm.'],
    ['Length and inside diameter', 'Check the spring dimensions and the shock manufacturer’s limits.'],
  ]],
  'Mounting hardware': ['mounting-hardware', 'Connects a rear shock to the frame and linkage.', [
    ['Mount width', 'Measure the space between the frame or linkage tabs at each mounting point.'],
    ['Bolt and bushing size', 'Record bolt diameter and the shock eyelet or bushing type.'],
  ]],
  'Brake pads': ['brake-pads', 'The friction surfaces that press against the rotor when you pull the brake lever.', [
    ['Caliper model', 'Find the exact model printed on the caliper body.'],
    ['Pad shape and compound', 'Compare the backing plate and retention hole with the original pads. Check which compounds the rotor supports.'],
  ]],
  'Disc rotor': ['rotor', 'The disc at the wheel hub that runs between the brake pads.', [
    ['Outside diameter and thickness', 'Read the engraved dimensions or check the manufacturer’s specification.'],
    ['Hub interface', 'Check whether the rotor uses six bolts, a splined mount, or another pattern.'],
  ]],
  'Caliper': ['caliper', 'Holds the pads and applies braking force to the rotor.', [
    ['Mount and rotor size', 'Check the fork or frame mounting pattern and the rotor diameter.'],
    ['Hydraulic compatibility', 'Identify the lever, hose fittings, and brake fluid specified by the manufacturer.'],
  ]],
  'Brake lever': ['brake-lever', 'The handlebar control that actuates a brake.', [
    ['Side and brake model', 'Specify left or right, and identify the caliper and current lever.'],
    ['Hose and brake sensor', 'Check the hose fitting and whether the bike uses a motor cut-off sensor.'],
  ]],
  'Hydraulic brake set': ['brake-set', 'A matched lever, hose, and caliper assembly.', [
    ['Front or rear', 'Measure the routed hose length and specify the lever side.'],
    ['Rotor and adapter', 'Record the mount standard and rotor dimensions before choosing an adapter.'],
  ]],
  'Front wheel': ['front-wheel', 'The front rim, spokes, and hub assembly.', [
    ['Wheel and tire size', 'Read the tire sidewall and check the rim size in the manual.'],
    ['Axle and hub spacing', 'Record the axle diameter and inside distance between the fork ends.'],
    ['Brake mounting', 'Check the rotor mount and clearance at the fork.'],
  ]],
  'Rear wheel': ['rear-wheel', 'The rear rim, spokes, and hub assembly that carries the drive and brake mounts.', [
    ['Wheel, axle, and hub spacing', 'Record the rim size, axle diameter, and spacing between the rear dropouts.'],
    ['Drive and brake mounting', 'Identify the sprocket attachment and rotor bolt pattern.'],
  ]],
  Tire: ['tire', 'Provides grip and cushioning at the ground.', [
    ['Sidewall marking', 'Copy the full size printed on the tire, including its width and diameter.'],
    ['Rim and frame clearance', 'Check the supported rim widths and clearance for the tire tread.'],
  ]],
  Rim: ['rim', 'The outer hoop of a wheel that seats the tire and connects to the hub through spokes.', [
    ['Rim diameter and width', 'Use the size specified by the rim manufacturer.'],
    ['Spoke count and drilling', 'Count the holes and compare drilling to the existing hub.'],
  ]],
  Hub: ['hub', 'The center of the wheel that locates the axle and anchors the spokes.', [
    ['Axle and spacing', 'Record the axle type, diameter, hub spacing, and front or rear position.'],
    ['Interfaces', 'Check spoke count and the rotor and sprocket patterns where applicable.'],
  ]],
  Spokes: ['spokes', 'Tensioned rods that connect the hub to the rim.', [
    ['Length and gauge', 'Check the existing spoke length and diameter for the relevant side of the wheel.'],
    ['Head and nipple', 'Identify the head shape, nipple thread, and lacing pattern.'],
  ]],
  Chain: ['chain', 'Transfers power from the drive sprocket to the rear wheel.', [
    ['Chain marking', 'Read the pitch or size stamped on the chain or listed in your manual.'],
    ['Link count', 'Count the links in the current chain, including its connecting link.'],
  ]],
  Sprocket: ['sprocket', 'Meshes with the chain to transmit drive power.', [
    ['Tooth count and chain size', 'Read the stamped markings or count the teeth and check the matching chain.'],
    ['Offset and bolt pattern', 'Compare the mounting pattern and offset on your original sprocket.'],
  ]],
  'Chain guide': ['chain-guide', 'Keeps the chain aligned where it passes the frame or rear sprocket.', [
    ['Mount location and spacing', 'Measure the bolt spacing and note where the guide attaches.'],
    ['Chain width and clearance', 'Check the chain size and how much room the guide needs around the sprocket.'],
  ]],
  'Chain tensioner': ['chain-tensioner', 'Helps keep the chain properly tensioned as the bike moves.', [
    ['Mount and roller', 'Record the mounting pattern and the diameter of the existing roller.'],
    ['Chain line', 'Check the roller position and the chain size specified for the bike.'],
  ]],
}

export function guidePart(choice) {
  const [file, description, checks] = fitmentReferences[choice]
  return { photo: '/guide/' + file + '.webp', description, checks }
}
