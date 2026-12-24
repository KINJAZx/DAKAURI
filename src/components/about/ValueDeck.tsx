"use client";

import { useEffect, useState } from "react";
import { objectImage } from "@/components/public/objectImage";
import { resetCard, tiltCard } from "@/components/public/cardTilt";

const objects = ["relawan", "agenda", "desa", "air", "mitra"];

/** Core values as glass cards on a stair. Phones get a swipe row, which the keyboard can scroll too. */
export function ValueDeck({ values }: { values: string[] }) {
  const [swipe, setSwipe] = useState(false);

  useEffect(() => {
    const query = matchMedia("(max-width: 599px)");
    const sync = () => setSwipe(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <ul className="value-deck" aria-labelledby="nilai-inti" tabIndex={swipe ? 0 : undefined}>
      {values.map((value, i) => {
        const object = objects[i % objects.length];
        return (
          <li
            key={i}
            className="value-card"
            data-object={object}
            onPointerMove={tiltCard}
            onPointerLeave={(e) => resetCard(e.currentTarget)}
          >
            <div className="value-face">
              <img
                sizes="(max-width: 599px) 68vw, (max-width: 1000px) 45vw, 24vw"
                {...objectImage(object)}
                alt=""
                loading="lazy"
                width="1440"
                height="1240"
              />
              <h3>{value}</h3>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
