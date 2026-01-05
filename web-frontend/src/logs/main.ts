import { apiUrl } from '../apiUrl';
import { pad } from '../pad';
import { LogItem } from './LogItem';
import './style.scss'

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function formatDate(timestamp: string) {
  const date = new Date(timestamp);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}-${date.getFullYear()}`
}

function drawLogItem(item: LogItem): string {
  return `<div class="log-item"><time>${formatTime(item.timestamp)}</time><span>${item.message}</span></div>`
}

interface GroupedLogItems {
  [date: string]: LogItem[],
}

function groupLogItems(logs: LogItem[]): GroupedLogItems {
  const logMap: GroupedLogItems = {};
  for (const log of logs) {
    const date = formatDate(log.timestamp);
    if (logMap[date] === undefined) {
      logMap[date] = []
    }
    logMap[date].push(log);
  }
  return logMap
}

type AllLogsResponse = { ok: true, logs: LogItem[] } | { ok: false, errorMessage: string, };

async function fetchAllLogs(): Promise<AllLogsResponse> {
  try {
    return await (await fetch(apiUrl("/logs/all"), {
      method: "POST",
      body: JSON.stringify({
        cacheApiToken: import.meta.env.VITE_CACHE_TOKEN
      }),
      headers: new Headers({ "Content-Type": "application/json" })
    })).json()
  } catch {
    return { ok: false, errorMessage: "could not contact cache" }
  }
}

async function main() {
  const logs = await fetchAllLogs()
  const container = document.getElementById("log-container")!;

  if (!logs.ok) {
    container.innerHTML = "Could not retrieve logs: " + logs.errorMessage
    return;
  }

  const grouped = groupLogItems(logs.logs)
  let innerHTML = "";
  for (const date of Object.keys(grouped)) {
    const logs = grouped[date];
    innerHTML += '<div class="log-group">'
    innerHTML += `<input id="log-visible-[${date}]" type="checkbox" class="log-visible" checked="false">`
    innerHTML += `<label for="log-visible-[${date}]"><h2 class="log-header">Logs: ${date}<span class="icon"><img src="expand_circle_up.svg"></span></h2></label>`
    for (const log of logs) {
      innerHTML += drawLogItem(log);
    }
    innerHTML += '</div>'
  }
  container.innerHTML = innerHTML;
}


main();

