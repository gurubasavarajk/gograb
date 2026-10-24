import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapPin, Navigation, Search, Store, Star, ArrowRight,
  ShieldCheck, SlidersHorizontal, Truck, ShoppingBag, Grid,
  Map as MapIcon, Columns, Filter, X
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES } from '@/constants/categories'
import ShopCard from '@/components/ui/ShopCard'
import EmptyState from '@/components/ui/EmptyState'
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

// Custom modern SVG pin for Leaflet map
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
        box-shadow: 0 4px 10px rgba(37,67,54,0.3);
        border: 2px solid white;
      ">
        <span style="transform: rotate(45deg); font-size: 13px; font-weight: bold;">📍</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
}

// Subcomponent to update map center
function ChangeMapView({ coords }) {
  const map = useMap()
  useEffect(() => {
    if (coords && coords.length === 2) {
      map.setView(coords, 13)
    }
  }, [coords, map])
  return null
}

export default function LocalShops() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [pincodeQuery, setPincodeQuery] = useState('')
  const [userLocation, setUserLocation] = useState(null)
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
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* ── Page Header & Hyperlocal Discovery Box ── */}
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2.5 rounded-full bg-[#E8E0CC]/50 text-[#254336] border border-[#E2DCCB]">
                  <MapPin size={22} />
                </span>
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                    Local Business & Shop Directory
                  </h1>
                  <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
                    Discover and support neighborhood stores, artisans, and boutiques near your pincode
                  </p>
                </div>
              </div>
            </div>

            {/* "Near Me" GPS Button & View Mode Toggles */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleNearMe}
                disabled={locating}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#254336] hover:bg-[#1D362B] disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Navigation size={14} className={locating ? 'animate-spin' : ''} />
                <span>{locating ? 'Detecting GPS...' : 'Shops Near Me (GPS)'}</span>
              </button>

              {/* View Switcher: Split / List / Map */}
              <div className="flex items-center bg-[#F4F1E8] border border-[#E2DCCB] rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'split' ? 'bg-[#254336] text-white shadow-xs' : 'text-[#6B7A70]'
                  }`}
                  title="Map and List split view"
                >
                  <Columns size={13} />
                  <span className="hidden sm:inline">Split</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#254336] text-white shadow-xs' : 'text-[#6B7A70]'
                  }`}
                  title="List only"
                >
                  <Grid size={13} />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'map' ? 'bg-[#254336] text-white shadow-xs' : 'text-[#6B7A70]'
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
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#E2DCCB]">
            <div className="sm:col-span-8 relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7A70]" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
                placeholder="Search shops by Pincode (e.g. 560001), Area, City, or Store Name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2DCCB] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
              {pincodeQuery && (
                <button
                  type="button"
                  onClick={() => setPincodeQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6B7A70] hover:text-[#1F2A24]"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="sm:col-span-4 flex items-center gap-2">
              <span className="text-xs text-[#6B7A70] whitespace-nowrap">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort shops by"
                className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#E2DCCB] text-xs font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71] cursor-pointer"
              >
                <option value="nearest">Nearest Proximity First</option>
                <option value="rating">Highest Customer Rating</option>
                <option value="name">Store Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Filter Pills: Category, Delivers, Pickup, Rating, Distance */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2DCCB] text-xs">
            <span className="text-[#6B7A70] font-bold flex items-center gap-1 mr-1">
              <Filter size={12} /> Filters:
            </span>

            {/* Category Dropdown Pill */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter shops by category"
              className="py-1.5 px-3 rounded-full border border-[#E2DCCB] bg-white text-xs font-semibold text-[#254336] cursor-pointer"
            >
              <option value="All">All Categories</option>
              {FIXED_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Delivers to me toggle */}
            <button
              type="button"
              onClick={() => setFilterDelivers(!filterDelivers)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterDelivers
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2DCCB] text-[#1F2A24] hover:bg-[#FAF8F2]'
              }`}
            >
              <Truck size={12} />
              <span>Delivers to me</span>
            </button>

            {/* Offers pickup toggle */}
            <button
              type="button"
              onClick={() => setFilterPickup(!filterPickup)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterPickup
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2DCCB] text-[#1F2A24] hover:bg-[#FAF8F2]'
              }`}
            >
              <ShoppingBag size={12} />
              <span>Offers Pickup</span>
            </button>

            {/* 4★ Rating toggle */}
            <button
              type="button"
              onClick={() => setFilterMinRating(filterMinRating === 4 ? null : 4)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                filterMinRating === 4
                  ? 'bg-[#254336] border-[#254336] text-white'
                  : 'bg-white border-[#E2DCCB] text-[#1F2A24] hover:bg-[#FAF8F2]'
              }`}
            >
              <Star size={11} className="fill-[#D9A467] stroke-[#D9A467]" />
              <span>4.0+ Rated</span>
            </button>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#C53030] hover:underline font-semibold ml-auto flex items-center gap-1 cursor-pointer"
              >
                <X size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Main View (Split, List, or Map) ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 rounded-2xl border border-[#E2DCCB] bg-[#FAF8F2] space-y-3">
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : processedShops.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No local shops found"
            description={
              hasActiveFilters
                ? 'No stores match your current search filters. Try widening your criteria or clearing filters.'
                : 'No vendors have registered in this directory yet. Become the first local shopkeeper to list on Go Grab!'
            }
            actionLabel={hasActiveFilters ? 'Clear All Filters' : 'Register Your Store'}
            actionLink={hasActiveFilters ? undefined : ROUTES.VENDOR_SIGNUP}
            onAction={hasActiveFilters ? resetFilters : undefined}
          />
        ) : (
          <div className="space-y-6">
            {/* Split View */}
            {viewMode === 'split' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {processedShops.map((shop) => (
                    <ShopCard key={shop.id} vendor={shop} />
                  ))}
                </div>

                <div className="lg:col-span-5 sticky top-24 h-[550px] rounded-3xl overflow-hidden border border-[#E2DCCB] shadow-soft">
                  <MapContainer center={mapCenter} zoom={12} className="w-full h-full">
                    <ChangeMapView coords={mapCenter} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {processedShops
                      .filter((s) => s.latitude && s.longitude)
                      .map((s) => (
                        <Marker
                          key={s.id}
                          position={[s.latitude, s.longitude]}
                          icon={createCustomPin(selectedShop?.id === s.id)}
                          eventHandlers={{
                            click: () => setSelectedShop(s),
                          }}
                        >
                          <Popup>
                            <div className="p-1 space-y-1 font-sans">
                              <p className="font-bold text-xs text-[#254336]">{s.business_name}</p>
                              <p className="text-[11px] text-stone-600">{s.city || 'Local Store'}</p>
                              <Link
                                to={`/shop/${s.slug || s.vendor_id || s.id}`}
                                className="inline-block text-[10px] font-bold text-[#254336] underline mt-1"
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

            {/* List Only View */}
            {viewMode === 'list' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {processedShops.map((shop) => (
                  <ShopCard key={shop.id} vendor={shop} />
                ))}
              </div>
            )}

            {/* Map Only View */}
            {viewMode === 'map' && (
              <div className="w-full h-[650px] rounded-3xl overflow-hidden border border-[#E2DCCB] shadow-soft">
                <MapContainer center={mapCenter} zoom={12} className="w-full h-full">
                  <ChangeMapView coords={mapCenter} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {processedShops
                    .filter((s) => s.latitude && s.longitude)
                    .map((s) => (
                      <Marker
                        key={s.id}
                        position={[s.latitude, s.longitude]}
                        icon={createCustomPin(selectedShop?.id === s.id)}
                      >
                        <Popup>
                          <div className="p-1 space-y-1 font-sans">
                            <p className="font-bold text-xs text-[#254336]">{s.business_name}</p>
                            <p className="text-[11px] text-stone-600">{s.city || 'Local Store'}</p>
                            <Link
                              to={`/shop/${s.slug || s.vendor_id || s.id}`}
                              className="inline-block text-[10px] font-bold text-[#254336] underline mt-1"
                            >
                              Visit Storefront →
                            </Link>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                </MapContainer>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
