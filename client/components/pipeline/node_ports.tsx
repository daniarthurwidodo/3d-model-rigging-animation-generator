import { Handle, Position } from '@xyflow/react'
import { NODE_SPECS, PORT, type NodeKind } from '~/lib/pipeline'

interface NodePortsProps {
  kind: NodeKind
}

export function NodePorts({ kind }: NodePortsProps) {
  const { inputs, output } = NODE_SPECS[kind]

  return (
    <div className="node-ports">
      {inputs.map((port) => (
        <div key={port.id} className="port">
          <Handle type="target" id={port.id} position={Position.Left} data-type={port.accepts[0]} />
          {port.label}
        </div>
      ))}
      {output && (
        <div className="port port-output">
          {output.label}
          <Handle
            type="source"
            id={PORT.OUTPUT}
            position={Position.Right}
            data-type={output.type}
          />
        </div>
      )}
    </div>
  )
}
