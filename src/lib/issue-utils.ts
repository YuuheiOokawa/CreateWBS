import { parseISO, isBefore, isValid } from "date-fns";
import type { Issue } from "./types";

export function isIssueOverdue(issue: Issue): boolean {
  if (issue.status === "DONE" || issue.status === "REJECTED") return false;
  if (!issue.dueDate) return false;
  const due = parseISO(issue.dueDate);
  if (!isValid(due)) return false;
  return isBefore(due, new Date(new Date().toDateString()));
}
