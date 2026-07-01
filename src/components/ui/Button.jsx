import * as React from 'react';

const cn = (...classes) => classes.filter(Boolean).join(' ');

// Neon Shōnen button. asChild = clone single child (Link) with merged classes,
// so <Button asChild><Link/></Button> keeps routing. No Slot dep needed.
const Button = React.forwardRef(
  ({ className, variant = 'default', size = 'default', asChild = false, children, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]';

    const variants = {
      default: 'bg-indigo text-indigo-foreground hover:opacity-90 shadow-sm',
      primary: 'bg-indigo text-indigo-foreground hover:opacity-90 shadow-sm',
      accent: 'bg-sakura text-sakura-foreground hover:opacity-90 shadow-sm',
      destructive: 'bg-sakura text-sakura-foreground hover:opacity-90 shadow-sm',
      outline: 'border border-ink/20 bg-transparent text-ink hover:bg-frost',
      secondary: 'bg-sakura text-sakura-foreground hover:opacity-90 shadow-sm',
      ghost: 'bg-transparent text-ink hover:bg-frost',
      link: 'bg-transparent text-indigo underline-offset-4 hover:underline',
    };

    const sizes = {
      default: 'h-10 px-5 py-2 text-sm',
      sm: 'h-8 px-3 text-xs',
      lg: 'h-12 px-8 text-base',
      icon: 'h-10 w-10',
    };

    const classes = cn(base, variants[variant], sizes[size], className);

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className),
        ref,
      });
    }

    const Comp = props.href ? 'a' : 'button';
    return (
      <Comp className={classes} ref={ref} {...props}>
        {children}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button };
