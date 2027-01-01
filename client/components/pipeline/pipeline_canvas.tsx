import { Background, Controls, ReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { PipelineNode } from '~/components/pipeline/pipeline_node'
import { usePipelineCanvas } from '~/hooks/use_pipeline_canvas'
import { PIPELINE_NODE_TYPE } from '~/lib/mock_pipeline'

const NODE_TYPES = { [PIPELINE_NODE_TYPE]: PipelineNode }
const DELETE_KEYS = ['Backspace', 'Delete']
const MIN_ZOOM = 0.2

export function PipelineCanvas() {
  const { nodes, edges, isLocked, changeNodes, changeEdges, connect, isValidConnection } =
    usePipelineCanvas()

  return (
    <ReactFlow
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
      forceColorMode="dark"
      fitView
    >
      <Background />
      <Controls showInteractive={false} />
    </ReactFlow>
  )
}
