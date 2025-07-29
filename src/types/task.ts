export type Task = {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  assignments?: TaskAssignment[];
};

type TaskAssignment = {
  memberId: string;
  start: string;
  end: string;
};
