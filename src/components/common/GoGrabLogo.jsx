import React from 'react'
import Logo from './Logo'

/**
  * GoGrabLogo wrapper for backwards compatibility
  * Directly delegates to the official brand <Logo /> component.
  */
export default function GoGrabLogo({
  variant = 'customer',
  size = 'md',
  light = false,
  className = '',
  asLink = false,
  to = '/',
  ...props
}) {
  let logoVariant = 'horizontal'
  if (variant === 'emblem' || variant === 'icon') {
    logoVariant = 'icon'
  } else if (variant === 'full') {
    logoVariant = 'full'
  } else if (variant === 'wordmark') {
    logoVariant = 'wordmark'
  }

  return (
    <Logo
      variant={logoVariant}
      size={size}
      onDark={light}
      asLink={asLink}
      to={to}
      className={className}
      {...props}
    />
  )
}
