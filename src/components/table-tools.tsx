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
  return (
    <span
      className={cn(
        'flex',
        align === 'end' ? '-mr-2 justify-end' : '-ml-2',
        sorted ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      <Button variant="ghost" size="xs" onClick={() => column.toggleSorting()}>
        {children}
        <Icon aria-hidden="true" className={cn(!sorted && 'opacity-60')} />
      </Button>
    </span>
  )
}

// Shows what is typed at once, and follows `value` when it changes elsewhere, such as a reset.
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
  const [isEditing, setEditing] = useState(false)
  if (seen !== value) {
    setSeen(value)
    if (!isEditing) setText(value)
  }

  function change(next: string) {
    setText(next)
    onChange(next)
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
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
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
          <Button variant={isActive ? 'secondary' : 'ghost'} size="sm">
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
