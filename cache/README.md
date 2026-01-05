# Cache 

For at lave et tjekind-system, skal man kunne sende anmodninger til Instrukdb.

På SKP'en er det muligt at miste forbindelse til Instrukdb, enten fordi der er en fejl i instrukdb, eller fordi forbindelsen er nede.

Derfor er der blevet skrevet et cache system, som tager imod anmodninger, og sender dem til Instrukdb. Hvis det viser sig, at forbindelsen er nede, gemmer den anmodningerne til forbindelsen kan genoprettes.

[[_TOC_]]

## Udvikling

### Kør projektet

Projektet kan køres således:

0. Installer node packages (behøves kun, at gøres første gang)
`npm install`

1. Byg projektet
`npm run build`

2. Start projektet
`npm run start`

### .env filer

Projektet tager brug af .env filer, for at gemme f.eks. cache api token.

En eksempelfil findes i [`.env.example`](.env.example)

Den skal gerne kopieres til `.env`

### Typescript

For at udvikle på dette system, skal du tage kendskab til [typescript](https://typescriptlang.org). 

Jeg har valgt at bruge typescript eftersom det:
1. Gør det nemmere for andre at videreudvikle på
2. Giver nogle garantier i, at koden er typemessigt korrekt

Demonstreret således:

Givet en funktionsignatur[^1] således, hvor du ikke har adgang til implementation:

[^1]: 

`function create_user(id, username)`

Er det umuligt at skabe et mentalt billede om hvilke type argumenter som `create_user` skal tage, og returnerer, og det kan ikke garanteres at der tjekkes efter i implementationen.

Du ved heller ikke, om du får den skabte bruger's id, et komplet bruger object, el.lign. tilbage.

F.eks.:

```js
function create_user(id, username) {
    const parsed_id = parseInt(id);
    // ...
    // create user in database
    // ...
    return { id: parsed_id }
}
const user = create_user("52", "Jørgen")
console.log(user.username) // undefined
```

Kunne evt. crashe hele dit program, fordi `id` faktisk skulle være et tal, og risikere du prøver at gøre ting med `undefined`.

Det problem løser typescript, ved at give typeannotationer:

```typescript
interface User {
    id: number,
    username: string,
    date_created: Date,
}
```

`function create_user(id: number, username: string): User`

Nu ved du med det samme, at `create_user` tager et tal og et string, og returnerer et objekt med felterne `id`, `username` og `date_created`

I mange tilfælde kan typescript også selv finde ud af bl.a. returtyper, dog hjælper du den at fungere bedre ved at give den en returtype.

```ts
// her kan typescript godt selv finde ud af, at `add` returnerer et tal.
// dog hjælper du typescript, og garanterer for digselv hvis du senere ændrede funktionen, at den altid returnerer et tal
// det kan du gøre ved at fjerne /* */
function add(left: number, right: number)/*: number */{
    return left + right; 
}
```

### Result typen

I cache-systemet tages der ofte brug af en type der kaldes Result, en idé hakket fra Rust og lignende funktionelle sprog.
Et Result kan være *enten* en værdi, eller en fejl.

Jeg har valgt at bruge Result eftersom:
1. Ligesom i typescript eksemplet, er det umuligt at vide, og garantere senere hen, at en funktion ikke kaster en exception. Det betyder du ender med programmere og tage højde for funktioner der "muligvis" kan fejle, og ender med unødvendig kode, eller får en uforventet exception du ikke har taget højde for som kan crashe programmet. Derudover tvinger Results dig til at håndtere fejlen.
2. Try/Catch rykker nesting endnu et niveau ned, hvilket gør det meget træls at læse, og gør det svært at holde hele funktionen i hovedet.

Demonstreret således:

Givet en funktionssignatur således

`function parse(text: string): number`

Er det umuligt at vide
1. Om den *kan* fejle
2. Om den *stadigvæk* kan fejle

#### "Kan den fejle?"

Problem:

```ts
// function parse(text: string): number
import { parse } from "some_parse_library"

function main() {
    // hovsa, dette kaster en exception
    // og crasher programmet
    // det kunne du *måske* vide, hvis du læste dokumentering for `some_parse_library`, men
    // 1. Det er ikke et garanti, at exceptions den kaster er veldokumenteret
    // 2. Langt de fleste programmører har ikke lyst til at hive dokumentation frem for hver linje de skriver
    const number = parse("abc");
    console.log(number);
}
```

Løsning:

```ts
type Result<T, E> = { ok: true, value: T} | { ok: false, error: E };

// function parse(text: string): Result<number, string>
import { parse } from "some_parse_library"

function print_number(value: number) {
    console.log(value);
}

function main() {
    const result = parse("abc");
    // ERR: Property 'value' does not exist on type 'Result<number, string>'.
    // ERR: Property 'value' does not exist on type '{ ok: false; error: string; }'.
    // print_number(result.value);

    // funktionen over fejler, fordi vi ikke har håndteret fejlen først
    if (!result.ok) {
        console.error("An error occurred " + result.error);
        // bemærk dette `return`, som betyder at typescript kan være klog og vide at typen kun er `{ ok: true, value: T }`, fordi den ellers returner
        return
    }
    print_number(result.value);
}

main();
```

#### "Fejler den stadigvæk?"

Hvis man ikke ved, om hvorvidt en funktion kaster en exception, ender man ofte med at få for lidt eller for meget try catch.

```ts
/// eksempel 1

// function parse(text: string): number. 
import { parse } from "some_parse_library"

function main() {
    try {
        // denne funktion kan ikke fejle.
        // det kan være, den originalt kunne, og try catch var nødvendigt,
        // men nu er den blevet ændret, så det er ikke gyldigt længere.
        // det er ikke så vigtige i én funktion, men når du har >1000 linjers kode, kan det være træls at ens kode ligger i højre side af skærmen
        const number = parse("abc");
        console.log(number);
    } catch (err) {
        console.error(err);
    }
}

/// eksempel 2

// function parse(text: string): number. 
import { parse } from "some_parse_library"

function main() {
    // denne funktion kan fejle.
    // det kan være, den originalt ikke kunne, og try catch var unødvendigt,
    // men nu er den blevet ændret, så nu crasher programmet.
    const number = parse("abc");
    console.log(number);
}
```

Det løser Result typen, i at tvinge dig til at opdatere alle dine funktioner til at håndtere eller ikke håndtere fejlen, når returværdien er blevet ændret.

#### Nesting

Hvis du har en 
1. kompleks operation, hvor du skal lave mange ændringer på data, gennem funktioner, som kaster exceptions
2. hvor du gerne vil give unikke, beskrivende fejlbeskeder
kunne det ende med at ligne sådan noget:

```typescript
function get_data(username: string, db: Database): Data | string {
    try {
        const user = db.user_from_username(username);
        try {
            const analyzed_user = do_statistical_analysis(user);
            try {
                db.save_analysis(analyzed_user);
            } catch {
                // ...
                // en eller anden lang funktion
                // ...
                return "db error"
            }
        } catch {
            // ...
            // en eller anden lang funktion
            // ...
            return "unable to analyze user";
        }
    } catch {
        // ...
        // en eller anden lang funktion
        // ...
        return "invalid username";
    }
}
```

Det betyder, at hvis du vil have hele funktionen's control flow i hovedet, skal du hoppe frem og tilbage i teksten, f.eks. først "try 0", så "catch 0", så "try 1", så "catch 1", hvilket læser meget unaturligt.

Kontra med results:

```typescript
function get_data(username: string, db: Database): Result<Data, string> {
    const user = db.user_from_username(username);
    if (!user.ok) {
        // ...
        // en eller anden lang funktion
        // ...
        return error("invalid username");
    }

    const analyzed_user = do_statistical_analysis(user.value);
    if (!analyzed_user) {
        // ...
        // en eller anden lang funktion
        // ...
        return error("unable to analyze user");
    }

    const db_result = db.save_analysis(analyzed_user.value);
    if (!db_result.ok) {
        // ...
        // en eller anden lang funktion
        // ...
        return error("db error");
    }
    return analyzed_user.value;
}
```

Her kan du bare læse direkte fra top til bund, som er meget mere naturligt.

#### Ergonomi

Det kan være træls, at skulle skrive

```ts
function parse(text: string): Result<number, string> {
    // ...
    // parse int
    // ...

    if (is_invalid) {
        return { ok: false, error: "some error" }
    }

    return { ok: true, value: some_value };
}
```

Derfor er der skrevet hjælperfunktioner som `ok` og `error` så man kan gøre således:

```ts
import { Result, ok, error } from "./Result"

function parse(text: string): Result<number, string> {
    // ...
    // parse int
    // ...
    if (is_invalid) {
        return error("some error")
    }
    return ok(some_value);
}
```

### Testing

Der er skrevet unit tests, som kan køres med `npm run test`.

Tests følger formatet `<filnavn>.spec.ts`

Alle tests skal gerne have success.

Fejlbeskeden "mock instrukdb is not running" betyder, at den prøver at kontakte `mock-instrukdb/`.

#### Coverage

Prøv at opnå så høj en coverage % som muligt, som du kan tjekke med

`npm run coverage`

Og filen i `coverage/lcov-report/index.html`

#### Tips til at skrive tests

1. Jo mere kritisk systemet er, __jo dybere testing skal du skrive__.
2. Det kan være smart, at skrive testen, før implementationen.

### Fodnoter

[^1]: Funktionssignatur er definitionen af en funktions input og output.

## API

Api specifikation kan findes i [`SPEC.md`](SPEC.md)

## Web Frontend

Hvis du vil hoste web-frontend med cache, skal de ligge i samme directory.

```
root
  - cache
    - src
  - web-frontend
    - src
```

Derudover, kan du få adgang til det ved `URL/web`, da `URL/altingandet` er reserveret til API. 
