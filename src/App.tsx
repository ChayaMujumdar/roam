import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Camera,
  Check, ChevronDown, Clock3, Coffee, Compass, Heart, Landmark, Leaf, LockKeyhole,
  Mail, Map, MapPin, Menu, Mountain, Navigation, Route as RouteIcon, Search, Sparkles,
  Sun, UtensilsCrossed, Waves, X,
} from 'lucide-react'
import { destinations, experiences, foods, imageFallback, type Destination, type Food } from './data'
import { getMapSearchUrl } from './services/maps'
import { getDemoTripIdea } from './services/travelAssistant'
import { generateTripIdea } from './services/gemini'
import TravelChatbot from './components/TravelChatbot'

type WishlistContextValue = { saved: string[]; toggle: (id: string) => void }
const WishlistContext = createContext<WishlistContextValue | null>(null)

function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used within the wishlist provider')
  return context
}

function readWishlist() {
  try {
    const stored = JSON.parse(window.localStorage.getItem('cheyroam-wishlist') || '[]')
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function WishlistProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(readWishlist)
  useEffect(() => {
    window.localStorage.setItem('cheyroam-wishlist', JSON.stringify(saved))
  }, [saved])
  const toggle = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  return <WishlistContext.Provider value={{ saved, toggle }}>{children}</WishlistContext.Provider>
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="ROAMVENTURE home">
      <span className="brand-mark"><Compass size={21} strokeWidth={2.2} /></span>
      <span>roam<span>venture</span></span>
    </Link>
  )
}

