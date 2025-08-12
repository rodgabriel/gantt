export type Task = {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  assignments?: TaskAssignment[];
};

export type TaskAssignment = {
  memberId: string;
  startDate: string;
  endDate: string;
};
