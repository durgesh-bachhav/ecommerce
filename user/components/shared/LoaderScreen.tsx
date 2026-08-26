import { Loader2 } from 'lucide-react'

export default function LoaderScreen() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="size-8 animate-spin text-muted-foreground" />
    </div>
  )
}
