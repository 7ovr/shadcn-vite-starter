import burslemLogo from '@/fake-api/images/logos/burslem.svg'
import byrnessLogo from '@/fake-api/images/logos/byrness.svg'
import feltonLogo from '@/fake-api/images/logos/felton.svg'
import glantonLogo from '@/fake-api/images/logos/glanton.svg'
import heppleLogo from '@/fake-api/images/logos/hepple.svg'
import tarsetLogo from '@/fake-api/images/logos/tarset.svg'
import amyLowther from '@/fake-api/images/people/amy-lowther.webp'
import claraWinther from '@/fake-api/images/people/clara-winther.webp'
import elifDemir from '@/fake-api/images/people/elif-demir.webp'
import graceEllis from '@/fake-api/images/people/grace-ellis.webp'
import inesCastellano from '@/fake-api/images/people/ines-castellano.webp'
import kwameMensah from '@/fake-api/images/people/kwame-mensah.webp'
import marcusHale from '@/fake-api/images/people/marcus-hale.webp'
import milanGray from '@/fake-api/images/people/milan-gray.webp'
import nadiaKim from '@/fake-api/images/people/nadia-kim.webp'
import oskarNyholm from '@/fake-api/images/people/oskar-nyholm.webp'
import rosaFenwick from '@/fake-api/images/people/rosa-fenwick.webp'
import signeAaberg from '@/fake-api/images/people/signe-aaberg.webp'
import sukiNakamura from '@/fake-api/images/people/suki-nakamura.webp'
import tomBecker from '@/fake-api/images/people/tom-becker.webp'
import burslemKiln from '@/fake-api/images/projects/burslem-kiln.webp'
import burslemCover from '@/fake-api/images/projects/burslem.webp'
import byrnessJetty from '@/fake-api/images/projects/byrness-jetty.webp'
import byrnessRoom from '@/fake-api/images/projects/byrness-room.webp'
import byrnessCover from '@/fake-api/images/projects/byrness.webp'
import feltonCover from '@/fake-api/images/projects/felton.webp'
import glantonCover from '@/fake-api/images/projects/glanton.webp'
import heppleCover from '@/fake-api/images/projects/hepple.webp'
import tarsetCover from '@/fake-api/images/projects/tarset.webp'
import type { ActivityEvent } from '@/features/activity/lib/types'
import type { Invoice, PaymentMethod } from '@/features/invoices/lib/types'
import type { Member } from '@/features/people/lib/types'
import type { Discipline, LaneId, Task } from '@/features/projects/lib/types'
import { addDays, toDay } from '@/lib/days'
import type { Person } from '@/lib/types'

const today = () => toDay()
const inDays = (amount: number) => addDays(today(), amount)
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const HOUR = 60
const DAY = 24 * HOUR

const person = (id: string, name: string, role: string, photo: string): Person => ({
  id,
  name,
  role,
  photo,
})

const TEAM = {
  grace: person('grace', 'Grace Ellis', 'Founder', graceEllis),
  milan: person('milan', 'Milan Gray', 'Lead Developer', milanGray),
  ines: person('ines', 'Ines Castellano', 'Design Lead', inesCastellano),
  amy: person('amy', 'Amy Lowther', 'Studio Manager', amyLowther),
  oskar: person('oskar', 'Oskar Nyholm', 'Developer', oskarNyholm),
  kwame: person('kwame', 'Kwame Mensah', 'Developer', kwameMensah),
  elif: person('elif', 'Elif Demir', 'Product Designer', elifDemir),
  nadia: person('nadia', 'Nadia Kim', 'QA Engineer', nadiaKim),
}

const CLIENTS = {
  byrness: {
    id: 'byrness',
    name: 'Byrness House',
    logo: byrnessLogo,
    contact: person('signe', 'Signe Aaberg', 'Owner', signeAaberg),
  },
  burslem: {
    id: 'burslem',
    name: 'Burslem',
    logo: burslemLogo,
    contact: person('rosa', 'Rosa Fenwick', 'Head Potter', rosaFenwick),
  },
  hepple: {
    id: 'hepple',
    name: 'Hepple Tea',
    logo: heppleLogo,
    contact: person('suki', 'Suki Nakamura', 'Head of Online', sukiNakamura),
  },
  glanton: {
    id: 'glanton',
    name: 'Glanton Brewing',
    logo: glantonLogo,
    contact: person('marcus', 'Marcus Hale', 'Taproom Manager', marcusHale),
  },
  felton: {
    id: 'felton',
    name: 'Felton Flowers',
    logo: feltonLogo,
    contact: person('clara', 'Clara Winther', 'Founder', claraWinther),
  },
  tarset: {
    id: 'tarset',
    name: 'Tarset Joinery',
    logo: tarsetLogo,
    contact: person('tom', 'Tom Becker', 'Workshop Owner', tomBecker),
  },
}

