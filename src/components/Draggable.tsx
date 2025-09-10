import { useDraggable } from "@dnd-kit/core";
import { PropsWithChildren } from "react";

interface DraggableProps extends PropsWithChildren {
  id: string;
}

const Draggable = ({ id, children }: DraggableProps) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    data: { type: "member" },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} style={style}>
      {children}
    </div>
  );
};

export default Draggable;
