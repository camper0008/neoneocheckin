import { State } from './models';
import { pad } from './pad';
import { checkAndClearEmployee, handleRfidElement } from './rfidEntered';
import './style.scss'
import { updateEmployees } from './updateEmployees';
import { updateOptions } from './updateOptions';
import { updateTasks } from './updateTasks';


const sharedState: State = {
  selectedOptionId: null,
  priorityOptionId: null,
  selectedOptionIdChanged: true,
}

function logsRedirect() {
  if (window.location.href.includes("logs")) {
    window.location.href = "/web/logs/";
  }
}

function updateClock() {
  const now = new Date(Date.now());
  const clock = document.getElementById("clock")!;
  clock.innerText = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

async function main() {
  logsRedirect()

  setInterval(async () => {
    await updateTasks();
    await updateEmployees();
    await updateOptions(sharedState);
    checkAndClearEmployee();
    updateClock();
  }, 500)

  await updateOptions(sharedState);

  handleRfidElement(sharedState)
};

main();
