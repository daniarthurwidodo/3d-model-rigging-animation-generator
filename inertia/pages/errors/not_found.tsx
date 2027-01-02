import { Head } from '@inertiajs/react'
import { RiArrowLeftLine } from '@remixicon/react'
import { Button } from 'antd'
import { ICON_SIZE } from '~/components/ui/icon_size'

export default function NotFound() {
  return (
    <>
      <Head title="Page not found" />
      <main className="error-page">
        <span className="muted">404</span>
        <h1>Page not found</h1>
        <p className="muted">This page does not exist.</p>
        <Button type="primary" href="/" icon={<RiArrowLeftLine size={ICON_SIZE} />}>
          Back to the canvas
        </Button>
      </main>
    </>
  )
}
