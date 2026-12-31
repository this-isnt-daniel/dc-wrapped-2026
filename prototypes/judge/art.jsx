// Pixel sprites on small integer grids, in the Paprika palette only.
export function Seat({ kind = 'prelim', className = '' }) {
  const [face, light, dark] = {
    prelim: ['#DFBC94', '#F5E2CE', '#A9764A'],
    out: ['#B53324', '#E5A657', '#60271C'],
    deep: ['#E5A657', '#F5E2CE', '#B53324'],
  }[kind];
  return (
    <svg className={className} viewBox="0 0 14 15" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#60271C" d="M3 0h8v1h1v7h1v5h-2v2H9v-2H5v2H3v-2H1V8h1V1h1z" />
      <path fill={face} d="M3 1h8v6H3zM2 9h10v3H2z" />
      <path fill={light} d="M3 1h8v1H3zM2 9h10v1H2z" />
      <path fill={dark} d="M3 6h8v1H3zM2 11h10v1H2z" />
    </svg>
  );
}

export function RedPen({ className }) {
  return (
    <svg className={className} viewBox="0 0 34 34" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#60271C" d="M0 34v-7h2v-3h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2V8h2V6h2V4h2V2h2V0h6v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2H7v2z" />
      <path fill="#F5E2CE" d="M2 28h2v2h2v2H2z" />
      <path fill="#B53324" d="M6 24h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2V8h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2H8v-2H6z" />
      <path fill="#E5A657" d="M24 6h2V4h2V2h2v2h2v4h-2v2h-2v2h-2v-2h-2z" />
      <path fill="#F5E2CE" d="M8 24h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2H8z" />
    </svg>
  );
}
