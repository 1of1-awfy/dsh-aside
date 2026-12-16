/**
 * Self-contained crisp 16px SVG icons styled via `currentColor`.
 * Keeping icons local decouples the plugin from internal icon renames across DSH releases.
 */

export interface IconProps {
  readonly size?: number
  readonly className?: string
}

function Svg({
  size = 16,
  className,
  children,
}: IconProps & { readonly children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 2.2 9.4 6.1 13.3 7.5 9.4 8.9 8 12.8 6.6 8.9 2.7 7.5 6.6 6.1Z" />
      <path d="M12.5 2.5v2M11.5 3.5h2" strokeWidth="1.3" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 3.2v9.6M3.2 8h9.6" />
    </Svg>
  )
}

export function PanelRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.2" y="2.8" width="11.6" height="10.4" rx="2" />
      <path d="M9.8 2.8v10.4" />
    </Svg>
  )
}

export function PopOutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.5 3h3.5v3.5M13 3 7.8 8.2" />
      <path d="M11.5 9.2v2.3a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 11.5V6a1.5 1.5 0 0 1 1.5-1.5h2.3" />
    </Svg>
  )
}

export function SendIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 12.5V3.8M4.5 7.2 8 3.7l3.5 3.5" strokeWidth="1.7" />
    </Svg>
  )
}

export function StopIcon({ size = 16, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="8" height="8" rx="1.8" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" />
      <path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </Svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 8.3 6.5 11.2 12.5 4.8" strokeWidth="1.7" />
    </Svg>
  )
}

export function InsertDraftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.8 2.8 13.2 6.2 6.4 13H3v-3.4l6.8-6.8Z" />
      <path d="M8.5 13h4.8" />
    </Svg>
  )
}

export function RetryIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13 8a5 5 0 1 1-1.4-3.5" />
      <path d="M13 3.2v2.6h-2.6" />
    </Svg>
  )
}

export function ThinkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 2.3a4.2 4.2 0 0 0-2.4 7.7c.4.3.6.7.6 1.2v.3h3.6v-.3c0-.5.2-.9.6-1.2A4.2 4.2 0 0 0 8 2.3Z" />
      <path d="M6.5 13.5h3" />
    </Svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.2 6.2 8 10l3.8-3.8" />
    </Svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6.2 4.2 10 8l-3.8 3.8" />
    </Svg>
  )
}

export function MinimizeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 8h9" strokeWidth="1.6" />
    </Svg>
  )
}

export function QuoteIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.2 7.5h3.2v3.3H3.2V7.5Zm0 0c0-2.1 1-3.3 2.8-3.8" />
      <path d="M9.6 7.5h3.2v3.3H9.6V7.5Zm0 0c0-2.1 1-3.3 2.8-3.8" />
    </Svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.2 4.5h9.6M6.2 4.5V3.3c0-.5.4-.8.8-.8h2c.4 0 .8.3.8.8v1.2" />
      <path d="M4.5 4.5l.6 8c.1.6.5 1 1.1 1h3.6c.6 0 1-.4 1.1-1l.6-8" />
    </Svg>
  )
}

export function LayoutIcon(props: IconProps) {
  return <Svg {...props}><rect x="1.5" y="2.5" width="13" height="11" rx="2" /><path d="M9 3v10M4 6h2M4 9h2" /></Svg>
}

export function GripIcon(props: IconProps) {
  return <Svg {...props}><path d="M4 13l9-9m-4 9 4-4" /></Svg>
}
