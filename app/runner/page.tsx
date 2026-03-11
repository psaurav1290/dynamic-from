import { Suspense } from 'react'
import { ModelRunnerPage } from '@/components/model-runner-page'

export default function RunnerRoute() {
  return (
    <Suspense fallback={<div className="container py-8"><div className="max-w-2xl mx-auto h-[400px] rounded-lg bg-muted animate-pulse" /></div>}>
      <ModelRunnerPage />
    </Suspense>
  )
}