function Header() {
  const { saved } = useWishlist()
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Logo />
        <nav className={`main-nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/explore" onClick={closeMenu}>Explore</NavLink>
          <NavLink to="/food" onClick={closeMenu}>Local food</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
        </nav>
        <div className="nav-actions">
          <Link to="/wishlist" className="wishlist-nav" aria-label={`Wishlist, ${saved.length} saved places`}>
            <Heart size={19} />
            <span className="wishlist-count">{saved.length}</span>
          </Link>
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/register" className="button button-small">Get started <ArrowUpRight size={15} /></Link>
        </div>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Logo light />
          <p>Two minds. One journey.<br />Endless discoveries.</p>
        </div>
        <div className="footer-links">
          <div><span className="footer-label">Discover</span><Link to="/explore">Weekend escapes</Link><Link to="/food">Local food</Link><Link to="/wishlist">Your wishlist</Link></div>
          <div><span className="footer-label">ROAMVENTURE</span><Link to="/about">Our story</Link><Link to="/register">Get started</Link><Link to="/login">Log in</Link></div>
          <div className="footer-note"><span className="footer-label">A little note</span><p>Made for curious weekends and the people you share them with.</p><span className="footer-prompt">Made with care in Karnataka <span>♥</span></span></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© 2026 ROAMVENTURE. A travel discovery prototype.</span><span>Sample information only. Plan thoughtfully, travel kindly.</span></div>
    </footer>
  )
}

function PageShell({ children }: { children: ReactNode }) {
  return <><Header /><main>{children}</main><Footer /><TravelChatbot /></>
}

function SectionHeading({ eyebrow, title, copy, link, to = '/explore', light = false }: { eyebrow: string; title: string; copy?: string; link?: string; to?: string; light?: boolean }) {
  return (
    <div className={`section-heading ${light ? 'section-heading-light' : ''}`}>
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
      {link && <Link to={to} className="text-link">{link}<ArrowRight size={16} /></Link>}
    </div>
  )
}

function WishlistButton({ id }: { id: string }) {
  const { saved, toggle } = useWishlist()
  const isSaved = saved.includes(id)
  return (
    <button className={`save-button ${isSaved ? 'is-saved' : ''}`} aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={isSaved} onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggle(id) }}>
      <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
    </button>
  )
}

function DestinationCard({ destination, compact = false }: { destination: Destination; compact?: boolean }) {
  return (
    <article className={`destination-card ${compact ? 'destination-card-compact' : ''}`}>
      <Link to={`/destinations/${destination.id}`} className="destination-image">
        <img src={destination.image} alt={destination.imageAlt} onError={(event) => { event.currentTarget.src = imageFallback }} />
        <span className="image-label"><MapPin size={13} /> {destination.region}</span>
      </Link>
      <WishlistButton id={destination.id} />
      <div className="destination-content">
        <div className="card-title-row"><Link to={`/destinations/${destination.id}`}><h3>{destination.name}</h3></Link><span className="estimate-dot" title="Sample estimate">*</span></div>
        <p className="card-location"><MapPin size={13} />{destination.district}</p>
        <p className="destination-description">{destination.description}</p>
        <div className="tag-row">{destination.category.slice(0, 2).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
        <div className="destination-meta"><span><Navigation size={14} />{destination.distance}</span><span>{destination.budget}</span></div>
        <Link to={`/destinations/${destination.id}`} className="card-link">Explore details <ArrowUpRight size={15} /></Link>
      </div>
    </article>
  )
}

function FoodCard({ food }: { food: Food }) {
  return (
    <article className="food-card">
      <Link to={`/food/${food.id}`} className="food-image">
        <img src={food.image} alt={food.imageAlt} onError={(event) => { event.currentTarget.src = imageFallback }} />
        <span className="food-kind">{food.kind}</span>
      </Link>
      <div className="food-content">
        <span className="food-region"><MapPin size={13} />{food.region}</span>
        <Link to={`/food/${food.id}`}><h3>{food.name}</h3></Link>
        <p>{food.description}</p>
        <Link to={`/food/${food.id}`} className="card-link">Explore food <ArrowUpRight size={15} /></Link>
      </div>
    </article>
  )
}

const experienceIcons = [Leaf, Mountain, Waves, Landmark, Camera, Sun, RouteIcon, Sparkles]

function ExperienceCard({ item, index }: { item: typeof experiences[number]; index: number }) {
  const Icon = experienceIcons[index]
  return (
    <Link to={`/explore?category=${encodeURIComponent(item.key)}`} className="experience-card">
      <img src={item.image} alt="" onError={(event) => { event.currentTarget.src = imageFallback }} />
      <span className="experience-shade" />
      <span className="experience-icon"><Icon size={18} /></span>
      <span className="experience-name">{item.name}<ArrowUpRight size={16} /></span>
    </Link>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [origin, setOrigin] = useState('Bengaluru')
  const [query, setQuery] = useState('')
  const [budget, setBudget] = useState('')
  const [date, setDate] = useState('')

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (origin.trim()) params.set('from', origin.trim())
    if (budget) params.set('budget', budget)
    if (date) params.set('date', date)
    navigate(`/explore?${params.toString()}`)
  }

  return (
    <>
      <section className="hero">
        <img className="hero-image" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=90" alt="A still lake beneath green mountain ridges" />
        <div className="hero-shade" />
        <div className="hero-inner page-container">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="hero-kicker"><span /> YOUR NEXT LITTLE ESCAPE</span>
            <h1>Your Next Weekend<br />Has a <em>Story.</em></h1>
            <p>Find hidden escapes, taste authentic local flavours, and explore places beyond the usual tourist trails.</p>
            <div className="hero-ctas">
              <a href="#weekend-search" className="button button-light">Find your escape <ArrowDownRight size={17} /></a>
              <Link to="/explore?planner=1" className="hero-text-link">Plan my weekend <ArrowUpRight size={16} /></Link>
            </div>
          </motion.div>
          <div className="hero-note"><span className="hero-note-line" /><span>Somewhere new is closer than you think.</span></div>
        </div>
        <form className="search-panel page-container" id="weekend-search" onSubmit={submitSearch}>
          <label className="search-field">
            <span><MapPin size={16} /> Starting from</span>
            <input aria-label="Starting location" value={origin} onChange={(event) => setOrigin(event.target.value)} placeholder="e.g. Bengaluru" />
          </label>
          <label className="search-field search-destination">
            <span><Compass size={16} /> I’m dreaming of</span>
            <input aria-label="Destination" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="A place, mood or experience" />
          </label>
          <label className="search-field">
            <span><CalendarDays size={16} /> Weekend of</span>
            <input aria-label="Weekend date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="search-field search-budget">
            <span><Coffee size={16} /> Budget per person</span>
            <select aria-label="Budget per person" value={budget} onChange={(event) => setBudget(event.target.value)}>
              <option value="">Any budget</option><option value="under-3000">Under ₹3,000</option><option value="3000-5000">₹3,000–₹5,000</option><option value="5000+">₹5,000+</option>
            </select>
          </label>
          <button className="search-submit" type="submit" aria-label="Explore now"><Search size={18} /><span>Explore now</span></button>
        </form>
      </section>

      <section className="trust-strip"><div className="trust-inner page-container"><span><Sparkles size={16} /> A little less ordinary</span><span><Map size={16} /> Local-first discoveries</span><span><Heart size={16} /> Made for sharing</span><span className="trust-note">Thoughtful ideas, not one-size-fits-all itineraries.</span></div></section>

      <section className="section-pad page-container">
        <SectionHeading eyebrow="THE WEEKEND EDIT" title="The good kind of getting away." copy="Little-known corners, lovely long drives, and places that make you want to stay one more night." link="See all escapes" />
        <div className="destination-grid">
          {destinations.slice(0, 4).map((place) => <DestinationCard key={place.id} destination={place} />)}
        </div>
        <p className="data-disclaimer">* Distances and budget ranges are illustrative sample estimates, not live or verified quotes.</p>
      </section>

      <section className="experience-section section-pad">
        <div className="page-container">
          <SectionHeading eyebrow="PICK YOUR PACE" title="What does your weekend feel like?" copy="Go with the feeling. We’ll help you find the place." />
          <div className="experience-grid">{experiences.map((item, index) => <ExperienceCard item={item} index={index} key={item.name} />)}</div>
        </div>
      </section>

      <section className="section-pad page-container food-home-section">
        <div className="food-editorial">
          <div className="food-editorial-copy">
            <span className="eyebrow">THE LOCAL TABLE</span>
            <h2>Travel for the views.<br />Stay for the <em>flavours.</em></h2>
            <p>Every place has a taste you’ll remember. Meet the dishes, the makers and the little local favourites that bring Karnataka closer.</p>
            <Link to="/food" className="button">Follow the flavour <ArrowRight size={16} /></Link>
            <span className="food-editorial-note"><UtensilsCrossed size={15} /> A good trip always leaves room for lunch.</span>
          </div>
          <div className="food-feature-photo">
            <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85" alt="Colourful regional meal served with fresh ingredients" onError={(event) => { event.currentTarget.src = imageFallback }} />
            <div className="photo-caption"><span>FROM THE LOCAL TABLE</span><strong>Good food is a place, too.</strong></div>
          </div>
        </div>
        <div className="food-preview-heading"><span className="eyebrow">A TASTE OF KARNATAKA</span><Link to="/food" className="text-link">Explore all food stories <ArrowRight size={16} /></Link></div>
        <div className="food-grid food-grid-home">{foods.slice(0, 3).map((food) => <FoodCard key={food.id} food={food} />)}</div>
      </section>

      <section className="assistant-band">
        <div className="assistant-inner page-container">
          <div className="assistant-orbit"><span className="orbit-dot"><Sparkles size={21} /></span><span className="orbit-ring orbit-ring-one" /><span className="orbit-ring orbit-ring-two" /></div>
          <div><span className="eyebrow">YOUR TRAVEL SIDEKICK</span><h2>Two minds. One journey.<br />Endless discoveries.</h2><p>Tell us the kind of weekend you’re after. Get a thoughtful starting point, then make it yours.</p><span className="demo-label"><Sparkles size={13} /> Sample AI-inspired trip idea — no live AI connection</span></div>
          <Link to="/explore?planner=1" className="button button-light">Dream up a weekend <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      <section className="closing-quote page-container"><span className="quote-mark">“</span><p>Take only memories, leave only footprints, and bring home a story.</p><span>THE ROAMVENTURE WAY</span></section>
    </>
  )
}

function PageIntro({ eyebrow, title, copy, image }: { eyebrow: string; title: ReactNode; copy: string; image?: string }) {
  return (
    <section className="page-intro">
      {image && <img className="page-intro-image" src={image} alt="" onError={(event) => { event.currentTarget.src = imageFallback }} />}
      <div className="page-container page-intro-content"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div>
    </section>
  )
}

function budgetAmount(place: Destination) {
  const match = place.budget.match(/₹([\d,]+)/)
  return match ? Number(match[1].replace(',', '')) : 0
}

function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const category = params.get('category') || ''
  const budget = params.get('budget') || ''
  const planner = params.get('planner') === '1'
  const origin = params.get('from') || 'Bengaluru'
  const [idea, setIdea] = useState(() => getDemoTripIdea(query || 'the Western Ghats'))
  const [ideaSource, setIdeaSource] = useState<'gemini' | 'demo'>('demo')
  const [ideaNotice, setIdeaNotice] = useState('')
  const [ideaLoading, setIdeaLoading] = useState(false)

  const visible = useMemo(() => destinations.filter((place) => {
    const search = query.toLowerCase().trim()
    const matchesText = !search || [place.name, place.district, place.region, ...place.category].some((value) => value.toLowerCase().includes(search))
    const matchesCategory = !category || place.category.some((value) => value.toLowerCase() === category.toLowerCase())
    const amount = budgetAmount(place)
    const matchesBudget = !budget || (budget === 'under-3000' ? amount < 3000 : budget === '3000-5000' ? amount >= 3000 && amount <= 5000 : budget === '5000+' ? amount > 5000 : true)
    return matchesText && matchesCategory && matchesBudget
  }), [query, category, budget])

  const updateQuery = (value: string) => {
    setQuery(value)
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value.trim())
    else next.delete('q')
    setParams(next, { replace: true })
  }
  const clearFilters = () => { setQuery(''); setParams({}) }
  const refreshIdea = async () => {
    setIdeaLoading(true)
    const result = await generateTripIdea(query || 'the Western Ghats')
    setIdea(result.idea)
    setIdeaSource(result.source)
    setIdeaNotice(result.notice || 'Generated by the optional Gemini connection. Check local details before travelling.')
    setIdeaLoading(false)
  }

  return (
    <>
      <PageIntro eyebrow="FIND YOUR SOMEWHERE" title={<>A little further.<br /><em>A lot more you.</em></>} copy="Find your kind of escape, from misty hill roads to riverside quiet. Start with a place, a feeling, or just a free weekend." image="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1900&q=85" />
      <section className="page-container listing-section">
        {planner && <div className="planner-card"><span className="planner-icon"><Sparkles size={20} /></span><div><span className="eyebrow">YOUR WEEKEND STARTER</span><h2>{idea.title}</h2><p>{idea.summary}</p><ul>{idea.stops.map((stop) => <li key={stop}><Check size={14} />{stop}</li>)}</ul><span className="demo-label">{ideaSource === 'gemini' ? 'Generated by the optional Gemini connection. Verify local details before travelling.' : 'Sample trip idea. Configure an optional restricted Gemini browser key to request a live response.'}</span><div className="planner-actions"><button className="button button-small" type="button" onClick={refreshIdea} disabled={ideaLoading}>{ideaLoading ? 'Thinking…' : 'Get a trip idea'} <Sparkles size={14} /></button>{ideaNotice && <span className="planner-status" aria-live="polite">{ideaNotice}</span>}</div></div><button className="plain-icon" aria-label="Close weekend starter" onClick={() => { const next = new URLSearchParams(params); next.delete('planner'); setParams(next) }}><X size={18} /></button></div>}
        <div className="listing-topline"><div><span className="eyebrow">THE WEEKEND EDIT</span><h2>Good places, worth the drive.</h2><p>Starting from {origin} <span>·</span> Sample ideas to get you going</p></div><span className="results-count">{visible.length} {visible.length === 1 ? 'place' : 'places'}</span></div>
        <div className="filter-bar">
          <label className="filter-search"><Search size={17} /><input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search places or experiences" aria-label="Search places or experiences" /></label>
          <label className="filter-select"><span className="sr-only">Budget</span><select value={budget} onChange={(event) => { const next = new URLSearchParams(params); if (event.target.value) next.set('budget', event.target.value); else next.delete('budget'); setParams(next) }}><option value="">Any budget</option><option value="under-3000">Under ₹3,000</option><option value="3000-5000">₹3,000–₹5,000</option><option value="5000+">₹5,000+</option></select><ChevronDown size={15} /></label>
          {(query || category || budget) && <button className="clear-filters" onClick={clearFilters}>Clear filters <X size={14} /></button>}
        </div>
        {category && <div className="active-filter">Showing: {category}<button onClick={() => { const next = new URLSearchParams(params); next.delete('category'); setParams(next) }} aria-label="Clear category filter"><X size={14} /></button></div>}
        {visible.length ? <div className="destination-grid listing-grid">{visible.map((place) => <DestinationCard key={place.id} destination={place} />)}</div> : <div className="empty-state"><span className="empty-icon"><MapPin size={24} /></span><h3>No escapes found just yet.</h3><p>Try a different search or clear the filters to see all our sample destinations.</p><button className="button" onClick={clearFilters}>Show all escapes <ArrowRight size={16} /></button></div>}
        <p className="data-disclaimer">Distances and budget ranges are sample estimates for this frontend prototype. Please check local conditions and current prices before travelling.</p>
      </section>
      <section className="bottom-cta"><div className="page-container bottom-cta-inner"><div><span className="eyebrow">FOLLOW YOUR APPETITE</span><h2>Make room for something local.</h2><p>Find your next favourite bite along the way.</p></div><Link to="/food" className="button">Explore local food <UtensilsCrossed size={16} /></Link></div></section>
    </>
  )
}

function FoodPage() {
  const [query, setQuery] = useState('')
  const visible = foods.filter((food) => `${food.name} ${food.region} ${food.kind}`.toLowerCase().includes(query.toLowerCase().trim()))
  return (
    <>
      <PageIntro eyebrow="THE LOCAL TABLE" title={<>A place on the map.<br /><em>A flavour to remember.</em></>} copy="Get to know Karnataka one dish at a time: the familiar favourites, the regional specialties, and the stories served alongside them." image="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1900&q=85" />
      <section className="page-container listing-section food-listing">
        <div className="listing-topline"><div><span className="eyebrow">SOMETHING GOOD IS COOKING</span><h2>Follow the flavour.</h2><p>Local favourites and regional stories, all in one place.</p></div><span className="results-count">{visible.length} dishes</span></div>
        <label className="filter-search food-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a dish or region" aria-label="Find a dish or region" /></label>
        {visible.length ? <div className="food-grid food-list-grid">{visible.map((food) => <FoodCard key={food.id} food={food} />)}</div> : <div className="empty-state"><span className="empty-icon"><UtensilsCrossed size={24} /></span><h3>No dishes found.</h3><p>Try a dish name or region like Mysuru, Kodagu or coastal Karnataka.</p><button className="button" onClick={() => setQuery('')}>See every dish <ArrowRight size={16} /></button></div>}
        <p className="data-disclaimer">Dish descriptions are cultural introductions, not restaurant listings. Availability, ingredients and preparation vary by place.</p>
      </section>
      <section className="food-note-band"><div className="page-container food-note-inner"><span className="note-icon"><UtensilsCrossed size={21} /></span><div><span className="eyebrow">A NOTE ON LOCAL FOOD</span><p>Ask what’s in season, follow the aromas down a side street, and let the person behind the counter tell you what’s good today.</p></div><Coffee size={28} className="food-note-cup" /></div></section>
    </>
  )
}

function DestinationDetailPage() {
  const { id = '' } = useParams()
  const place = destinations.find((destination) => destination.id === id)
  if (!place) return <Navigate to="/explore" replace />
  const nearbyFood = foods.find((food) => place.region === 'Western Ghats' ? food.region === 'Kodagu' : food.region.includes('Karnataka'))
  return (
    <article className="detail-page">
      <section className="detail-hero">
        <img src={place.image} alt={place.imageAlt} onError={(event) => { event.currentTarget.src = imageFallback }} />
        <div className="detail-hero-shade" />
        <div className="page-container detail-hero-content"><Link to="/explore" className="back-link back-link-light"><ArrowLeft size={16} /> All escapes</Link><span className="eyebrow">{place.region} · {place.district}</span><h1>{place.name}</h1><p>{place.bestFor}</p></div>
      </section>
      <div className="page-container detail-layout">
        <div className="detail-main">
          <div className="detail-intro"><span className="eyebrow">TAKE THE SCENIC ROUTE</span><h2>A weekend with room to wander.</h2><p>{place.detail}</p><div className="tag-row">{place.category.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div></div>
          <div className="detail-facts"><div><Navigation size={18} /><span><b>Getting there</b><small>{place.distance} · indicative only</small></span></div><div><Coffee size={18} /><span><b>Sample budget</b><small>{place.budget.replace('From ', '')} · estimate only</small></span></div><div><Clock3 size={18} /><span><b>Trip rhythm</b><small>Ideal for a relaxed weekend</small></span></div></div>
          <div className="detail-note"><Sparkles size={17} /><p>Take this as inspiration, not a fixed itinerary. Check local access, weather, timings and prices before you set off.</p></div>
          {nearbyFood && <div className="nearby-food"><div><span className="eyebrow">A GOOD THING TO EAT NEARBY</span><h3>{nearbyFood.name}</h3><p>{nearbyFood.description}</p><Link className="text-link" to={`/food/${nearbyFood.id}`}>Meet this local favourite <ArrowRight size={15} /></Link></div><img src={nearbyFood.image} alt={nearbyFood.imageAlt} onError={(event) => { event.currentTarget.src = imageFallback }} /></div>}
        </div>
        <aside className="detail-aside"><div className="detail-aside-card"><span className="eyebrow">SAVE THIS ESCAPE</span><h3>Keep this one for later.</h3><p>Collect places you love and make a shortlist for your next free weekend.</p><WishlistButton id={place.id} /><a className="button detail-map-button" href={getMapSearchUrl(place.name)} target="_blank" rel="noreferrer">Look up on Maps <ArrowUpRight size={16} /></a><span className="aside-disclaimer">Opens a third-party map search. ROAMVENTURE does not provide live directions.</span></div><Link to="/explore" className="back-link"><ArrowLeft size={15} /> Back to all escapes</Link></aside>
      </div>
    </article>
  )
}

function FoodDetailPage() {
  const { id = '' } = useParams()
  const food = foods.find((item) => item.id === id)
  if (!food) return <Navigate to="/food" replace />
  return (
    <article className="food-detail-page">
      <div className="page-container food-detail-breadcrumb"><Link to="/food" className="back-link"><ArrowLeft size={16} /> All food stories</Link></div>
      <section className="page-container food-detail-layout">
        <div className="food-detail-image"><img src={food.image} alt={food.imageAlt} onError={(event) => { event.currentTarget.src = imageFallback }} /><span className="food-kind">{food.kind}</span></div>
        <div className="food-detail-copy"><span className="eyebrow"><MapPin size={13} /> {food.region} · KARNATAKA</span><h1>{food.name}</h1><p className="food-detail-lede">{food.description}</p><div className="detail-divider" /><span className="eyebrow">A LITTLE OF ITS STORY</span><p>{food.story}</p><div className="food-tip"><Coffee size={17} /><span>Ask a local where they’d go for their favourite version. The answer is often the beginning of a good story.</span></div><Link to="/food" className="button button-outline">Explore more local food <ArrowRight size={16} /></Link></div>
      </section>
      <section className="page-container related-food"><SectionHeading eyebrow="KEEP FOLLOWING THE FLAVOUR" title="More from the local table." link="See every dish" to="/food" /><div className="food-grid">{foods.filter((item) => item.id !== food.id).slice(0, 3).map((item) => <FoodCard key={item.id} food={item} />)}</div></section>
    </article>
  )
}

function WishlistPage() {
  const { saved } = useWishlist()
  const places = destinations.filter((place) => saved.includes(place.id))
  return (
    <>
      <PageIntro eyebrow="YOUR LITTLE SHORTLIST" title={<>Keep the places<br /><em>that stay with you.</em></>} copy="A collection of escapes for the weekend you haven’t planned yet." />
      <section className="page-container listing-section wishlist-section">
        {places.length ? <><div className="listing-topline"><div><span className="eyebrow">SAVED FOR LATER</span><h2>Your next story starts here.</h2><p>{places.length} {places.length === 1 ? 'place' : 'places'} waiting in your wishlist.</p></div><Link to="/explore" className="text-link">Find more escapes <ArrowRight size={16} /></Link></div><div className="destination-grid">{places.map((place) => <DestinationCard key={place.id} destination={place} />)}</div></> : <div className="empty-state wishlist-empty"><span className="empty-icon"><Bookmark size={24} /></span><h3>Nothing saved. Yet.</h3><p>Tap the heart on any escape that feels like your kind of weekend. We’ll keep it here for you.</p><Link to="/explore" className="button">Find an escape <ArrowRight size={16} /></Link></div>}
      </section>
    </>
  )
}

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const profile = { name: name.trim() || email.split('@')[0], email }
    window.localStorage.setItem('cheyroam-demo-profile', JSON.stringify(profile))
    setSubmitted(true)
  }
  return (
    <section className="auth-page">
      <div className="auth-visual"><img src="https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1300&q=85" alt="Wild deer among trees in a forest" onError={(event) => { event.currentTarget.src = imageFallback }} /><div className="auth-visual-shade" /><div className="auth-quote"><span>“</span><p>The best stories<br />start with a little<br /><em>getting lost.</em></p><span className="auth-quote-label">A ROAMVENTURE THOUGHT</span></div></div>
      <div className="auth-panel"><div className="auth-form-wrap"><Logo /><span className="eyebrow">{isRegister ? 'LET’S MAKE A PLAN' : 'GOOD TO HAVE YOU BACK'}</span><h1>{submitted ? 'You’re all set.' : isRegister ? 'Make room for more.' : 'Welcome back.'}</h1><p className="auth-intro">{submitted ? 'Your demo profile is saved in this browser. No real account has been created.' : isRegister ? 'Save the places you love and start collecting your next weekend.' : 'Pick up where your next adventure is waiting.'}</p>
        {submitted ? <div className="auth-success"><span><Check size={20} /></span><div><b>Demo {isRegister ? 'profile' : 'session'} ready</b><small>{email}</small></div></div> : <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && <label>Your name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" required /></label>}
          <label>Email address<span className="input-icon"><Mail size={16} /></span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<span className="input-icon"><LockKeyhole size={16} /></span><input type="password" placeholder="At least 8 characters" minLength={8} required /></label>
          <button className="button auth-submit" type="submit">{isRegister ? 'Create demo profile' : 'Continue with email'} <ArrowRight size={16} /></button>
          <p className="auth-disclaimer">Frontend demo only: this does not authenticate you or send your information anywhere.</p>
        </form>}
        <div className="auth-switch">{isRegister ? <>Already have a profile? <Link to="/login">Log in</Link></> : <>New to ROAMVENTURE? <Link to="/register">Get started</Link></>}</div>
      </div></div>
    </section>
  )
}

function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="A NOTE FROM THE ROAD" title={<>We believe the best<br />plans leave room for <em>wonder.</em></>} copy="ROAMVENTURE is for people who want to feel a place, not just tick it off. A little less itinerary. A little more discovery." image="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1900&q=85" />
      <section className="page-container about-intro"><div className="about-stamp"><Compass size={29} /><span>MADE FOR<br />THE WAY OUT</span></div><div className="about-copy"><span className="eyebrow">WHY ROAMVENTURE</span><h2>Not another list of places.<br />A nudge to go find your own.</h2><p>ROAMVENTURE started with a simple thought: a good weekend away is about more than the destination. It’s the winding road, the unexpected plate of food, the place you didn’t know you needed until you got there.</p><p>We bring together thoughtful destination inspiration and local food stories, with a little help imagining what your weekend could look like. This is a frontend-only prototype, made to explore that idea.</p></div></section>
      <section className="about-values"><div className="page-container"><SectionHeading eyebrow="WHAT WE’RE ABOUT" title="Travel with a little more feeling." copy="The details that make an escape feel like yours." /><div className="value-grid"><article><span><MapPin size={19} /></span><h3>Places with a point of view</h3><p>Look beyond the usual shortlist for landscapes, small towns and slower corners worth noticing.</p></article><article><span><UtensilsCrossed size={19} /></span><h3>Local flavours, always</h3><p>Food is how a place introduces itself. We make a little room for the regional favourites and their stories.</p></article><article><span><Sparkles size={19} /></span><h3>Ideas, not instructions</h3><p>Our sample trip prompts are a starting point for your own plans, never a substitute for local advice.</p></article></div></div></section>
      <section className="page-container about-last"><span className="eyebrow">THE NEXT GOOD WEEKEND</span><h2>Could be closer than you think.</h2><p>Pick a feeling, follow the road, and see what turns up.</p><Link to="/explore" className="button">Find your escape <ArrowRight size={16} /></Link></section>
    </>
  )
}

function NotFoundPage() {
  return <section className="not-found"><span className="eyebrow">A WRONG TURN, MAYBE?</span><h1>This page wandered off.</h1><p>Let’s find your way back to somewhere lovely.</p><Link to="/" className="button"><ArrowLeft size={16} /> Back home</Link></section>
}

export default function App() {
  return (
    <WishlistProvider>
      <PageShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/food" element={<FoodPage />} />
          <Route path="/destinations/:id" element={<DestinationDetailPage />} />
          <Route path="/food/:id" element={<FoodDetailPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageShell>
    </WishlistProvider>
  )
}
