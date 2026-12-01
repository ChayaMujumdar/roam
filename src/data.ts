export type Destination = {
  id: string
  name: string
  district: string
  region: string
  description: string
  detail: string
  distance: string
  budget: string
  category: string[]
  image: string
  imageAlt: string
  bestFor: string
}

export type Food = {
  id: string
  name: string
  region: string
  description: string
  story: string
  image: string
  imageAlt: string
  kind: string
}

export const destinations: Destination[] = [
  {
    id: 'chikmagalur',
    name: 'Chikmagalur',
    district: 'Chikkamagaluru district',
    region: 'Western Ghats',
    description: 'Coffee-scented mornings beneath the quiet giants of the Ghats.',
    detail: 'Wake up to mist curling over coffee estates, winding hill roads and the first light on the Western Ghats. Chikmagalur is a choose-your-own-pace kind of escape, with scenic drives and slow afternoons among the plantations.',
    distance: '245 km from Bengaluru',
    budget: 'From ₹3,500 / person',
    category: ['Nature', 'Road trip'],
    image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'Sunlight falling through a forest of tall trees',
    bestFor: 'Coffee trails & mountain air',
  },
  {
    id: 'sakleshpur',
    name: 'Sakleshpur',
    district: 'Hassan district',
    region: 'Western Ghats',
    description: 'A slower side of the hills, with rain-washed trails and old estates.',
    detail: 'Settle into a hillside homestay, follow a trail through green estates and let the monsoon set the pace. Sakleshpur is a lovely base for an unhurried weekend in the Western Ghats.',
    distance: '220 km from Bengaluru',
    budget: 'From ₹2,800 / person',
    category: ['Hidden gem', 'Nature'],
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'A leafy forest trail in soft morning light',
    bestFor: 'Estate stays & easy hikes',
  },
  {
    id: 'coorg',
    name: 'Coorg',
    district: 'Kodagu district',
    region: 'Western Ghats',
    description: 'Find your own corner of Kodagu among pepper vines and coffee.',
    detail: 'Kodagu rewards curious travellers with plantation walks, Kodava hospitality and generous plates of local food. Make time for the journey between places as much as the destinations themselves.',
    distance: '265 km from Bengaluru',
    budget: 'From ₹4,000 / person',
    category: ['Food trail', 'Nature'],
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'Layered mountain ridges fading into the distance',
    bestFor: 'Local food & plantation stays',
  },
  {
    id: 'br-hills',
    name: 'BR Hills',
    district: 'Chamarajanagar district',
    region: 'Eastern Ghats',
    description: 'Forest-covered hills where two mountain ranges meet.',
    detail: 'At the meeting point of the Eastern and Western Ghats, Biligiri Ranganatha Hills feels wonderfully far from the city. Come for forest views, fresh air and a gentler connection with the landscape.',
    distance: '180 km from Bengaluru',
    budget: 'From ₹3,200 / person',
    category: ['Heritage', 'Wildlife', 'Quiet retreat'],
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'A sunlit green woodland with a path through it',
    bestFor: 'Forest stays & slow travel',
  },
  {
    id: 'kabini',
    name: 'Kabini',
    district: 'Mysuru district',
    region: 'Nagarahole',
    description: 'Trade the city soundtrack for water, woods and open skies.',
    detail: 'Kabini is a landscape best explored with patience. Watch the light shift over the backwaters, take a guided nature outing and give yourself room to enjoy the quiet in between.',
    distance: '210 km from Bengaluru',
    budget: 'From ₹6,000 / person',
    category: ['Wildlife', 'Quiet retreat'],
    image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'Deer standing in a green forest clearing',
    bestFor: 'Nature experiences & stillness',
  },
  {
    id: 'shivanasamudra',
    name: 'Shivanasamudra',
    district: 'Mandya district',
    region: 'Cauvery river',
    description: 'Follow the Cauvery to one of the region’s most memorable falls.',
    detail: 'The Cauvery divides around a green island before tumbling over rocky cliffs at Shivanasamudra. It makes for a refreshing day out, especially when the river is in season.',
    distance: '135 km from Bengaluru',
    budget: 'From ₹1,500 / person',
    category: ['Waterfall', 'Photography', 'Day trip'],
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'Water cascading down a green rocky waterfall',
    bestFor: 'Waterfall views & day trips',
  },
  {
    id: 'yelagiri',
    name: 'Yelagiri',
    district: 'Tirupattur district, Tamil Nadu',
    region: 'Eastern Ghats',
    description: 'A little hilltop calm, with winding roads and forested viewpoints.',
    detail: 'A winding drive brings you to Yelagiri, where forest paths, viewpoints and an easygoing hill-station rhythm make a welcome change of scene.',
    distance: '160 km from Bengaluru',
    budget: 'From ₹2,600 / person',
    category: ['Nature', 'Road trip'],
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'A peaceful mountain lake framed by green hills',
    bestFor: 'Scenic drives & lake walks',
  },
  {
    id: 'hogenakkal',
    name: 'Hogenakkal',
    district: 'Dharmapuri district, Tamil Nadu',
    region: 'Cauvery river',
    description: 'A dramatic river landscape carved into ancient dark rock.',
    detail: 'The Cauvery winds through a rugged landscape of dark rock and falls at Hogenakkal. Take in the river from designated viewpoints and make the scenery the star of your trip.',
    distance: '180 km from Bengaluru',
    budget: 'From ₹1,800 / person',
    category: ['Waterfall', 'Adventure'],
    image: 'https://images.unsplash.com/photo-1546587348-d12660c30c50?auto=format&fit=crop&w=1100&q=85',
    imageAlt: 'A wide green river winding between forested hills',
    bestFor: 'River scenery & a day out',
  },
]

