import React from 'react';
import { useDrag } from 'react-dnd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCube, faCircle, faCalendar, faRing, faPlay } from '@fortawesome/free-solid-svg-icons';
import { faCodepen } from '@fortawesome/free-brands-svg-icons';


const shapeIcons = {
  cube: faCube,
  sphere: faCircle,
  cylinder: faCalendar,
  torus: faRing,
  cone: faPlay,
  octahedron: faCodepen,


};

const DraggableShapeItem = ({ shape }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'SHAPE',
    item: { shape },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: 'move',
        padding: '8px',
      }}
    >
      <FontAwesomeIcon icon={shapeIcons[shape] || faCube} size="2x" />
    </div>
  );
};

export default DraggableShapeItem;