export type ClientId = keyof typeof CLIENTS

type TaskSeed = [
  title: string,
  discipline: Discipline,
  lane: LaneId,
  dueIn: number,
  owner: keyof typeof TEAM,
  // A plus marks a step that is done.
  steps: string[],
  files?: string[],
]

export type ProjectRecord = {
  id: string
  name: string
  brief: string
  cover: string
  coverAlt: string
  liveOn: string
  clientId: ClientId
  tasks: Task[]
}

function project(
  clientId: ClientId,
  name: string,
  brief: string,
  cover: [src: string, alt: string],
  liveIn: number,
  seeds: TaskSeed[],
): ProjectRecord {
  const id = `${clientId}-${name.toLowerCase().replaceAll(' ', '-')}`
  const tasks = seeds.map(
    ([title, discipline, lane, dueIn, owner, steps, files = []], index): Task => ({
      id: `${clientId}-${index + 1}`,
      title,
      discipline,
      lane,
      dueOn: inDays(dueIn),
      movedOn: inDays(lane === 'done' ? dueIn : -(index % 4) - 1),
      owner: TEAM[owner],
      steps: steps.map((step) => ({
        text: step.replace(/^\+/, ''),
        isDone: step.startsWith('+'),
      })),
      files,
    }),
  )
  return {
    id,
    name,
    brief,
    cover: cover[0],
    coverAlt: cover[1],
    liveOn: inDays(liveIn),
    clientId,
    tasks,
  }
}

