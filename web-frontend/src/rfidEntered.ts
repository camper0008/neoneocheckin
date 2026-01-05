import { apiUrl } from "./apiUrl";
import { Employee, State } from "./models";
import { pad } from "./pad";
import { showError } from "./showError";
import { updateOptions } from "./updateOptions";
import { updateTasks } from "./updateTasks";

let lastEmployeeDrawn = new Date(Date.now());

async function employeeDataFromRfid(rfid: number): Promise<Employee | null> {
  const employeeResponse = await (await fetch(apiUrl("/employees/rfid"), {
    method: "POST",
    body: JSON.stringify({ rfid, cacheApiToken: import.meta.env.VITE_CACHE_TOKEN }),
    headers: new Headers({ "Content-Type": "application/json" })
  })).json()

  if (!employeeResponse.ok) {
    return null;
  }

  return employeeResponse.employee;
}

function generateTask(rfid: number, state: State) {
  const timestamp = new Date(Date.now()).toISOString();
  return {
    rfid,
    timestamp,
    optionId: state.selectedOptionId ?? state.priorityOptionId,
  }
}

function clearEmployee() {
  const container = document.getElementById("user-container")!;
  container.classList.remove("new");
  container.innerHTML = "";
}

function formatFlex(flexSeconds: number): string {
  let result = "";
  if (flexSeconds >= 0) {
    result += "+"
  } else {
    result += "-"
  }

  const flex = Math.abs(flexSeconds);
  const seconds = flex % 60
  const totalMinutes = (flex - seconds) / 60;
  const minutes = totalMinutes % 60;
  const hours = (totalMinutes - (minutes)) / 60;

  result += pad(hours) + ":" + pad(minutes);

  return result;
}

export function checkAndClearEmployee() {
  const now = new Date(Date.now());

  if (now.getTime() - lastEmployeeDrawn.getTime() > 1000 * 10) {
    clearEmployee();
    lastEmployeeDrawn = new Date(Date.now());
  }
}

async function drawEmployee(rfid: number) {
  lastEmployeeDrawn = new Date(Date.now());
  const employeeData = await employeeDataFromRfid(rfid);
  if (employeeData === null) {
    return
  }

  const container = document.getElementById("user-container")!;
  const photoUrl = apiUrl(`/employees/photo/${rfid}?cacheApiToken=${import.meta.env.VITE_CACHE_TOKEN}`)
  container.classList.add("new");
  container.innerHTML = `
  <img src="${photoUrl}" width="240" height="320">
  <div class="user-info">
    <h1>${employeeData.name}</h1>
    <h2 class="flex-time ${employeeData.flex >= 0 ? "positive" : "negative"}">${formatFlex(employeeData.flex)}</h2>
  </div>  
`;
}

async function rfidEntered(rfid: number, state: State) {
  await drawEmployee(rfid)
  document.querySelector<HTMLInputElement>("#rfid")!.value = "";
  const response = await (await fetch(apiUrl("/tasks/add"), {
    method: "POST",
    body: JSON.stringify({ ...generateTask(rfid, state), cacheApiToken: import.meta.env.VITE_CACHE_TOKEN }),
    headers: new Headers({ "Content-Type": "application/json" })
  })).json()

  if (response.ok) {
    state.selectedOptionId = null;
    state.selectedOptionIdChanged = true;
    await updateTasks();
    await updateOptions(state);
  } else {
    showError(response.errorMessage);
  }
}

export function handleRfidElement(state: State) {
  const rfid = document.querySelector<HTMLInputElement>("#rfid")!;

  rfid.focus();
  rfid.addEventListener("blur", () => {
    // sadly we have to use setTimeout since firefox disallows hogging focus
    setTimeout(() => {
      rfid.focus();
    }, 333)
  });

  rfid.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== "enter") {
      return;
    }
    if (state.selectedOptionId === null && state.priorityOptionId === null) {
      rfid.value = "";
      showError("invalid option")
      return;
    }

    const rfidValue = rfid.value;
    try {
      const parsedRfid = parseInt(rfidValue);
      rfidEntered(parsedRfid, state);
    } catch {
      showError("invalid rfid");
    }
  })
}
