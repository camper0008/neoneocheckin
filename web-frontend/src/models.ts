export interface Task {
  id: number,
  rfid: number,
  employee: string,
  timestamp: string,
  status: "processing" | "invalid" | "cached" | "done",
}
export interface Time {
  hour: number,
  minute: number,
  second: number,
}


export interface Schedule {
  from: Time,
  to: Time,
  days: {
    monday: boolean,
    tuesday: boolean,
    wednesday: boolean,
    thursday: boolean,
    friday: boolean,
    saturday: boolean,
    sunday: boolean
  }

}

export interface Option {
  id: number,
  name: string,
  preferredName: string | null,
  displayName: string,
  description: string,
  exclusiveLocations: null,
  category: "check in" | "check out",
  priority: boolean,
  schedule: Schedule
}

export interface Employee {
  id: number
  name: string,
  flex: number,
  location: string,
  activity: string,
  checkedIn: boolean,
  rfid: number,
}

export interface State {
  selectedOptionId: number | null;
  priorityOptionId: number | null;
  selectedOptionIdChanged: boolean;
}
