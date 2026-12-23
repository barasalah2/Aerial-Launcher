import type { PropsWithChildren } from 'react'

export function PageTitle({ children }: PropsWithChildren) {
  return <h1 className="font-semibold text-xl">{children}</h1>
}
