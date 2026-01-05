export type Time = {
    hour: number,
    minute: number,
    second: number,
}

export type Schedule = {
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

export type Option = {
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
