import { Head } from '@inertiajs/react'
import { PipelineCanvas } from '~/components/pipeline/pipeline_canvas'
import { Toolbar } from '~/components/toolbar'

export default function Home() {
  return (
    <>
      <Head title="Canvas" />
      <div className="studio">
        <Toolbar />
        <main className="canvas">
          <PipelineCanvas />
        </main>
      </div>
    </>
  )
}
