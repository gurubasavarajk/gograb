import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapPin, Navigation, Search, Store, Star, Phone, ArrowRight,
  ShieldCheck, RefreshCw, SlidersHorizontal, ExternalLink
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
        background: ${isSelected ? '#ea580c' : '#059669'};
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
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
      if (!pincodeQuery) return true
      const q = pincodeQuery.toLowerCase().trim()
      const pin = (shop.pincode || shop.address?.pincode || '').toString()
      const city = (shop.city || shop.address?.city || '').toLowerCase()
      const name = (shop.business_name || '').toLowerCase()
      return pin.includes(q) || city.includes(q) || name.includes(q)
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

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* ── Page Header & Hyperlocal Controls ── */}
        <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                  <MapPin size={22} />
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">Hyperlocal Shop Discovery</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Find and support authentic local neighborhood stores near you
                  </p>
                </div>
              </div>
            </div>

            {/* "Near Me" GPS Button */}
            <button
              onClick={handleNearMe}
              disabled={locating}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer self-start md:self-auto"
            >
              <Navigation size={14} className={locating ? 'animate-spin' : ''} />
              <span>{locating ? 'Detecting GPS...' : 'Use My Current Location ("Near Me")'}</span>
            </button>
          </div>

          {/* Search by Pincode or City */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
            <div className="sm:col-span-8 relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
                placeholder="Search shops by Pincode (e.g. 560001), City, or Store Name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              <span className="text-xs text-slate-400 whitespace-nowrap">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="nearest">Nearest Distance First</option>
                <option value="rating">Highest Rated</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Main Layout: Map (Left/Top) + Shop Cards (Right/Bottom) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Map View */}
          <div className="lg:col-span-7 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs flex flex-col min-h-[420px] lg:min-h-[560px]">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Store size={14} className="text-emerald-600" />
                <span>Interactive Neighborhood Map (OpenStreetMap)</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {userLocation ? 'GPS Active' : 'Default View'}
              </span>
            </div>

            <div className="flex-1 rounded-xl overflow-hidden relative border border-slate-200 dark:border-white/10">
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
                        <div className="p-1 space-y-1 text-slate-900">
                          <p className="font-bold text-sm">{shop.business_name}</p>
                          <p className="text-xs text-slate-600">{shop.address?.city || shop.city || 'Local Store'}</p>
                          {shop.distanceKm && (
                            <p className="text-xs font-bold text-emerald-600">{shop.distanceKm} km away</p>
                          )}
                          <Link
                            to={`/?q=${encodeURIComponent(shop.business_name)}`}
                            className="inline-block mt-1 text-xs font-bold text-blue-600 hover:underline"
                          >
                            Browse Products →
                          </Link>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
              </MapContainer>
            </div>
          </div>

          {/* Shop Listings List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Stores Found ({processedShops.length})
              </h2>
              {userLocation && (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Proximity Sorted
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-2">
                    <Skeleton className="h-5 w-3/4 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                    <Skeleton className="h-4 w-1/3 rounded" />
                  </div>
                ))}
              </div>
            ) : processedShops.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No local shops in this area yet"
                description="Zero stores found matching your search. Be the first local merchant to register your shop and start selling to neighborhood customers!"
                actionLabel="Become a Seller"
                actionLink={ROUTES.VENDOR_SIGNUP}
                secondaryLabel="Clear Search"
                onSecondaryAction={() => setPincodeQuery('')}
              />
            ) : (
              <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                {processedShops.map((shop) => {
                  const isSelected = selectedShop?.id === shop.id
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
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-xs'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#141724] hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              {shop.business_name}
                            </h3>
                            {shop.is_verified && (
                              <ShieldCheck size={14} className="text-emerald-600 shrink-0" title="Verified Merchant" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {shop.address?.city || shop.city || 'Regional Store'} • PIN {shop.address?.pincode || shop.pincode || '—'}
                          </p>
                        </div>

                        {shop.distanceKm && (
                          <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                            {shop.distanceKm} km
                          </span>
                        )}
                      </div>

                      {shop.shop_description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                          {shop.shop_description}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-white/5">
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                          <Star size={13} className="fill-amber-400" />
                          <span>{shop.rating || '4.8'}</span>
                          <span className="text-slate-400 font-normal">({shop.review_count || 18})</span>
                        </div>

                        <Link
                          to={`/?q=${encodeURIComponent(shop.business_name)}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
                        >
                          <span>Explore Catalog</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}
