import { clsx } from "clsx";

const Section = ({
  children,
  className = "",
  variant = "default",
  padding = "md",
  id,
  ...props
}) => {
  const variantClasses = {
    default: "bg-cream-50",
    dark: "bg-burgundy-900 text-cream-50",
    accent: "bg-gradient-to-br from-burgundy-800 to-burgundy-900 text-cream-50",
    light: "bg-white",
    cream: "bg-cream-100",
  };

  const paddingClasses = {
    sm: "py-12",
    md: "py-16 md:py-20",
    lg: "py-20 md:py-28",
    xl: "py-24 md:py-32",
  };

  return (
    <section
      id={id}
      className={clsx(
        // overflow-x-clip: hides slide-in animations that start off to the side
        // (otherwise phones widen the page to fit them). Unlike overflow-hidden
        // it doesn't create a scroll container, so position: sticky still works.
        "relative overflow-x-clip",
        variantClasses[variant],
        paddingClasses[padding],
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
};

export default Section;
