type ButtonVariant = "primary" | "secondary" | "light" | "ghost";
type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-ivory hover:bg-accent hover:shadow-lg hover:shadow-accent/25",
  secondary: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  light: "bg-cream text-night hover:bg-white hover:shadow-lg hover:shadow-black/20",
  ghost: "text-ink hover:text-accent",
};

const sizes: Record<ButtonSize, string> = {
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md"): string {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
