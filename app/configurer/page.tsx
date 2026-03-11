import { Suspense } from 'react'
import { ModelConfigurerPage } from '@/components/model-configurer-page'

export default function ConfigurerRoute() {
  return (
    <Suspense fallback={<div className="container py-8"><div className="h-[600px] rounded-lg bg-muted animate-pulse" /></div>}>
      <ModelConfigurerPage />
    </Suspense>
  )
}
