import type { AnchorHTMLAttributes } from 'react'

export type AppLinkButtonVariant = 'outlined' | 'text'

export interface AppLinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: AppLinkButtonVariant
}

/**
 * Ссылка, оформленная как кнопка. Единая замена сырых `<a>`/`<button>`
 * с классом `kb-link-button` в приложении.
 */
export function AppLinkButton({ variant = 'outlined', className, ...rest }: AppLinkButtonProps) {
  const classes = ['kb-link-button', `kb-link-button--${variant}`, className].filter(Boolean).join(' ')

  return <a className={classes} {...rest} />
}