const projects = () => [
  project(
    'byrness',
    'Booking Site',
    'Six rooms, real availability and a deposit paid at booking.',
    [byrnessCover, 'A stone country house reflected in a still pond'],
    21,
    [
      [
        'Write The Spring Offers Page',
        'Content',
        'todo',
        10,
        'amy',
        ['Midweek Stay', 'Garden Dinner'],
        ['offers.docx'],
      ],
      ['Design The Gift Card Email', 'Design', 'todo', 13, 'ines', ['+Gift Card', 'Print Version']],
      [
        'Connect Room Availability',
        'Build',
        'todo',
        15,
        'milan',
        ['Calendar Sync', 'Sold Out Dates', 'Late Checkout Option'],
        ['room-plan.pdf'],
      ],
      [
        'Build The Booking Form',
        'Build',
        'progress',
        3,
        'milan',
        ['+Dates And Rooms', '+Deposit Payment', 'Confirmation Email'],
        ['booking-flow.pdf'],
      ],
      [
        'Design The Room Pages',
        'Design',
        'progress',
        6,
        'ines',
        ['+Lake Rooms', 'Forest Rooms', 'Phone Layout'],
        ['rooms-v1.pdf', 'lake-room.jpg'],
      ],
      [
        'Approve The Home Page Photos',
        'Content',
        'review',
        2,
        'grace',
        ['+House At Dawn', '+Dining Room'],
        ['home-photos-v2.pdf'],
      ],
      [
        'Confirm The Room Rates',
        'Content',
        'review',
        6,
        'amy',
        ['+Weekend Rates', '+Winter Rates'],
        ['room-rates.pdf'],
      ],
      ['Move The Domain', 'Build', 'done', -6, 'milan', ['+Email Still Arrives']],
      [
        'Choose The Color Palette',
        'Design',
        'done',
        -8,
        'ines',
        ['+Moss And Stone'],
        ['palette.pdf'],
      ],
      [
        'Agree On The Page List',
        'Content',
        'done',
        -12,
        'grace',
        ['+Eight Pages, One Booking Flow'],
        ['site-map.pdf'],
      ],
    ],
  ),
  project(
    'burslem',
    'Studio Shop',
    'An online shop for a pottery, with stock shared with the counter.',
    [burslemCover, 'A potter pouring white glaze from a jug'],
    34,
    [
      [
        'Photograph The Spring Glazes',
        'Content',
        'progress',
        4,
        'amy',
        ['+Jugs', 'Cups And Bowls'],
        ['shot-list.pdf'],
      ],
      [
        'Sync Stock With The Till',
        'Build',
        'progress',
        8,
        'oskar',
        ['+Read Stock', 'Hold During Checkout', 'Restock Alert'],
      ],
      [
        'Design The Product Page',
        'Design',
        'review',
        5,
        'elif',
        ['+Glaze Picker', '+Care Notes'],
        ['product-page-v3.pdf'],
      ],
      [
        'Set Up Shipping Zones',
        'Build',
        'todo',
        16,
        'oskar',
        ['Domestic', 'Overseas', 'Fragile Packing'],
      ],
      ['Write The Care Guide', 'Content', 'todo', 19, 'amy', ['Dishwasher', 'Oven']],
      [
        'Pick The Shop Platform',
        'Build',
        'done',
        -15,
        'milan',
        ['+Fees Compared'],
        ['platform-notes.pdf'],
      ],
    ],
  ),
  project(
    'hepple',
    'Tea Club',
    'A monthly tea subscription people can pause, skip or gift.',
    [heppleCover, 'An open book and a mug of tea on a rainy window seat'],
    12,
    [
      [
        'Test A Failed Card Payment',
        'Build',
        'progress',
        1,
        'nadia',
        ['+Card Declined', '+Expired Card', 'Retry After Three Days'],
      ],
      [
        'Approve The Welcome Email',
        'Content',
        'review',
        2,
        'amy',
        ['+First Box', '+How To Pause'],
        ['welcome-email.pdf'],
      ],
      ['Build Pause And Skip', 'Build', 'progress', 5, 'kwame', ['+Pause', 'Skip A Month']],
      ['Add Gift Subscriptions', 'Build', 'todo', 9, 'kwame', ['Gift Note', 'Start Date']],
      ['Design The Plan Picker', 'Design', 'done', -3, 'elif', ['+Three Sizes'], ['plans-v4.pdf']],
      ['Write The Tasting Notes', 'Content', 'done', -5, 'amy', ['+Twelve Teas']],
      ['Connect The Payment Provider', 'Build', 'done', -9, 'kwame', ['+Test Mode', '+Live Mode']],
      ['Agree The Launch Offer', 'Content', 'done', -11, 'grace', ['+First Box Half Price']],
    ],
  ),
  project(
    'glanton',
    'Taproom App',
    'Order to the table, with tabs that close themselves at last call.',
    [glantonCover, 'A brewer checking a glass beside a steel tank'],
    48,
    [
      [
        'Map The Table Numbers',
        'Design',
        'progress',
        7,
        'elif',
        ['+Taproom', 'Garden'],
        ['floor-plan.pdf'],
      ],
      ['Print Orders At The Bar', 'Build', 'todo', 18, 'milan', ['Kitchen Copy', 'Bar Copy']],
      [
        'Close Tabs At Last Call',
        'Build',
        'todo',
        24,
        'oskar',
        ['Warning At 10:30 PM', 'Charge The Card'],
      ],
      [
        'Agree On The First Release',
        'Content',
        'done',
        -4,
        'grace',
        ['+Order, Pay, Close'],
        ['scope.pdf'],
      ],
      ['Interview The Bar Team', 'Content', 'done', -10, 'nadia', ['+Two Shifts Watched']],
    ],
  ),
  project(
    'felton',
    'Delivery Planner',
    'Routes for four delivery bikes, planned every morning before the market opens.',
    [feltonCover, 'Buckets of cut flowers outside a market stall'],
    27,
    [
      [
        'Show The Route On A Phone',
        'Build',
        'progress',
        4,
        'kwame',
        ['+Stop List', 'Map View', 'Signed For'],
      ],
      [
        'Approve The Driver Screen',
        'Design',
        'review',
        1,
        'ines',
        ['+Large Buttons', '+Rain Mode'],
        ['driver-screen-v2.pdf'],
      ],
      [
        'Import The Order Sheet',
        'Build',
        'todo',
        11,
        'nadia',
        ['Check Addresses', 'Merge Repeat Stops'],
      ],
      ['Name The Delivery Zones', 'Content', 'done', -2, 'amy', ['+Five Zones']],
      ['Test A Morning Route', 'Build', 'done', -7, 'kwame', ['+Eleven Stops']],
    ],
  ),
  project(
    'tarset',
    'Quote Builder',
    'Customers size a table online and get a price in a minute.',
    [tarsetCover, 'A joiner planing an oak board in a workshop'],
    55,
    [
      [
        'Draw The Table Preview',
        'Design',
        'progress',
        9,
        'elif',
        ['+Top', 'Legs', 'Edge Profiles'],
      ],
      [
        'Price Oak, Ash And Walnut',
        'Content',
        'review',
        3,
        'grace',
        ['+Boards', '+Finish', '+Delivery'],
        ['price-list.xlsx'],
      ],
      ['Email The Quote As A PDF', 'Build', 'todo', 22, 'oskar', ['Layout', 'Valid For 30 Days']],
      ['Save A Quote For Later', 'Build', 'todo', 26, 'oskar', ['Private Link']],
      ['Measure The Current Form', 'Content', 'done', -6, 'nadia', ['+One In Five Finished']],
    ],
  ),
]

