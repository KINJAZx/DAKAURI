// Flat, screen-print style rice terraces. Every band is a solid colour from the public palette.
const WIDTH = 1440;
const HEIGHT = 400;

function ridge(band: number, offset = 0) {
  const base = 78 + band * 52 + offset;
  const swing = 46 - band * 5;
  let line = "";
  for (let x = 0; x <= WIDTH; x += 40) {
    const y =
      base +
      Math.sin(x / 250 + band * 1.35) * swing +
      Math.sin(x / 118 + band * 2.1) * swing * 0.22;
    line += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return line;
}

const hills = ["#8fd68a", "#4fb56c", "#1d935a", "#087749", "#064532"];

/** `ground` is the colour of the last band, so the landscape joins the surface below it. */
export function Landscape({ ground = "#032d22" }: { ground?: string }) {
  return (
    <div className="world" aria-hidden="true">
      <div className="sun" />
      <svg className="terraces" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
        {[...hills, ground].map((fill, band) => (
          <g key={band}>
            <path fill={fill} d={`${ridge(band)}V${HEIGHT}H0Z`} />
            {band < hills.length &&
              [14, 28].map((offset) => (
                <path
                  key={offset}
                  d={ridge(band, offset)}
                  fill="none"
                  stroke="#e8faf1"
                  strokeOpacity={band < 2 ? 0.55 : 0.28}
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
