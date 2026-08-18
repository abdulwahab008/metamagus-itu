import React from 'react';
import { useDrag } from 'react-dnd';

const MovableShape = ({ id, type, width, height, depth, position, onMove }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'SHAPE',
    item: { id, type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const handleDrag = (e) => {
    const newPosition = { x: e.clientX, y: e.clientY };
    onMove(id, newPosition);
  };

  const getShapeStyle = () => {
    switch (type) {
      case 'bar':
        return { width: `${width}px`, height: `${height}px`, backgroundColor: 'blue' };
      case 'cylinder':
        return { width: `${width}px`, height: `${height}px`, borderRadius: '50%', backgroundColor: 'green' };
      case 'circular':
        return { width: `${width}px`, height: `${width}px`, borderRadius: '50%', backgroundColor: 'red' };
      case 'circularRing':
        return { 
          width: `${width}px`, 
          height: `${width}px`, 
          borderRadius: '50%', 
          border: `${depth}px solid purple`,
          boxSizing: 'border-box'
        };
      default:
        return {};
    }
  };

  return (
    <div
      ref={drag}
      style={{
        ...getShapeStyle(),
        position: 'absolute',
        left: position.x,
        top: position.y,
        opacity: isDragging ? 0.5 : 1,
        cursor: 'move',
      }}
      onDrag={handleDrag}
      draggable
    />
  );
};

export default MovableShape;