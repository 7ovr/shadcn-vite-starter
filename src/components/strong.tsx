// The words in a muted sentence that carry its meaning.
export function Strong({ children }: { children: React.ReactNode }) {
  return <span className="font-medium wrap-anywhere text-foreground">{children}</span>
}
