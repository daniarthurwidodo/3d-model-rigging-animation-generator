import { Head } from '@inertiajs/react'
import { Toolbar } from '~/components/toolbar'
import { Workspace } from '~/components/workspace'

export default function Home() {
  return (
    <>
      <Head title="Canvas" />
      <div className="studio">
        <Toolbar />
        <main className="canvas">
          <Workspace />
        </main>
      </div>
    </>
  )
}
