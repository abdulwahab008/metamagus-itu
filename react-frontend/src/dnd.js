import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

export const DraggableShapeItem = ({ shape, isSelected, onSelect }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'shape',
    item: { shape },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`shape-item ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(shape)}
      style={{ opacity: isDragging ? 0.5 : 1, cursor: 'move' }}
    >
      <div className="shape-icon">
        {shape === 'cube' && (
          <svg width="20" height="20">
            <rect width="20" height="20" fill="gray" />
          </svg>
        )}
        {shape === 'sphere' && (
          <svg width="20" height="20">
            <circle cx="10" cy="10" r="10" fill="gray" />
          </svg>
        )}
         {shape === 'cylinder' && (
              <svg width="20" height="20">
                <ellipse cx="10" cy="4" rx="10" ry="4" fill="gray" />
                <rect width="20" height="12" y="4" fill="gray" />
                <ellipse cx="10" cy="16" rx="10" ry="4" fill="gray" />
              </svg>
            )}
            {shape === 'torus' && (
              <svg width="20" height="20">
                <circle cx="10" cy="10" r="8" fill="none" stroke="gray" strokeWidth="4" />
              </svg>
            )}
            {shape === 'cone' && (
              <svg width="20" height="20">
                <polygon points="10,0 20,20 0,20" fill="gray" />
              </svg>
            )}
            {shape === 'octahedron' && (
              <svg width="20" height="20">
                <polygon points="10,0 20,10 10,20 0,10" fill="gray" />
              </svg>
            )}
            {shape === 'dodecahedron' && (
              <svg width="20" height="20">
                <polygon points="10,0 18,5 18,15 10,20 2,15 2,5" fill="gray" />
              </svg>
            )}
            {shape === 'tetrahedron' && (
              <svg width="20" height="20">
                <polygon points="10,0 20,20 0,20" fill="gray" />
              </svg>
            )}
            {shape === 'icosahedron' && (
              <svg width="20" height="20">
                <polygon points="10,0 16,6 10,12 4,6" fill="gray" />
              </svg>
            )}
      </div>
    </div>
  );
};


export const DropTarget = ({ children, onDrop }) => {
    const [{ isOver }, drop] = useDrop(() => ({
      accept: 'shape',
      drop: (item) => onDrop(item.shape),
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }));
  
    return (
      <div ref={drop} style={{ position: 'relative', height: '100%' }}>
        {children}
        {isOver && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            width: '100%',
            zIndex: 1,
            opacity: 0.5,
            backgroundColor: 'lightblue',
          }} />
        )}
      </div>
    );
  };
  
  export const DragDropProvider = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
  );