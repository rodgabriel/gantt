import moment from "moment";
import { create, ExtractState } from "zustand";
import { persist } from "zustand/middleware";

interface GanttState {
  unitCellWidth: number;
  unitCellHeight: number;
  unitCellMarginBottom: number;
  selectedMonth: string;
  selectedAssignmentId: string | null;
}

interface GanttActions {
  setUnitCellWidth: (width: number) => void;
  setSelectedMonth: (month: string) => void;
  setSelectedAssignmentId: (assignmentId: string | null) => void;
}

export type GanttStore = GanttState & GanttActions;

export const useGanttStore = create<GanttStore>()(
  persist(
    (set) => ({
      unitCellWidth: 54,
      unitCellHeight: 26,
      unitCellMarginBottom: 8,
      selectedMonth: moment().format("MM/YY"),
      selectedAssignmentId: null,

      setUnitCellWidth: (width: number): void => set({ unitCellWidth: width }),
      setSelectedMonth: (month: string): void => set({ selectedMonth: month }),
      setSelectedAssignmentId: (assingmentId: string | null): void =>
        set({ selectedAssignmentId: assingmentId }),
    }),
    {
      name: "gantt-storage",
      partialize: (state) => ({
        unitCellWidth: state.unitCellWidth,
        selectedMonth: state.selectedMonth,
      }),
    }
  )
);

export type Store = ExtractState<typeof useGanttStore>;
