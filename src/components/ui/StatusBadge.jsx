import React from 'react'

/**
 * StatusBadge / Pill component with exact reference styling:
 * Soft tinted background + darker text + micro dot or border.
 */
export function StatusBadge({
  status = 'pending',
  label,
  size = 'md', // 'sm' | 'md'
  showDot = true,
  className = '',
}) {
  const normalized = String(status || '').toLowerCase().replace(/[\s_-]+/g, '-')

  const styles = {
    // Amber / Pending
    pending: {
      bg: 'bg-[#D9A467]/15',
      text: 'text-[#9E652A]',
      border: 'border-[#D9A467]/30',
      dot: 'bg-[#D9A467]',
      defaultLabel: 'Pending',
    },
    // Forest Green / Success
    confirmed: {
      bg: 'bg-[#254336]/10',
      text: 'text-[#254336]',
      border: 'border-[#254336]/25',
      dot: 'bg-[#254336]',
      defaultLabel: 'Confirmed',
    },
    delivered: {
      bg: 'bg-[#254336]/10',
      text: 'text-[#254336]',
      border: 'border-[#254336]/25',
      dot: 'bg-[#254336]',
      defaultLabel: 'Delivered',
    },
    'in-stock': {
      bg: 'bg-[#254336]/10',
      text: 'text-[#254336]',
      border: 'border-[#254336]/25',
      dot: 'bg-[#254336]',
      defaultLabel: 'In Stock',
    },
    completed: {
      bg: 'bg-[#254336]/10',
      text: 'text-[#254336]',
      border: 'border-[#254336]/25',
      dot: 'bg-[#254336]',
      defaultLabel: 'Completed',
    },
    active: {
      bg: 'bg-[#254336]/10',
      text: 'text-[#254336]',
      border: 'border-[#254336]/25',
      dot: 'bg-[#254336]',
      defaultLabel: 'Active',
    },
    // Slate Blue / Shipped
    shipped: {
      bg: 'bg-[#475569]/15',
      text: 'text-[#334155]',
      border: 'border-[#475569]/25',
      dot: 'bg-[#475569]',
      defaultLabel: 'Shipped',
    },
    packed: {
      bg: 'bg-[#475569]/15',
      text: 'text-[#334155]',
      border: 'border-[#475569]/25',
      dot: 'bg-[#475569]',
      defaultLabel: 'Packed',
    },
    // Sage / Out for Delivery / Made to order
    'out-for-delivery': {
      bg: 'bg-[#6B8F71]/20',
      text: 'text-[#2D5233]',
      border: 'border-[#6B8F71]/30',
      dot: 'bg-[#6B8F71]',
      defaultLabel: 'Out for Delivery',
    },
    'made-to-order': {
      bg: 'bg-[#6B8F71]/20',
      text: 'text-[#2D5233]',
      border: 'border-[#6B8F71]/30',
      dot: 'bg-[#6B8F71]',
      defaultLabel: 'Made to Order',
    },
    // Red / Coral / Warnings
    cancelled: {
      bg: 'bg-[#F78B83]/20',
      text: 'text-[#C53030]',
      border: 'border-[#F78B83]/35',
      dot: 'bg-[#C53030]',
      defaultLabel: 'Cancelled',
    },
    'low-stock': {
      bg: 'bg-[#F78B83]/20',
      text: 'text-[#C53030]',
      border: 'border-[#F78B83]/35',
      dot: 'bg-[#C53030]',
      defaultLabel: 'Low Stock',
    },
    'out-of-stock': {
      bg: 'bg-[#F78B83]/20',
      text: 'text-[#C53030]',
      border: 'border-[#F78B83]/35',
      dot: 'bg-[#C53030]',
      defaultLabel: 'Out of Stock',
    },
    // Grey / Draft
    draft: {
      bg: 'bg-stone-200/60',
      text: 'text-stone-700',
      border: 'border-stone-300',
      dot: 'bg-stone-400',
      defaultLabel: 'Draft',
    },
  }

  const current = styles[normalized] || {
    bg: 'bg-[#E8E0CC]/50',
    text: 'text-[#1F2A24]',
    border: 'border-[#E2DCCB]',
    dot: 'bg-[#6B8F71]',
    defaultLabel: status,
  }

  const sizeClass = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-semibold rounded-full border ${current.bg} ${current.text} ${current.border} ${sizeClass} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dot}`} aria-hidden="true" />}
      <span>{label || current.defaultLabel}</span>
    </span>
  )
}

export const Pill = StatusBadge
export default StatusBadge
