let oldEmployees: Employee[] = [];

import { Employee } from "./models";
import { apiUrl } from "./apiUrl";
import { showError } from "./showError";

function isEmployeeOld(newEmployee: Employee, oldEmployees: Employee[]) {
  return oldEmployees.some((employee) => employee.id === newEmployee.id);
}

interface GroupedEmployees {
  [department: string]: Employee[],
}

function formatDepartment(name: string): string {
  return name[0].toUpperCase() + name.slice(1)
}

function groupEmployees(employees: Employee[]): GroupedEmployees {
  const result: GroupedEmployees = {};
  for (const employee of employees) {
    if (result[employee.location] === undefined) {
      result[employee.location] = []
    }
    result[employee.location].push(employee);
  }
  return result
}

function drawEmployees(employees: Employee[], newEmployees: Employee[]) {
  const group = groupEmployees(employees);
  let innerHTML = "";
  for (const department in group) {
    innerHTML += `<h1>${formatDepartment(department)}</h1>`
    for (const employee of group[department]) {
      const isNew = newEmployees.some((newEmployee) => employee.id === newEmployee.id);
      innerHTML += `<p class="${isNew ? "new" : ""}">${employee.name}</h1>`
    }
  }
  const container = document.getElementById("employees")!;
  container.innerHTML = innerHTML;
}

export async function updateEmployees() {
  const response = await (await fetch(apiUrl("/employees/all"), {
    method: "POST",
    body: JSON.stringify({
      cacheApiToken: import.meta.env.VITE_CACHE_TOKEN
    }),
    headers: new Headers({ "Content-Type": "application/json" })
  })).json()

  if (!response.ok) {
    showError(response.errorMessage);
  }

  const employees = response.employees.filter((employee: Employee) => employee.checkedIn);

  const newEmployees = employees.filter((employee: Employee) => !isEmployeeOld(employee, oldEmployees));
  if (newEmployees.length > 0 || newEmployees.length !== oldEmployees.length) {
    drawEmployees(employees, newEmployees)
    oldEmployees = [...employees];
  }
}
