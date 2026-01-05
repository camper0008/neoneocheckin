# api spec

## timestamps

Timestamps are formatted according to ISO 8601

## auth

** All routes require a field called `cacheApiToken` **

** In the case of `POST` routes, the field should be in the request body. **

** In the case of `GET` routes, the field should be in the query parameter. **

Body:

```
{
    cacheApiToken: string
}
```

Response if invalid:

```
{
    ok: false,
    errorMessage: "invalid cache api token"
}
```

## logs

### model

```
Log {
    message: string,
    timestamp: Timestamp,
}
```

### all logs

`POST /logs/all`

Body: 

```
{
    cacheApiToken: string,
}
```

Response: 

```
{
    ok: true,
    logs: Log[]
} |
{
    ok: false,
    errorMessage: "database error"
}
```

## employees

### model

```
Employee {
    id: number          // instrukdb id
    name: string,       // fulde navn
    flex: number,       // flex tid i sekunder
    location: string,
    activity: string,
    checkedIn: boolean,
    rfid: number,
}
```

### all employees

`POST /employees/all`

Body: 

```
{
    cacheApiToken: string,
}
```

Response: 

```
{
    ok: true,
    employees: Employee[]
} |
{
    ok: false,
    errorMessage: "database error"
}
```

### employee from rfid

`POST /employees/rfid`

Body: 

```
{
    cacheApiToken: string,
}
```

Response: 

```
{
    ok: true,
    employee: Employee
} |
{
    ok: false,
    errorMessage: "database error" | "invalid rfid"
}
```

### employee photo

`GET /employees/photo/{rfid}?cacheApiToken={token}`

Response: 

```
<binary image> | { ok: false, errorMessage: string }
```

## scan card / tasks

### model

```
Task {
    id: number,
    rfid: number,
    employee: string,
    timestamp: Timestamp, 
    status: "processing" | "cached"
} | {
    id: number,
    rfid: number,
    employee: string,
    timestamp: Timestamp, 
    timestampFinished: Timestamp, 
    status: "invalid" | "done"
}
```

### add request

`POST /tasks/add`

Body: 

```
{
    rfid: number,
    cacheApiToken: string,
    timestamp: Timestamp, 
    optionId: number,
}
```

Response: 

```
{
    ok: true,
} |
{
    ok: false,
    errorMessage:  "database error" | "invalid rfid" | "invalid option" | "invalid timestamp"
}
```

### all tasks

`POST /tasks/all`

Body: 

```
{
    cacheApiToken: string,
}
```

Response: 

```
{
    ok: true,
    tasks: Task[]
} |
{
    ok: false,
    errorMessage: "database error"
}
```

## options

### model

```
Time {
    hour: number,
    minute: number,
    second: number,
}

Schedule {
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

Option {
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
```

### all options

`POST /options/all`

Body: 

```
{
    cacheApiToken: string,
}
```

Response: 

```
{
    ok: true,
    options: Option[]
} |
{
    ok: false,
    errorMessage: "database error"
}
```
