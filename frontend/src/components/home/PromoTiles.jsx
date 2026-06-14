import React from "react";
import { useNavigate } from "react-router-dom";

export default function PromoTiles({ tiles }) {
  const navigate = useNavigate();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-5">
      {tiles.map((tile, i) => (
        <div
          key={i}
          className="pb-card relative overflow-hidden h-[260px] sm:h-[300px] group cursor-pointer"
          onClick={() => tile.link && navigate(tile.link)}
          data-testid={`promo-tile-${i}`}
        >
          <img
            src={tile.img}
            alt={tile.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/40 p-6 flex flex-col justify-end text-white">
            <span className="text-xs tracking-widest font-bold mb-1">{tile.sub}</span>
            <h3 className="pb-display text-2xl font-bold mb-2">{tile.title}</h3>
            <p className="text-sm text-white/80 mb-3">{tile.desc}</p>
            <button className="self-start bg-white text-black px-4 py-2 text-xs font-bold tracking-widest border-2 border-white hover:bg-transparent hover:text-white">
              {tile.cta}
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
