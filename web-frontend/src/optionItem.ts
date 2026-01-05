import { Schedule } from "./models";

type Day = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

const dayToKey: Day[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function validDays(schedule: Schedule): boolean {
  const now = new Date(Date.now());
  const day = now.getDay();
  const key = dayToKey[day];
  return schedule.days[key];
}

function isDateTimeAfter(before: Date, after: Date): boolean {
  if (before.getHours() < after.getHours()) {
    return true;
  } else if (before.getHours() > after.getHours()) {
    return false;
  }

  if (before.getMinutes() < after.getMinutes()) {
    return true;
  } else if (before.getMinutes() > after.getMinutes()) {
    return false;
  }

  if (before.getSeconds() < after.getSeconds()) {
    return true;
  } else {
    return false;
  }
}

function validTime(schedule: Schedule): boolean {
  const now = new Date(Date.now());

  const from = new Date();
  from.setHours(schedule.from.hour);
  from.setMinutes(schedule.from.minute);
  from.setSeconds(schedule.from.second);

  const to = new Date();
  to.setHours(schedule.to.hour);
  to.setMinutes(schedule.to.minute);
  to.setSeconds(schedule.to.second);

  return isDateTimeAfter(from, now) && isDateTimeAfter(now, to);
}

export function validSchedule(schedule: Schedule): boolean {
  return validDays(schedule) && validTime(schedule);
}

export function optionItem(id: number, displayName: string, schedule: Schedule, selected: boolean, isNew: boolean): string {
  if (!validSchedule(schedule)) {
    return "";
  };
  let className = "button option";
  if (selected) {
    className += " selected"
  }
  if (isNew) {
    className += " new"
  }
  return `<button id="option-${id}" class="${className}">${displayName}</button>`
}
