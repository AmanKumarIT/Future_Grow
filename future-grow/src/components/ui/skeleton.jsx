import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div
      data-slot="skeleton"
      className={cn("fg-skeleton rounded-lg", className)}
      {...props}
    />
  )
}

export { Skeleton }
