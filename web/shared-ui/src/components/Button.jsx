const variants = {
  primary: 'bg-navy text-white hover:bg-navy/90 focus-visible:ring-navy',
  secondary: 'bg-gold text-white hover:bg-gold/90 focus-visible:ring-gold',
  outline: 'border border-navy/20 bg-white text-navy hover:bg-cream focus-visible:ring-navy',
};

export function Button({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  loading = false,
  href,
  type = 'button',
  ...props
}) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant] ?? variants.primary} ${className}`;
  const contents = <>{loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />}{children}</>;

  if (href) {
    return <a className={classes} href={href} aria-disabled={disabled || loading || undefined} {...props}>{contents}</a>;
  }

  return <button className={classes} type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{contents}</button>;
}
