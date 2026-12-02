import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ReactFlow, Background } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { layoutAround } from './layout.js';
import './style.css';

function App() {
  const [rootId, setRootId] = useState('root');
  const { nodes, edges } = layoutAround(rootId);

  return (
    <main>
      <h1>Root: {rootId}</h1>
      <p>Click a record to make it the root. Its parents are on the left and its children are on the right.</p>
      <div className="flow">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={(_, node) => {
            if (node.type !== 'group') setRootId(node.id);
          }}
          nodesDraggable={false}
          nodesConnectable={false}
          fitView
        >
          <Background gap={20} size={1} />
        </ReactFlow>
      </div>
    </main>
  );
}

createRoot(document.getElementById('app')).render(<App />);
