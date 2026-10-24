import React from 'react'
import { Check } from 'lucide-react'

export function StepperProgress({
  steps = ['Cart', 'Delivery', 'Payment', 'Confirmation'],
  currentStep = 0, // 0-indexed
  onStepClick,
  className = '',
}) {
  return (
    <div className={`w-full py-4 select-none ${className}`}>
      <div className="flex items-center justify-between max-w-xl mx-auto relative">
        {/* Continuous background connector line */}
        <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#E2DCCB] -z-0" />
        
        {/* Completed connector fill */}
        <div
          className="absolute top-4 left-6 h-0.5 bg-[#254336] transition-all duration-500 -z-0"
          style={{
            width: `${Math.min(100, (currentStep / (steps.length - 1)) * 88)}%`,
          }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentStep
          const isCurrent = index === currentStep
          const isClickable = Boolean(onStepClick && index <= currentStep)

          return (
            <div
              key={step}
              onClick={() => isClickable && onStepClick(index)}
              className={`flex flex-col items-center relative z-10 ${
                isClickable ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#254336] text-white shadow-xs'
                    : isCurrent
                    ? 'bg-[#254336] text-white ring-4 ring-[#6B8F71]/25 shadow-sm scale-110'
                    : 'bg-[#FAF8F2] text-[#6B7A70] border-2 border-[#E2DCCB]'
                }`}
              >
                {isCompleted ? (
                  <Check size={16} className="stroke-[2.5]" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>

              <span
                className={`text-[11px] sm:text-xs font-semibold mt-2 tracking-wide text-center whitespace-nowrap ${
                  isCurrent
                    ? 'text-[#254336]'
                    : isCompleted
                    ? 'text-[#1F2A24]'
                    : 'text-[#6B7A70]'
                }`}
              >
                {step}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default StepperProgress
