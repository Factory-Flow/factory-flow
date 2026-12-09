export default function SitemarkIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      height="28"
      width="130"
      viewBox="0 0 1323.51 254.57"
      fill="currentColor"
      className="text-ink mr-2"
      role="img"
      aria-label="Factory Flow Logo"
      {...props}
    >
      <defs>
        <style>{`.cls-1{font-family:AvenirNext-Bold, 'Avenir Next';font-size:169.09px;font-weight:700;}.cls-2{letter-spacing:-.05em;}.cls-3{stroke-width:0px;}`}</style>
      </defs>
      <text className="cls-1" transform="translate(276.7 172.4)">
        <tspan className="cls-2" x="0" y="0">F</tspan>
        <tspan x="89.28" y="0">actory Flow</tspan>
      </text>
      <rect className="cls-3" x="41.5" y="-41.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(97.5 -41.5) rotate(90)" />
      <rect className="cls-3" x="0" width="56" height="139" rx="17.52" ry="17.52" transform="translate(56 139) rotate(180)" />
      <rect className="cls-3" x="83" y="83" width="56" height="56" rx="17.52" ry="17.52" transform="translate(222 222) rotate(180)" />
      <path className="cls-3" d="m73.52,56h-17.52v17.52c0-9.64,7.88-17.52,17.52-17.52Z" />
      <rect className="cls-3" x="124.5" y="124.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(-41.5 346.5) rotate(-90)" />
      <rect className="cls-3" x="166" y="83" width="56" height="139" rx="17.52" ry="17.52" />
      <path className="cls-3" d="m148.48,166h17.52v-17.52c0,9.64-7.88,17.52-17.52,17.52Z" />
    </svg>
  );
}

/** Just the square mark from the logo, without the wordmark. */
export function LogoMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 222 222" fill="currentColor" aria-hidden {...props}>
      <rect x="41.5" y="-41.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(97.5 -41.5) rotate(90)" />
      <rect x="0" width="56" height="139" rx="17.52" ry="17.52" transform="translate(56 139) rotate(180)" />
      <rect x="83" y="83" width="56" height="56" rx="17.52" ry="17.52" transform="translate(222 222) rotate(180)" />
      <path d="m73.52,56h-17.52v17.52c0-9.64,7.88-17.52,17.52-17.52Z" />
      <rect x="124.5" y="124.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(-41.5 346.5) rotate(-90)" />
      <rect x="166" y="83" width="56" height="139" rx="17.52" ry="17.52" />
      <path d="m148.48,166h17.52v-17.52c0,9.64-7.88,17.52-17.52,17.52Z" />
    </svg>
  );
}
