import type { ReactNode } from 'react'

interface SourceLinkProps {
  href: string
  children: ReactNode
}

export function SourceLink({ href, children }: SourceLinkProps) {
  return (
    <a className="source-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
