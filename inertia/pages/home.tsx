import { Head } from '@inertiajs/react'
import { useHealth } from '~/hooks/use_health'
import { useCounterStore } from '~/stores/use_counter_store'

export default function Home() {
  const { data, isPending, error } = useHealth()
  const { count, increment } = useCounterStore()

  return (
    <>
      <Head title="Home" />
      <main className="page">
        <h1>Home</h1>
        <p>API: {isPending ? 'loading…' : error ? `error: ${error.message}` : data.status}</p>
        <button type="button" onClick={increment}>
          Count: {count}
        </button>
      </main>
    </>
  )
}