type InvoiceSeed = [
  number: number,
  clientId: ClientId,
  title: string,
  amount: number,
  issuedDaysAgo: number,
  termDays: number,
  // Days from issue to payment, or null while it is open.
  paidAfter: number | null,
  method: PaymentMethod,
]

const INVOICES: InvoiceSeed[] = [
  [42, 'byrness', 'Booking Site, Milestone 2', 2400, 2, 14, null, 'Bank Transfer'],
  [41, 'byrness', 'Booking Site, Milestone 1', 1200, 20, 14, 9, 'Bank Transfer'],
  [40, 'hepple', 'Tea Club, Payments', 4800, 9, 30, null, 'Card'],
  [39, 'felton', 'Delivery Planner, Route Test', 2600, 12, 30, null, 'Direct Debit'],
  [38, 'burslem', 'Studio Shop, Design', 3900, 23, 14, null, 'Bank Transfer'],
  [37, 'tarset', 'Quote Builder, Discovery', 1800, 27, 14, 12, 'Bank Transfer'],
  [36, 'glanton', 'Taproom App, Discovery', 2250, 33, 14, null, 'Card'],
  [35, 'hepple', 'Tea Club, Design', 3600, 38, 30, 21, 'Card'],
  [34, 'burslem', 'Studio Shop, Platform', 2700, 45, 14, 13, 'Bank Transfer'],
  [33, 'felton', 'Delivery Planner, Discovery', 1500, 52, 14, 8, 'Direct Debit'],
  [32, 'hepple', 'Tea Club, Discovery', 1650, 61, 14, 10, 'Card'],
  [31, 'tarset', 'Care Plan, Quarter 4', 900, 68, 14, 5, 'Direct Debit'],
  [30, 'glanton', 'Website, Launch', 5400, 74, 30, 26, 'Bank Transfer'],
  [29, 'burslem', 'Wholesale Catalog', 4200, 83, 30, 28, 'Bank Transfer'],
  [28, 'felton', 'Online Shop, Launch', 6300, 95, 30, 24, 'Direct Debit'],
  [27, 'glanton', 'Website, Milestone 2', 3800, 104, 14, 12, 'Bank Transfer'],
  [26, 'tarset', 'Website, Launch', 4600, 117, 30, 22, 'Bank Transfer'],
  [25, 'hepple', 'Gift Shop, Launch', 5100, 126, 30, 19, 'Card'],
  [24, 'felton', 'Online Shop, Milestone 2', 4100, 138, 14, 14, 'Direct Debit'],
  [23, 'glanton', 'Website, Milestone 1', 2900, 149, 14, 11, 'Bank Transfer'],
  [22, 'burslem', 'Glaze Library', 3400, 158, 30, 27, 'Bank Transfer'],
  [21, 'tarset', 'Website, Milestone 2', 3700, 171, 14, 13, 'Bank Transfer'],
  [20, 'hepple', 'Gift Shop, Milestone 2', 3300, 183, 14, 9, 'Card'],
  [19, 'felton', 'Online Shop, Milestone 1', 2400, 192, 14, 12, 'Direct Debit'],
  [18, 'tarset', 'Website, Milestone 1', 2200, 206, 14, 10, 'Bank Transfer'],
  [17, 'burslem', 'Website, Launch', 5200, 219, 30, 25, 'Bank Transfer'],
  [16, 'hepple', 'Gift Shop, Milestone 1', 2100, 231, 14, 8, 'Card'],
  [15, 'glanton', 'Brand Refresh', 3100, 244, 30, 22, 'Bank Transfer'],
  [14, 'burslem', 'Website, Milestone 2', 3600, 256, 14, 14, 'Bank Transfer'],
  [13, 'felton', 'Brand Refresh', 2800, 269, 30, 17, 'Direct Debit'],
  [12, 'burslem', 'Website, Milestone 1', 2500, 284, 14, 11, 'Bank Transfer'],
  [11, 'hepple', 'Online Shop, Launch', 4700, 297, 30, 23, 'Card'],
  [10, 'glanton', 'Festival Site', 2000, 311, 14, 13, 'Card'],
  [9, 'hepple', 'Online Shop, Milestone 2', 3200, 326, 14, 12, 'Card'],
  [8, 'tarset', 'Brand Refresh', 1900, 340, 14, 9, 'Bank Transfer'],
  [7, 'hepple', 'Online Shop, Milestone 1', 1800, 355, 14, 10, 'Card'],
]

