export const DECO_IMGS = {
  star:    "https://cdn-icons-png.flaticon.com/128/1828/1828884.png",
  sparkle: "https://cdn-icons-png.flaticon.com/128/4249/4249816.png",
  music:   "https://cdn-icons-png.flaticon.com/128/727/727245.png",
  heart:   "https://cdn-icons-png.flaticon.com/128/833/833472.png",
  rocket:  "https://cdn-icons-png.flaticon.com/128/2784/2784403.png",
  rainbow: "https://cdn-icons-png.flaticon.com/128/4133/4133589.png",
  trophy:  "https://cdn-icons-png.flaticon.com/128/2583/2583344.png",
  pencil:  "https://cdn-icons-png.flaticon.com/128/1250/1250615.png",
  note:    "https://cdn-icons-png.flaticon.com/128/3159/3159066.png",
  book:    "https://cdn-icons-png.flaticon.com/128/2232/2232688.png",
  globe:   "https://cdn-icons-png.flaticon.com/128/44/44386.png",
  balloon: "https://cdn-icons-png.flaticon.com/128/863/863684.png",
  crown:   "https://cdn-icons-png.flaticon.com/128/2583/2583479.png",
  sun:     "https://cdn-icons-png.flaticon.com/128/869/869869.png",
  moon:    "https://cdn-icons-png.flaticon.com/128/616/616554.png",
  flower:  "https://cdn-icons-png.flaticon.com/128/628/628263.png",
  medal:   "https://cdn-icons-png.flaticon.com/128/2583/2583319.png",
  cloud:   "https://cdn-icons-png.flaticon.com/128/414/414927.png",
  ramen:   "https://cdn-icons-png.flaticon.com/128/3480/3480823.png",
  diamond: "https://cdn-icons-png.flaticon.com/128/2210/2210256.png",
};

// Imagem decorativa flutuante (usada no Login)
export function FloatImg({ src, size = 40, delay = 0, style = {} }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={size}
      height={size}
      style={{
        pointerEvents: "none",
        userSelect: "none",
        opacity: 0.55,
        zIndex: 0,
        animation: `float 3s ease-in-out ${delay}s infinite`,
        ...style,
      }}
    />
  );
}
