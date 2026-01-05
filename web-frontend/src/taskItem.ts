import { pad } from "./pad";

function formatTimestamp(timestamp: Date) {
  const hours = pad(timestamp.getHours());
  const minutes = pad(timestamp.getMinutes());

  return `(${hours}:${minutes})`
}

const messages: { [key: string]: (name: string) => string } = {
  processing: (name: string) => `Anmoder om ${name}`,
  cached: (name: string) => `${name}'s anmodning er blevet gemt`,
  invalid: (name: string) => ` En fejl opstod med ${name}'s anmodning. Fejlen er blevet rapporteret`,
  done: (name: string) => `${name}'s anmodning færdiggjort`
}

const icons: { [key: string]: string } = {
  processing: "pending",
  cached: "check_circle",
  invalid: "error",
  done: "done",
}

export function taskItem(status: string, timestamp: Date, employee: string, isNew: boolean) {
  return `<div class="${status + (isNew ? " new task" : " task")}">` +
    `<span class="icon"><img src="${icons[status]}.svg"></span>` +
    `<p class="message">${messages[status](employee)}</p>` +
    `<span class="time"> ${formatTimestamp(timestamp)}</span>` +
    "</div>"
}

