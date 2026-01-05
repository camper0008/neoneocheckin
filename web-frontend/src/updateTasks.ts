import { apiUrl } from "./apiUrl";
import { Task } from "./models";
import { showError } from "./showError";
import { taskItem } from "./taskItem";

let oldTasks: Task[] = [];

function drawTasks(tasks: Task[], newTasks: Task[]) {
  let innerHTML = "";
  for (const task of tasks) {
    const timestamp = new Date(task.timestamp);
    const firstName = task.employee.split(" ")[0];
    const isNew = newTasks.includes(task);
    innerHTML += taskItem(task.status, timestamp, firstName, isNew)
  }


  document.querySelector("#list")!.innerHTML = innerHTML;
}

function isTaskOld(newTask: Task, oldTasks: Task[]) {
  const existing = oldTasks.find((oldTask) => { return oldTask.id === newTask.id });
  if (!existing) {
    return false;
  }

  const differentStatus = existing.status !== newTask.status;
  if (differentStatus) {
    return false;
  }


  return true;
}


export async function updateTasks() {
  const response = await (await fetch(apiUrl("/tasks/all"), {
    method: "POST",
    body: JSON.stringify({
      cacheApiToken: import.meta.env.VITE_CACHE_TOKEN
    }),
    headers: new Headers({ "Content-Type": "application/json" })
  })).json()

  if (!response.ok) {
    showError(response.errorMessage);
  }

  const newTasks = response.tasks.filter((newTask: Task) => !isTaskOld(newTask, oldTasks));
  if (newTasks.length > 0 || response.tasks.length !== oldTasks.length) {
    drawTasks(response.tasks, newTasks)
    oldTasks = [...response.tasks];
  }
}