export type InvoiceRecord = Omit<Invoice, 'client' | 'status'> & { clientId: ClientId }

const invoices = () =>
  INVOICES.map(
    ([
      number,
      clientId,
      title,
      amount,
      issuedDaysAgo,
      termDays,
      paidAfter,
      method,
    ]): InvoiceRecord => ({
      id: `invoice-${number}`,
      number: String(number).padStart(3, '0'),
      clientId,
      project: title,
      method,
      issuedOn: inDays(-issuedDaysAgo),
      dueOn: inDays(termDays - issuedDaysAgo),
      paidOn: paidAfter === null ? null : inDays(paidAfter - issuedDaysAgo),
      amount,
    }),
  )

type EventDetail = ActivityEvent extends infer E
  ? E extends ActivityEvent
    ? Omit<E, 'id' | 'at' | 'actor' | 'client' | 'project'>
    : never
  : never

const PROJECT_NAMES: Record<ClientId, string> = {
  byrness: 'Booking Site',
  burslem: 'Studio Shop',
  hepple: 'Tea Club',
  glanton: 'Taproom App',
  felton: 'Delivery Planner',
  tarset: 'Quote Builder',
}

export function activityEvent(
  id: string,
  at: string,
  actor: keyof typeof TEAM | 'client',
  clientId: ClientId,
  detail: EventDetail,
): ActivityEvent {
  const { contact, ...client } = CLIENTS[clientId]
  const name = PROJECT_NAMES[clientId]
  return {
    id,
    at,
    actor: actor === 'client' ? contact : TEAM[actor],
    client,
    project: { id: `${clientId}-${name.toLowerCase().replaceAll(' ', '-')}`, name },
    ...detail,
  } as ActivityEvent
}

type EventSeed = [
  minutesAgo: number,
  actor: keyof typeof TEAM | 'client',
  clientId: ClientId,
  detail: EventDetail,
]

