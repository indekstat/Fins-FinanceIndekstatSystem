/** Logo Fins: huruf F bergaya sirip (fin) berwarna emas di atas kotak biru, plus nama "Fins". */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Fins">
      <rect width="64" height="64" rx="15" fill="#0066ff" />
      <path d="M16 49V15h26v9H26v6h13v9H26v10z" fill="#fff" />
      <path d="M45 49c0-9 3-16 9-21-1 6 0 14-9 21z" fill="#fbbf24" />
    </svg>
  );
}

export default function Logo({ size = 40, sub = true }: { size?: number; sub?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark size={size} />
      <div className="leading-tight">
        <div className="text-xl font-extrabold tracking-tight text-slate-900">Fins</div>
        {sub && <div className="text-xs text-slate-500">Finance Indekstat System</div>}
      </div>
    </div>
  );
}
