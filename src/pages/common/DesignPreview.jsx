import React, { useState } from 'react'
import {
  ShoppingBag,
  Store,
  Heart,
  TrendingUp,
  MapPin,
  Calendar,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish, BotanicalCrest } from '@/components/common/BotanicalDecoration'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import {
  Button,
  IconButton,
  Input,
  Select,
  Textarea,
  Checkbox,
  Toggle,
  Radio,
  StatusBadge,
  Tabs,
  SearchBar,
  QuantityStepper,
  RatingStars,
  CategoryCard,
  ShopCard,
  StatCard,
  DataTable,
  StepperProgress,
  Timeline,
  Modal,
  Drawer,
  Avatar,
  Breadcrumbs,
  Pagination,
  EmptyState,
  Skeleton,
  ProductCardSkeleton,
  DateRangePicker,
  LineChart,
  DonutChart,
  BarChart,
} from '@/components/ui'
import { FIXED_CATEGORIES } from '@/constants/categories'

export default function DesignPreview() {
  const [activeTab, setActiveTab] = useState('buttons')
  const [stepperStep, setStepperStep] = useState(1)
  const [quantity, setQuantity] = useState(2)
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [radioVal, setRadioVal] = useState('home_delivery')
  const [toggleVal, setToggleVal] = useState(true)

  const sampleVendor = {
    id: 'vnd-1',
    business_name: 'Mysore Silk & Crafts Atelier',
    city: 'Mysuru, Karnataka',
    is_verified: true,
    rating: 4.8,
    review_count: 24,
    delivery_radius_km: 15,
  }

  const sampleColumns = [
    { key: 'id', header: 'Order ID' },
    { key: 'customer', header: 'Customer' },
    { key: 'amount', header: 'Amount' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
  ]

  const sampleRows = [
    { id: '#GG-9821', customer: 'Aarav Patel', amount: '₹1,450', status: 'pending' },
    { id: '#GG-9820', customer: 'Deepa Rao', amount: '₹3,200', status: 'confirmed' },
    { id: '#GG-9819', customer: 'Rahul Sharma', amount: '₹890', status: 'delivered' },
    { id: '#GG-9818', customer: 'Pooja Iyer', amount: '₹2,100', status: 'out-for-delivery' },
  ]

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] p-4 sm:p-8 lg:p-12 relative overflow-hidden font-sans">
      <BotanicalFlourish position="top-right" opacity={0.35} />
      <BotanicalFlourish position="bottom-left" opacity={0.25} />

      <div className="max-w-[1280px] mx-auto space-y-10 relative z-10">
        {/* Header */}
        <div className="border-b border-[#E2DCCB] pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <Logo variant="horizontal" size="lg" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1F2A24] mt-2">
              Design System & Component Showcase
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7A70] mt-1">
              Exact palette extracted from customer & vendor reference designs (#254336, #6B8F71, #FAF8F2, #E8E0CC).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-[#E8E0CC] text-[#254336] px-3 py-1 rounded-full font-bold">
              Branch: ui-redesign
            </span>
          </div>
        </div>

        {/* ── Section 1: Color Tokens & Brand Logos ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24] flex items-center gap-2">
            <span>1. Brand Tokens & Logos</span>
            <BotanicalCrest />
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-[#254336] text-white flex flex-col justify-between h-24 shadow-soft">
              <span className="text-xs font-bold">Forest Green</span>
              <span className="text-[11px] font-mono opacity-80">#254336 (Primary)</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#6B8F71] text-white flex flex-col justify-between h-24 shadow-soft">
              <span className="text-xs font-bold">Sage Green</span>
              <span className="text-[11px] font-mono opacity-80">#6B8F71 (Secondary)</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#E8E0CC] text-[#254336] flex flex-col justify-between h-24 shadow-soft border border-[#D9CDB2]">
              <span className="text-xs font-bold">Cream Accent</span>
              <span className="text-[11px] font-mono opacity-80">#E8E0CC (Chips)</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF8F2] text-[#1F2A24] flex flex-col justify-between h-24 shadow-soft border border-[#E2DCCB]">
              <span className="text-xs font-bold">Card Surface</span>
              <span className="text-[11px] font-mono opacity-80">#FAF8F2 (Cards)</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F1E8] text-[#1F2A24] flex flex-col justify-between h-24 shadow-soft border border-[#E2DCCB]">
              <span className="text-xs font-bold">Page Canvas</span>
              <span className="text-[11px] font-mono opacity-80">#F4F1E8 (Bg)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#6B7A70]">Horizontal</span>
              <Logo variant="horizontal" size="md" />
            </div>
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#6B7A70]">Full Logo</span>
              <Logo variant="full" size="md" />
            </div>
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#6B7A70]">Icon Emblem</span>
              <Logo variant="icon" size="md" />
            </div>
            <div className="bg-[#254336] border border-[#1B3127] rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#E8E0CC]">On Dark Card</span>
              <Logo variant="horizontal" size="sm" onDark={true} />
            </div>
          </div>
        </section>

        {/* ── Section 2: Buttons & IconButtons ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">2. Buttons & Icon Controls</h2>
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary Forest</Button>
              <Button variant="secondary">Secondary Outline</Button>
              <Button variant="cream">Cream Action</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="danger">Coral Danger</Button>
              <Button variant="primary" loading>Loading...</Button>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <IconButton icon={Heart} label="Wishlist" />
              <IconButton icon={ShoppingBag} label="Cart" badge={3} />
              <IconButton icon={Store} variant="forest" label="Store" />
              <IconButton icon={Search} variant="outline" label="Search" />
              <QuantityStepper value={quantity} onChange={setQuantity} />
              <Button variant="secondary" onClick={() => setModalOpen(true)}>Open Modal</Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
            </div>
          </div>
        </section>

        {/* ── Section 3: Status Badges (Pills) ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">3. Status Pills</h2>
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 shadow-soft flex flex-wrap gap-2.5">
            <StatusBadge status="pending" />
            <StatusBadge status="confirmed" />
            <StatusBadge status="shipped" />
            <StatusBadge status="out-for-delivery" />
            <StatusBadge status="delivered" />
            <StatusBadge status="in-stock" />
            <StatusBadge status="made-to-order" />
            <StatusBadge status="low-stock" />
            <StatusBadge status="out-of-stock" />
            <StatusBadge status="cancelled" />
            <StatusBadge status="draft" />
          </div>
        </section>

        {/* ── Section 4: Form Inputs & Controls ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">4. Form Controls</h2>
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 shadow-soft grid grid-cols-1 md:grid-cols-3 gap-5">
            <Input label="Store Name" placeholder="e.g. Kaveri Silks & Crafts" required />
            <Input label="Password" type="password" placeholder="••••••••" />
            <Select label="Category" options={FIXED_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <div className="md:col-span-3">
              <Textarea label="About the Artisan / Store" placeholder="Describe your craft story..." rows={2} />
            </div>
            <div className="flex flex-col gap-3">
              <Checkbox label="Verified Seller" description="Show verification badge on storefront" checked={true} onChange={() => {}} />
              <Toggle label="Open for In-Store Pickup" checked={toggleVal} onChange={() => setToggleVal(!toggleVal)} />
            </div>
            <div className="flex flex-col gap-2">
              <Radio name="delivery" label="Home Delivery" value="home_delivery" checked={radioVal === 'home_delivery'} onChange={() => setRadioVal('home_delivery')} />
              <Radio name="delivery" label="Storefront Pickup" value="pickup" checked={radioVal === 'pickup'} onChange={() => setRadioVal('pickup')} />
            </div>
            <div className="space-y-2">
              <DateRangePicker />
              <SearchBar placeholder="Try searching 'Handloom saree'..." />
            </div>
          </div>
        </section>

        {/* ── Section 5: Cards & Placeholders ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">5. Cards & Botanical Placeholders</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <CategoryCard category={{ name: 'Flowers & Gifts', tagline: 'Fresh blooms & handcrafted gifts' }} />
            <CategoryCard category={{ name: 'Handicrafts', tagline: 'Artisanal pottery & brassware' }} />
            <CategoryCard category={{ name: 'Fashion', tagline: 'Handloom textiles & regional apparel' }} />
            <CategoryCard category={{ name: 'Food & Sweets', tagline: 'Authentic regional snacks & delicacies' }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3">
            <ShopCard vendor={sampleVendor} />
            <ImagePlaceholder label="Botanical Illustrated Tile" theme="cream" />
            <ProductCardSkeleton />
          </div>
        </section>

        {/* ── Section 6: Stat Cards, Tables & Charts ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">6. Vendor Analytics & Data Tables</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={TrendingUp} label="Total Sales" value="₹48,920" trend={{ value: 14.2, isPositive: true }} color="forest" />
            <StatCard icon={ShoppingBag} label="Total Orders" value="38" trend={{ value: 8.5, isPositive: true }} color="sage" />
            <StatCard icon={Store} label="Low Stock Items" value="2" actionLabel="Restock" color="amber" />
            <StatCard icon={Calendar} label="Pending Orders" value="4" actionLabel="Process" color="coral" />
          </div>

          <DataTable columns={sampleColumns} data={sampleRows} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <LineChart
              data={[
                { date: 'Mon', value: 2400 },
                { date: 'Tue', value: 3800 },
                { date: 'Wed', value: 5200 },
                { date: 'Thu', value: 4100 },
                { date: 'Fri', value: 6800 },
                { date: 'Sat', value: 8900 },
                { date: 'Sun', value: 7400 },
              ]}
            />
            <DonutChart
              data={[
                { name: 'Delivered', value: 28 },
                { name: 'In Transit', value: 6 },
                { name: 'Pending', value: 4 },
              ]}
              centerLabel="Active Orders"
              centerValue={38}
            />
          </div>
        </section>

        {/* ── Section 7: Stepper & Timeline ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">7. Stepper & Order Timeline</h2>
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 shadow-soft space-y-6">
            <StepperProgress currentStep={stepperStep} onStepClick={setStepperStep} />
            <Timeline
              events={[
                { label: 'Order Placed', time: '10:30 AM', completed: true },
                { label: 'Packed & Verified', time: '11:15 AM', completed: true },
                { label: 'Out for Delivery', time: '01:00 PM', completed: false, current: true },
                { label: 'Delivered', time: 'Expected 3 PM', completed: false },
              ]}
            />
          </div>
        </section>

        {/* ── Section 8: Empty State Demo ── */}
        <section className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-[#1F2A24]">8. Zero Mock Data Empty State</h2>
          <EmptyState
            title="Your Store Catalog is Ready for Products"
            description="Add your first handcrafted item or local specialty to start reaching neighborhood buyers across India."
            actionLabel="Add First Product"
            secondaryLabel="Explore Catalog Guidelines"
          />
        </section>
      </div>

      {/* Modal Demo */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Quick Order Verification"
        subtitle="Review order fulfillment details before dispatch"
      >
        <p className="text-xs text-[#6B7A70] leading-relaxed">
          This modal adheres strictly to the Go Grab design system tokens: 16px radius, cream card surface, and forest green buttons.
        </p>
        <div className="pt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>Confirm</Button>
        </div>
      </Modal>

      {/* Drawer Demo */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filter Local Products"
        subtitle="Narrow by craft type, delivery and distance"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#6B7A70]">Filter options slide out smoothly on mobile and desktop.</p>
          <Select label="Sort By" options={['Recommended', 'Price: Low to High', 'Rating: High to Low']} />
          <Button variant="primary" className="w-full" onClick={() => setDrawerOpen(false)}>Apply Filters</Button>
        </div>
      </Drawer>
    </div>
  )
}
