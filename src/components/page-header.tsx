// The page's h1, with a line of context or its actions on the right.
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <h1 className="font-heading text-3xl leading-10 font-semibold tracking-tight">{title}</h1>
      {children}
    </div>
  )
}
