import { Link } from 'react-router-dom'
import { PackageOpen, ArrowRight } from 'lucide-react'

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are no records to display right now.',
  actionLabel,
  actionLink,
  onAction,
  secondaryLabel,
  secondaryLink,
  onSecondaryAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 my-6 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl shadow-sm ${className}`}
    >
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5 shadow-sm">
        <Icon className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.75]" />
      </div>

      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
        {title}
      </h3>

      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {actionLabel && (actionLink ? (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all shadow-sm hover:shadow"
          >
            <span>{actionLabel}</span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all shadow-sm hover:shadow cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight size={16} />
          </button>
        ))}

        {secondaryLabel && (secondaryLink ? (
          <Link
            to={secondaryLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 font-medium text-sm transition-all"
          >
            <span>{secondaryLabel}</span>
          </Link>
        ) : (
          <button
            onClick={onSecondaryAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 font-medium text-sm transition-all cursor-pointer"
          >
            <span>{secondaryLabel}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
