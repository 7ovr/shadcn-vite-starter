import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { cn } from 'cn'
import { XIcon } from 'lucide-react'

import { Button, buttonVariants } from '@/components/ui/button'

// Call `toast.add({ title, description, type })` from anywhere, inside or outside React.
const toast = ToastPrimitive.createToastManager()

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      swipeDirection={['down', 'right']}
      className={cn(
        'absolute right-0 bottom-0 w-full rounded-xl bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10 select-none',
        'z-[calc(100-var(--toast-index))] h-(--toast-height) origin-bottom transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none',
        '[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*0.625rem))_scale(calc(1-var(--toast-index)*0.05))]',
        'data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-offset-y)*-1-var(--toast-index)*0.5rem+var(--toast-swipe-movement-y)))]',
        'data-ending-style:opacity-0 data-ending-style:not-data-limited:not-data-swipe-direction:[transform:translateY(120%)] data-limited:opacity-0 data-starting-style:[transform:translateY(120%)]',
      )}
    >
      <ToastPrimitive.Content className="flex items-start gap-3 py-3 pr-2 pl-4 transition-opacity data-behind:opacity-0 data-expanded:opacity-100">
        <div className="min-w-0 flex-1 py-0.5">
          <ToastPrimitive.Title
            className={cn('text-sm font-medium', item.type === 'error' && 'text-destructive')}
          />
          <ToastPrimitive.Description className="mt-0.5 text-sm text-muted-foreground" />
        </div>
        {item.actionProps ? (
          <ToastPrimitive.Action className={buttonVariants({ variant: 'secondary', size: 'sm' })} />
        ) : null}
        <ToastPrimitive.Close aria-label="Close" render={<Button variant="ghost" size="icon-sm" />}>
          <XIcon aria-hidden="true" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ))
}

function Toaster() {
  return (
    <ToastPrimitive.Provider toastManager={toast}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] z-60 w-[calc(100vw-2rem)] outline-none sm:right-6 sm:bottom-6 sm:w-88"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toast }
