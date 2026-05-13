import clsx from 'clsx'

export default function Button({ children, variant = 'primary', size = 'md', className, ...props }) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-neon text-dark hover:bg-neon/90': variant === 'primary',
          'border border-neon/50 text-neon hover:bg-neon/10': variant === 'outline',
          'text-[#E8E8F0]/70 hover:bg-white/10 hover:text-[#E8E8F0]': variant === 'ghost',
        },
        {
          'px-3 py-1.5 text-xs': size === 'sm',
          'px-4 py-2 text-sm': size === 'md',
          'px-6 py-3 text-base': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