const events = () => {
  const seeds: EventSeed[] = [
    [
      14,
      'client',
      'byrness',
      { type: 'change', title: 'Late Checkout Option', hours: 6, price: 540, isApproved: true },
    ],
    [
      52,
      'ines',
      'byrness',
      {
        type: 'commented',
        task: 'Design The Room Pages',
        note: 'The lake rooms read better with the window first. I moved the price under the photo.',
      },
    ],
    [
      2 * HOUR,
      'amy',
      'byrness',
      {
        type: 'uploaded',
        folder: 'Home Page Photos',
        photos: [
          { src: byrnessCover, alt: 'The house reflected in the pond' },
          { src: byrnessJetty, alt: 'A jetty on a still lake' },
          { src: byrnessRoom, alt: 'A lodge bedroom with a low bed' },
        ],
      },
    ],
    [
      3 * HOUR,
      'kwame',
      'felton',
      { type: 'moved', task: 'Show The Route On A Phone', from: 'todo', to: 'progress' },
    ],
    [
      DAY + HOUR,
      'client',
      'felton',
      {
        type: 'approved',
        task: 'Name The Delivery Zones',
        note: 'Five is right. The riders already call the last one the hill.',
      },
    ],
    [
      DAY + 4 * HOUR,
      'elif',
      'burslem',
      { type: 'moved', task: 'Design The Product Page', from: 'progress', to: 'review' },
    ],
    [
      2 * DAY + HOUR,
      'grace',
      'byrness',
      { type: 'invoiced', invoice: '042', amount: 2400, dueOn: inDays(12) },
    ],
    [
      2 * DAY + 3 * HOUR,
      'client',
      'burslem',
      {
        type: 'commented',
        task: 'Design The Product Page',
        note: 'Could the glaze names sit beside the swatches? People ask for them by name.',
      },
    ],
    [
      3 * DAY + 2 * HOUR,
      'client',
      'hepple',
      {
        type: 'approved',
        task: 'Design The Plan Picker',
        note: 'Three sizes, no small print. Exactly this.',
      },
    ],
    [4 * DAY + HOUR, 'client', 'glanton', { type: 'approved', task: 'Agree On The First Release' }],
    [
      4 * DAY + 5 * HOUR,
      'amy',
      'burslem',
      {
        type: 'uploaded',
        folder: 'Spring Glazes',
        photos: [
          { src: burslemKiln, alt: 'A potter opening a kiln of stoneware' },
          { src: burslemCover, alt: 'White glaze poured from a jug' },
        ],
      },
    ],
    [5 * DAY + 2 * HOUR, 'client', 'hepple', { type: 'approved', task: 'Write The Tasting Notes' }],
    [
      6 * DAY + HOUR,
      'client',
      'byrness',
      {
        type: 'approved',
        task: 'Move The Domain',
        note: 'Email kept arriving the whole time. Thank you.',
      },
    ],
    [
      6 * DAY + 4 * HOUR,
      'nadia',
      'tarset',
      {
        type: 'commented',
        task: 'Measure The Current Form',
        note: 'Only one in five people finish the current form. Most leave at the wood choice.',
      },
    ],
    [
      7 * DAY + 2 * HOUR,
      'kwame',
      'felton',
      { type: 'moved', task: 'Test A Morning Route', from: 'review', to: 'done' },
    ],
    [8 * DAY + HOUR, 'client', 'byrness', { type: 'approved', task: 'Choose The Color Palette' }],
    [
      9 * DAY + 2 * HOUR,
      'grace',
      'hepple',
      { type: 'invoiced', invoice: '040', amount: 4800, dueOn: inDays(21) },
    ],
    [
      9 * DAY + 6 * HOUR,
      'client',
      'hepple',
      { type: 'approved', task: 'Connect The Payment Provider' },
    ],
    [11 * DAY + HOUR, 'client', 'byrness', { type: 'paid', invoice: '041', amount: 1200 }],
    [
      12 * DAY + 2 * HOUR,
      'client',
      'byrness',
      { type: 'approved', task: 'Agree On The Page List' },
    ],
    [15 * DAY + HOUR, 'client', 'tarset', { type: 'paid', invoice: '037', amount: 1800 }],
    [17 * DAY + 3 * HOUR, 'client', 'hepple', { type: 'paid', invoice: '035', amount: 3600 }],
  ]
  return seeds.map(([ago, actor, clientId, detail], index) =>
    activityEvent(`event-${seeds.length - index}`, minutesAgo(ago), actor, clientId, detail),
  )
}

const ACCESS: Record<keyof typeof TEAM, [Member['access'], activeMinutesAgo: number]> = {
  grace: ['Owner', 0],
  milan: ['Admin', 12],
  ines: ['Admin', 52],
  amy: ['Admin', 2 * HOUR],
  oskar: ['Editor', 3 * HOUR],
  kwame: ['Editor', 3 * HOUR + 20],
  elif: ['Editor', DAY + 4 * HOUR],
  nadia: ['Editor', 6 * DAY + 4 * HOUR],
}

// A task last moved when the activity says so, so the board and the feed never disagree.
function datedBy(history: ActivityEvent[]) {
  const movedOn = new Map(
    history
      .toReversed()
      .flatMap((event) =>
        event.type === 'approved' || event.type === 'moved'
          ? [[`${event.client.id} ${event.task}`, toDay(new Date(event.at))] as const]
          : [],
      ),
  )
  return (item: ProjectRecord): ProjectRecord => ({
    ...item,
    tasks: item.tasks.map((task) =>
      Object.assign(task, {
        movedOn: movedOn.get(`${item.clientId} ${task.title}`) ?? task.movedOn,
      }),
    ),
  })
}

export function createDatabase() {
  const history = events()
  return {
    me: TEAM.grace,
    clients: Object.values(CLIENTS),
    team: Object.values(TEAM).map((member) => {
      const [access, ago] = ACCESS[member.id as keyof typeof TEAM]
      return Object.assign({}, member, {
        email: `${member.id}@wylam.example`,
        access,
        lastActiveAt: minutesAgo(ago),
      })
    }),
    projects: projects().map(datedBy(history)),
    invoices: invoices(),
    events: history,
  }
}
