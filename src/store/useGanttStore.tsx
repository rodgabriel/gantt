import { create, ExtractState } from "zustand";
import { persist } from "zustand/middleware";

interface GanttState {
  unitCellWidth: number;
}

interface GanttActions {
  setUnitCellWidth: (width: number) => void;
}

export type GanttStore = GanttState & GanttActions;

export const useGanttStore = create<GanttStore>()(
  persist(
    (set) => ({
      unitCellWidth: 60,

      setUnitCellWidth: (width: number): void => set({ unitCellWidth: width }),
    }),
    {
      name: "gantt-storage",
      partialize: (state) => ({
        unitCellWidth: state.unitCellWidth,
      }),
    }
  )
);

export type Store = ExtractState<typeof useGanttStore>;
