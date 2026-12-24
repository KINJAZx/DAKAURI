/** DAKAURI emblem without a background. "dark" uses lighter blues and greens for dark surfaces. */
export function BrandLogo({ surface = "light", className }: { surface?: "light" | "dark"; className?: string }) {
  return (
    <img
      src={surface === "dark" ? "/brand/dakauri-logo-dark.svg" : "/brand/dakauri-logo.svg"}
      alt=""
      width={138}
      height={190}
      className={className}
    />
  );
}
