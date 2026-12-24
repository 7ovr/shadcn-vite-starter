import { ChartColumnIcon, FileTextIcon, FolderIcon, HistoryIcon, UsersIcon } from 'lucide-react'

// One list drives the top bar and the command menu.
export const NAV_ITEMS = [
  { to: '/', label: 'Projects', icon: FolderIcon },
  { to: '/invoices', label: 'Invoices', icon: FileTextIcon },
  { to: '/activity', label: 'Activity', icon: HistoryIcon },
  { to: '/people', label: 'People', icon: UsersIcon },
  { to: '/revenue', label: 'Revenue', icon: ChartColumnIcon },
] as const
