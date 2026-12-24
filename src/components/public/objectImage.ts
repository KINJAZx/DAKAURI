/** Image sources of a 3D object render: a small file for phones and small cards, the full one for the rest. */
export function objectImage(object: string) {
  const src = `/3d/${object}.webp`;
  return {
    src,
    srcSet: object === "desa" ? `/3d/desa-small.webp 640w, ${src} 1120w` : `/3d/${object}-720.webp 720w, ${src} 1440w`,
  };
}
