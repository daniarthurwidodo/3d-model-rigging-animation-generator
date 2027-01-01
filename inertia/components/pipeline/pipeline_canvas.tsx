import { Background, Controls, ReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { PipelineNode } from '~/components/pipeline/pipeline_node'
import { usePipelineCanvas } from '~/hooks/use_pipeline_canvas'
import { PIPELINE_NODE_TYPE } from '~/lib/mock_pipeline'

const NODE_TYPES = { [PIPELINE_NODE_TYPE]: PipelineNode }
const DELETE_KEYS = ['Backspace', 'Delete']
const MIN_ZOOM = 0.2
const FIT_VIEW_OPTIONS = { padding: 24, maxZoom: 1 }

export function PipelineCanvas() {
  const {
    nodes,
    edges,
    isLocked,
    colorMode,
    activeStage,
    changeNodes,
    changeEdges,
    connect,
    isValidConnection,
  } = usePipelineCanvas()

  return (
    <ReactFlow
      // A new key per tab makes React Flow fit the nodes of that tab.
      key={activeStage}
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      onNodesChange={changeNodes}
      onEdgesChange={changeEdges}
      onConnect={connect}
      isValidConnection={isValidConnection}
      nodesConnectable={!isLocked}
      deleteKeyCode={isLocked ? null : DELETE_KEYS}
      minZoom={MIN_ZOOM}
      forceColorMode={colorMode}
      fitView
      fitViewOptions={FIT_VIEW_OPTIONS}
    >
      <Background />
      <Controls fitViewOptions={FIT_VIEW_OPTIONS} showInteractive={false} />
    </ReactFlow>
  )
}
