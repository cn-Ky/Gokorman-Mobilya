const shapes: Record<string, string> = {
  Masa: "M40 105H260V118H40ZM58 118L48 200H62L74 118M226 118L238 200H252L242 118",
  Kanepe: "M55 95Q55 75 75 75H225Q245 75 245 95V135H55ZM30 120Q30 108 45 108T60 120V150H240V120Q240 108 255 108T270 120V175H30ZM48 175L42 198M252 175L258 198M150 76V150",
  Komodin: "M85 75H215V175H85ZM85 125H215M135 100H165M135 150H165M98 175L90 200M202 175L210 200",
  Koltuk: "M100 55Q150 25 200 55L192 135H108ZM78 110Q92 98 108 112V150H192V112Q208 98 222 110L215 170H85ZM98 170L86 200M202 170L214 200",
};
export function Art({ kind }: { kind: string }) {
  return <svg viewBox="0 0 300 225" className="size-full" aria-hidden="true">
    <path d="M60 225V100a90 90 0 0 1 180 0V225Z" fill="#c59d61" opacity=".14" />
    <path d="M0 200H300" stroke="#c59d61" opacity=".5" />
    <ellipse cx="150" cy="201" rx="115" ry="7" opacity=".3" />
    <path d={shapes[kind] ?? shapes.Komodin} fill="#5c3a26" stroke="#e6c891" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>;
}
