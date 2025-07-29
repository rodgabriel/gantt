import { Store, useGanttStore } from "@/store/useGanttStore";
import { ZoomIn, ZoomOut } from "lucide-react";

const TimelineSettings = () => {
  const { unitCellWidth, setUnitCellWidth } = useGanttStore<Store>(
    (state) => state
  );

  const handleWidthChange = (width: number): void => {
    const cellWidth = width < 60 ? 60 : width > 500 ? 500 : width;
    setUnitCellWidth(cellWidth);
  };

  return (
    <div className="flex flex-col justify-center items-end p-4">
      <div className="flex gap-2 justify-center items-center">
        <ZoomIn
          onClick={() => handleWidthChange(unitCellWidth + 25)}
          className="cursor-pointer"
        />
        <ZoomOut
          onClick={() => handleWidthChange(unitCellWidth - 25)}
          className="cursor-pointer"
        />
      </div>
    </div>
  );
};

export default TimelineSettings;
