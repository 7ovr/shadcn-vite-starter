import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon,
  SearchIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

type SortableColumn = {
  getIsSorted: () => false | 'asc' | 'desc'
  toggleSorting: () => void
}

export function SortHeader({
  column,
  align = 'start',
  children,
}: {
  column: SortableColumn
  align?: 'start' | 'end'
  children: React.ReactNode
}) {
  const sorted = column.getIsSorted()
  const Icon =
    sorted === 'asc' ? ArrowUpIcon : sorted === 'desc' ? ArrowDownIcon : ChevronsUpDownIcon
  const icon = <Icon aria-hidden="true" className={cn(!sorted && 'opacity-60')} />
  return (
    <span
      className={cn(
        'flex',
        align === 'end' ? '-mr-2.25 justify-end' : '-ml-2.25',
        sorted ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      <Button variant="ghost" size="xs" onClick={() => column.toggleSorting()}>
        {/* Before the label in a column of figures, so the label ends where they do. */}
        {align === 'end' ? icon : null}
        {children}
        {align === 'end' ? null : icon}
      </Button>
    </span>
  )
}

// Shows what is typed at once, and follows `value` when it changes elsewhere, such as a reset or Back.
export function SearchField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [text, setText] = useState(value)
  const [seen, setSeen] = useState(value)
  // What was typed last and has not come back as `value` yet; older values on the way are skipped.
  const [pending, setPending] = useState<string>()
  if (seen !== value) {
    setSeen(value)
    if (pending === undefined) setText(value)
    else if (pending === value) setPending(undefined)
  }

  function change(next: string) {
    const query = next.trim()
    setText(next)
    setPending(query === value ? undefined : query)
    onChange(query)
  }

  return (
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="text"
        role="searchbox"
        enterKeyHint="search"
        autoComplete="off"
        value={text}
        placeholder="Search..."
        aria-label={label}
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') change('')
        }}
      />
      {text ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Clear Search" onClick={() => change('')}>
            <XIcon aria-hidden="true" />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

export function FacetFilter<T extends string>({
  label,
  icon: Icon,
  options,
  selected,
  onChange,
}: {
  label: string
  icon: LucideIcon
  options: readonly T[]
  selected: readonly T[]
  onChange: (value: T[]) => void
}) {
  const isActive = selected.length > 0
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant={isActive ? 'secondary' : 'outline'}>
            <Icon aria-hidden="true" />
            {label}
            {isActive ? (
              <span className="font-normal text-muted-foreground">
                {selected.length === 1 ? selected[0] : selected.length}
              </span>
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent align="start" size="sm">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option}
              checked={selected.includes(option)}
              closeOnClick={false}
              onCheckedChange={(isChecked) =>
                onChange(
                  options.filter((item) => (item === option ? isChecked : selected.includes(item))),
                )
              }
            >
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
