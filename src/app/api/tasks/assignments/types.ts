export interface ITaskAssignmentPostRequest {
  taskId: string;
  memberId: string;
  startDate: number;
  selectedMonth: string;
}

export interface ITaskAssignmentPutRequest {
  assignmentId: string;
  startDate: string;
  endDate: string;
}
