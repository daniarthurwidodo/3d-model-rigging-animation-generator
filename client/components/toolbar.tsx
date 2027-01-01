import { usePipelineRun } from '~/hooks/use_pipeline_run'

export function Toolbar() {
  const { isRunning, run, reset } = usePipelineRun()

  return (
    <header className="toolbar">
      <h1>3D Model Generator</h1>
      <p>Mock data. Nothing is charged.</p>
      <button type="button" onClick={reset} disabled={isRunning}>
        Reset
      </button>
      <button type="button" className="primary" onClick={run} disabled={isRunning}>
        {isRunning ? 'Running…' : 'Run mock'}
      </button>
    </header>
  )
}