export const foods: Food[] = [
  {
    id: 'pandi-curry',
    name: 'Coorg Pandi Curry',
    region: 'Kodagu',
    description: 'A deeply savoury Kodava classic, traditionally served with akki rotti.',
    story: 'Kodava pandi curry is known for its deep, peppery flavour and the distinctive tang of kachampuli. Recipes vary from one home to another, and that is part of the joy of discovering it in Kodagu.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'A richly spiced regional curry served with rice',
    kind: 'Kodava classic',
  },
  {
    id: 'mysore-dosa',
    name: 'Mysore Masala Dosa',
    region: 'Mysuru',
    description: 'A crisp, golden dosa with a lively red chutney tucked inside.',
    story: 'A Mysuru favourite with a crisp outside, soft centre and a signature layer of red chutney. Best enjoyed hot off the tawa with coconut chutney and sambar.',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'Golden dosa served with chutney and sambar',
    kind: 'Breakfast favourite',
  },
  {
    id: 'maddur-vada',
    name: 'Maddur Vada',
    region: 'Maddur',
    description: 'A crisp-edged tea-time snack from a town on the Bengaluru–Mysuru route.',
    story: 'Named for the town it comes from, Maddur vada brings together onions, chillies and a satisfyingly crunchy bite. A classic companion for a train ride or a quick chai stop.',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'A platter of golden Indian savoury snacks',
    kind: 'Tea-time snack',
  },
  {
    id: 'dharwad-peda',
    name: 'Dharwad Peda',
    region: 'Dharwad',
    description: 'A caramel-kissed milk sweet with a story rooted in North Karnataka.',
    story: 'Dharwad peda is made by slowly reducing milk into a rich, grainy sweet with a toasted caramel note. Pick up a box from a local sweet shop for a delicious edible souvenir.',
    image: 'https://images.unsplash.com/photo-1605197161470-5d7c6f68d8f8?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'Traditional Indian sweets arranged on a plate',
    kind: 'Regional sweet',
  },
  {
    id: 'mangalore-buns',
    name: 'Mangalore Buns',
    region: 'Coastal Karnataka',
    description: 'Soft, subtly sweet banana puris, made for slow coastal mornings.',
    story: 'These pillowy, slightly sweet fried breads are made with ripe banana and are a much-loved breakfast across coastal Karnataka. Try them with coconut chutney and a cup of filter coffee.',
    image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'Freshly prepared golden breakfast breads',
    kind: 'Coastal breakfast',
  },
  {
    id: 'neer-dosa',
    name: 'Neer Dosa',
    region: 'Mangaluru & Udupi',
    description: 'Delicate, lacy rice crepes that pair beautifully with coastal curries.',
    story: 'Made from a simple rice batter, neer dosa is wonderfully light and soft. Across the coast, it is served alongside everything from coconut chutney to rich, slow-cooked curries.',
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'A fresh Indian crepe served with vibrant chutneys',
    kind: 'Coastal staple',
  },
  {
    id: 'bisi-bele-bath',
    name: 'Bisi Bele Bath',
    region: 'Across Karnataka',
    description: 'A comforting one-pot meal of rice, lentils, vegetables and spice.',
    story: 'The name means “hot lentil rice”, and this much-loved Karnataka dish is a comforting balance of rice, lentils, seasonal vegetables and a fragrant spice blend.',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1000&q=85',
    imageAlt: 'A comforting bowl of rice and lentils garnished with herbs',
    kind: 'Comfort food',
  },
]

export const experiences = [
  { name: 'Nature escapes', key: 'Nature', image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=700&q=80', icon: 'leaf' },
  { name: 'Adventure', key: 'Adventure', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=700&q=80', icon: 'mountain' },
  { name: 'Waterfalls', key: 'Waterfall', image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80', icon: 'waves' },
  { name: 'Heritage', key: 'Heritage', image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=700&q=80', icon: 'landmark' },
  { name: 'Photography', key: 'Photography', image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=700&q=80', icon: 'camera' },
  { name: 'Quiet retreats', key: 'Quiet retreat', image: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=700&q=80', icon: 'sun' },
  { name: 'Road trips', key: 'Road trip', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=80', icon: 'route' },
  { name: 'Hidden gems', key: 'Hidden gem', image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=700&q=80', icon: 'sparkles' },
]

export const imageFallback = 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=80'
