export default function Skeleton({ className = "", light = false }: { className?: string; light?: boolean }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-xl ${light ? "bg-white/30" : "bg-[#eee0e6]"} ${className}`} />;
}
