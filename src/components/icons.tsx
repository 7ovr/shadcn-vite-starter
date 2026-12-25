import type { SVGProps } from 'react'

// The product's own mark; replace it with yours. The favicon in public/ is the same drawing.
export function MalhamMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <rect width="24" height="24" fill="#8B5CF6" />
      <g transform="translate(3.6 3.3) scale(.7)" className="fill-white dark:fill-black">
        <path d="M12 2.5 21.5 7.8 12 13.1 2.5 7.8z" />
        <path d="M4.8 11.2 12 15.2l7.2-4 2.3 1.3-9.5 5.3-9.5-5.3z" />
        <path d="M4.8 15.9 12 19.9l7.2-4 2.3 1.3-9.5 5.3-9.5-5.3z" />
      </g>
    </svg>
  )
}

// The studio that uses the app, as its clients see it on an invoice.
export function WylamMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" {...props}>
      <rect width="40" height="40" className="fill-foreground" />
      <path
        className="fill-background"
        transform="translate(7 7) scale(.65)"
        d="M4 10h15.2l-7.6 21zM20.8 10H36l-7.6 21z"
      />
    </svg>
  )
}
