import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapPin, Navigation, Search, Store, Star, Phone, ArrowRight,
  ShieldCheck, RefreshCw, SlidersHorizontal, ExternalLink,
  Clock, Truck, ShoppingBag, Grid, Map as MapIcon, Columns, Filter, X
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

// Haversine formula to compute distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return (R * c).toFixed(1)
}

// Custom modern SVG pin for Leaflet
const createCustomPin = (isSelected = false) => {
  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: `
      <div style="
        background: ${isSelected ? '#254336' : '#6B8F71'};
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 10px rgba(0,0,0,0.25);
        border: 2px solid white;
      ">
        <span style="transform: rotate(45deg); font-size: 14px; font-weight: bold;">🏪</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
}

// Map center updater subcomponent
function ChangeMapView({ coords }) {
  const map = useMap()
  useEffect(() => {
    if (coords && coords.length === 2) {
      map.setView(coords, 13)
    }
  }, [coords, map])
  return null
}

const CATEGORIES = ['All', 'Kirana & Grocery', 'Boutique & Fashion', 'Handicrafts & Art', 'Bakery & Sweets', 'Organic & Spices']

export default function LocalShops() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [pincodeQuery, setPincodeQuery] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [locationName, setLocationName] = useState('All India')
  const [locating, setLocating] = useState(false)
  const [selectedShop, setSelectedShop] = useState(null)
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]) // Default Bangalore
  const [sortBy, setSortBy] = useState('nearest')

  // View mode: 'split' | 'list' | 'map'
  const [viewMode, setViewMode] = useState('split')

  // Filter state
  const [filterDelivers, setFilterDelivers] = useState(false)
  const [filterPickup, setFilterPickup] = useState(false)
  const [filterMinRating, setFilterMinRating] = useState(null)
  const [filterMaxDist, setFilterMaxDist] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    fetchShops()
  }, [])

  const fetchShops = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setShops([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && Array.isArray(data)) {
        setShops(data)
      } else {
        setShops([])
      }
    } catch {
      setShops([])
    } finally {
      setLoading(false)
    }
  }

  // Handle GPS "Near Me" button
  const handleNearMe = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setUserLocation({ lat: latitude, lon: longitude })
        setMapCenter([latitude, longitude])
        setLocationName('Your Current GPS Location')
        setLocating(false)
        toast.success('Found your location! Sorting shops by proximity.')
      },
      (err) => {
        setLocating(false)
        if (err.code === 1) {
          toast.error('Location permission was denied. You can search by Pincode or City.')
        } else {
          toast.error('Unable to retrieve location.')
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  // Filter & calculate distances
  const processedShops = shops
    .map((shop) => {
      let dist = null
      if (userLocation && shop.latitude && shop.longitude) {
        dist = calculateDistance(userLocation.lat, userLocation.lon, shop.latitude, shop.longitude)
      }
      return { ...shop, distanceKm: dist }
    })
    .filter((shop) => {
      // Query filter (pincode, city, name)
      if (pincodeQuery) {
        const q = pincodeQuery.toLowerCase().trim()
        const pin = (shop.pincode || shop.address?.pincode || '').toString()
        const city = (shop.city || shop.address?.city || '').toLowerCase()
        const name = (shop.business_name || '').toLowerCase()
        if (!pin.includes(q) && !city.includes(q) && !name.includes(q)) return false
      }

      // Delivers to me filter
      if (filterDelivers && !shop.offers_delivery) return false

      // Offers pickup filter
      if (filterPickup && !shop.offers_pickup) return false

      // Rating filter
      if (filterMinRating && (shop.rating || 0) < filterMinRating) return false

      // Max distance filter (e.g. 5km)
      if (filterMaxDist && shop.distanceKm && Number(shop.distanceKm) > filterMaxDist) return false

      // Category filter
      if (selectedCategory && selectedCategory !== 'All') {
        const tags = Array.isArray(shop.category_tags) ? shop.category_tags : []
        const inTags = tags.some((t) => t.toLowerCase().includes(selectedCategory.toLowerCase()))
        const inDesc = (shop.about || shop.shop_description || '').toLowerCase().includes(selectedCategory.toLowerCase())
        if (!inTags && !inDesc) return false
      }

      return true
    })
    .sort((a, b) => {
      if (sortBy === 'nearest') {
        if (a.distanceKm && b.distanceKm) return Number(a.distanceKm) - Number(b.distanceKm)
        if (a.distanceKm) return -1
        if (b.distanceKm) return 1
      }
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0)
      }
      return (a.business_name || '').localeCompare(b.business_name || '')
    })

  const hasActiveFilters = filterDelivers || filterPickup || filterMinRating || filterMaxDist || selectedCategory !== 'All' || pincodeQuery

  const resetFilters = () => {
    setFilterDelivers(false)
    setFilterPickup(false)
    setFilterMinRating(null)
    setFilterMaxDist(null)
    setSelectedCategory('All')
    setPincodeQuery('')
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* ── Page Header & Hyperlocal Discovery Box ── */}
        <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#DDE5DE] text-[#254336]">
                  <MapPin size={22} />
                </span>
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#254336] dark:text-white">
                    Local Business & Shop Directory
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Discover and support neighborhood stores, artisans, and boutiques near your pincode
                  </p>
                </div>
              </div>
            </div>

            {/* "Near Me" GPS Button & View Mode Toggles */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleNearMe}
                disabled={locating}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#254336] hover:bg-[#1e362c] disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Navigation size={14} className={locating ? 'animate-spin' : ''} />
                <span>{locating ? 'Detecting GPS...' : 'Shops Near Me (GPS)'}</span>
              </button>

              {/* View Switcher: Split / List / Map */}
              <div className="flex items-center bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 rounded-full p-1">
                <button
                  onClick={() => setViewMode('split')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'split' ? 'bg-[#254336] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title="Map and List split view"
                >
                  <Columns size={13} />
                  <span className="hidden sm:inline">Split</span>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#254336] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title="List only"
                >
                  <Grid size={13} />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'map' ? 'bg-[#254336] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title="Full map view"
                >
                  <MapIcon size={13} />
                  <span className="hidden sm:inline">Map</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search by Pincode, City or Name */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#E2E5DF] dark:border-white/10">
            <div className="sm:col-span-8 relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
                placeholder="Search shops by Pincode (e.g. 560001), Area, City, or Store Name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#254336]"
              />
              {pincodeQuery && (
                <button
                  onClick={() => setPincodeQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="sm:col-span-4 flex items-center gap-2">
              <span className="text-xs text-slate-500 whitespace-nowrap">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 text-xs font-semibold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#254336] cursor-pointer"
              >
                <option value="nearest">Nearest Distance First</option>
                <option value="rating">Highest Customer Rating</option>
                <option value="name">Store Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Filter Pills: Category, Delivers, Pickup, Rating, Distance */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E5DF] dark:border-white/10 text-xs">
            <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
              <Filter size={12} /> Filters:
            </span>

            {/* Category Dropdown Pill */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-1.5 px-3 rounded-full border border-[#E2E5DF] bg-[#F5F6F2] text-xs font-medium text-[#254336] cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Delivers to me toggle */}
            <button
              onClick={() => setFilterDelivers(!filterDelivers)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterDelivers
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2E5DF] text-slate-700 hover:bg-[#F5F6F2]'
              }`}
            >
              <Truck size={12} />
              <span>Delivers to me</span>
            </button>

            {/* Offers pickup toggle */}
            <button
              onClick={() => setFilterPickup(!filterPickup)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterPickup
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2E5DF] text-slate-700 hover:bg-[#F5F6F2]'
              }`}
            >
              <ShoppingBag size={12} />
              <span>Offers Pickup</span>
            </button>

            {/* 4★ Rating toggle */}
            <button
              onClick={() => setFilterMinRating(filterMinRating === 4 ? null : 4)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                filterMinRating === 4
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2E5DF] text-slate-700 hover:bg-[#F5F6F2]'
              }`}
            >
              <Star size={11} className="fill-amber-400 stroke-amber-400" />
              <span>4.0+ Rated</span>
            </button>

            {/* Within 5 km toggle */}
            <button
              onClick={() => setFilterMaxDist(filterMaxDist === 5 ? null : 5)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                filterMaxDist === 5
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2E5DF] text-slate-700 hover:bg-[#F5F6F2]'
              }`}
            >
              <MapPin size={11} />
              <span>Within 5 km</span>
            </button>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs text-rose-600 hover:underline font-semibold ml-auto flex items-center gap-1 cursor-pointer"
              >
                <X size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Main Layout (Split, List Only, or Map Only) ── */}
        <div className={`grid gap-6 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>

          {/* Map View Container */}
          {(viewMode === 'split' || viewMode === 'map') && (
            <div className={`${viewMode === 'split' ? 'lg:col-span-7' : 'w-full'} bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-4 shadow-xs flex flex-col min-h-[420px] lg:min-h-[580px]`}>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-bold text-[#254336] dark:text-white flex items-center gap-1.5">
                  <Store size={14} className="text-[#6B8F71]" />
                  <span>Interactive Neighborhood Map (OpenStreetMap)</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {userLocation ? 'GPS Proximity Active' : 'Default View'}
                </span>
              </div>

              <div className="flex-1 rounded-2xl overflow-hidden relative border border-[#E2E5DF] dark:border-white/10">
                <MapContainer
                  center={mapCenter}
                  zoom={12}
                  scrollWheelZoom={false}
                  style={{ height: '100%', width: '100%', minHeight: '380px' }}
                >
                  <ChangeMapView coords={mapCenter} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* Seller Pins */}
                  {processedShops
                    .filter((s) => s.latitude && s.longitude)
                    .map((shop) => (
                      <Marker
                        key={shop.id}
                        position={[shop.latitude, shop.longitude]}
                        icon={createCustomPin(selectedShop?.id === shop.id)}
                        eventHandlers={{
                          click: () => {
                            setSelectedShop(shop)
                          },
                        }}
                      >
                        <Popup>
                          <div className="p-1 space-y-1 text-slate-900 font-sans">
                            <p className="font-bold text-sm text-[#254336]">{shop.business_name}</p>
                            <p className="text-xs text-slate-600">{shop.address?.city || shop.city || 'Local Store'}</p>
                            {shop.distanceKm && (
                              <p className="text-xs font-bold text-[#6B8F71]">{shop.distanceKm} km away</p>
                            )}
                            <Link
                              to={`/shop/${shop.slug || shop.vendor_id || shop.id}`}
                              className="inline-block mt-1 text-xs font-bold text-[#254336] underline"
                            >
                              Visit Storefront →
                            </Link>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                </MapContainer>
              </div>
            </div>
          )}

          {/* Shop Listings Container */}
          {(viewMode === 'split' || viewMode === 'list') && (
            <div className={`${viewMode === 'split' ? 'lg:col-span-5' : 'w-full'} space-y-4`}>
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E5DF] dark:border-white/10">
                <h2 className="text-sm font-bold text-[#254336] dark:text-white">
                  Stores Found ({processedShops.length})
                </h2>
                {userLocation && (
                  <span className="text-[11px] font-semibold text-[#6B8F71]">
                    Proximity Sorted
                  </span>
                )}
              </div>

              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="p-4 rounded-2xl border border-[#E2E5DF] dark:border-white/10 space-y-2 bg-white">
                      <Skeleton className="h-5 w-3/4 rounded" />
                      <Skeleton className="h-3 w-1/2 rounded" />
                      <Skeleton className="h-4 w-1/3 rounded" />
                    </div>
                  ))}
                </div>
              ) : processedShops.length === 0 ? (
                <EmptyState
                  icon={Store}
                  title="No local shops match your criteria"
                  description="Zero stores found matching your filters. Try clearing filters or be the first local merchant to create an online storefront here!"
                  actionLabel="Become a Seller"
                  actionLink={ROUTES.VENDOR_SIGNUP}
                  secondaryLabel="Reset Filters"
                  onSecondaryAction={resetFilters}
                />
              ) : (
                <div className={`space-y-3 ${viewMode === 'split' ? 'max-h-[580px] overflow-y-auto pr-1' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 space-y-0'}`}>
                  {processedShops.map((shop) => {
                    const isSelected = selectedShop?.id === shop.id
                    const shopSlug = shop.slug || shop.vendor_id || shop.id
                    return (
                      <div
                        key={shop.id}
                        onClick={() => {
                          setSelectedShop(shop)
                          if (shop.latitude && shop.longitude) {
                            setMapCenter([shop.latitude, shop.longitude])
                          }
                        }}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#254336] bg-[#DDE5DE]/30 shadow-xs'
                            : 'border-[#E2E5DF] dark:border-white/10 bg-white dark:bg-[#141724] hover:border-[#254336]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                {shop.business_name}
                              </h3>
                              {shop.is_verified && (
                                <ShieldCheck size={14} className="text-[#254336] shrink-0" title="Verified Merchant" />
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {shop.address?.city || shop.city || 'Regional Store'} • PIN {shop.address?.pincode || shop.pincode || '—'}
                            </p>
                          </div>

                          {shop.distanceKm && (
                            <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DDE5DE] text-[#254336]">
                              {shop.distanceKm} km
                            </span>
                          )}
                        </div>

                        {/* Capabilities Badges */}
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {shop.offers_pickup && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                              Pickup today
                            </span>
                          )}
                          {shop.offers_delivery && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                              Delivery available
                            </span>
                          )}
                        </div>

                        {shop.about && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                            {shop.about}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#E2E5DF] dark:border-white/5">
                          <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                            <Star size={13} className="fill-amber-400" />
                            <span>{shop.rating || '4.8'}</span>
                            <span className="text-slate-400 font-normal">({shop.review_count || 18})</span>
                          </div>

                          <Link
                            to={`/shop/${shopSlug}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#254336] bg-[#DDE5DE] hover:bg-[#ced9cf] px-3 py-1.5 rounded-full transition-colors"
                          >
                            <span>Visit Storefront</span>
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  )
}
