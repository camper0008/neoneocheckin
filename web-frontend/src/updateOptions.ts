import { showError } from "./showError";
import { Option, State } from "./models";
import { apiUrl } from "./apiUrl";
import { optionItem, validSchedule } from "./optionItem";

let oldOptions: Option[] = [];
let fetchedOptions: Option[] | null = null;

function optionClicked(option: Element, state: State) {
  state.selectedOptionId = parseInt(option.id.slice("option-".length));

  document.querySelectorAll(".option").forEach((option) => {
    option.classList.remove("selected");
  })

  option.classList.add("selected");
}

function isOldOption(newOption: Option, oldOptions: Option[]): boolean {
  const exists = oldOptions.find(oldOption => oldOption.id === newOption.id)
  return exists !== undefined;
};

export function setPriorityOption(options: Option[], state: State) {
  const priorityOption = options.find((option: Option) => {
    return option.priority && validSchedule(option.schedule);
  });

  if (!priorityOption) {
    state.priorityOptionId = null;
    return;
  }
  state.priorityOptionId = priorityOption.id;
}

function drawOptions(options: Option[], newOptions: Option[], state: State) {
  let innerHTML = "";
  for (const option of options) {
    let selected;
    if (state.selectedOptionId !== null) {
      selected = state.selectedOptionId === option.id;
    } else {
      selected = state.priorityOptionId === option.id;
    };
    const isNew = newOptions.includes(option);
    innerHTML += optionItem(option.id, option.displayName, option.schedule, selected, isNew)
  }


  document.querySelector("#options")!.innerHTML = innerHTML;
  document.querySelectorAll(".option").forEach((option) => {
    option.addEventListener("click", () => {
      optionClicked(option, state);
    })
  })
}

async function fetchOptions(): Promise<Option[]> {
  const response = await (await fetch(apiUrl("/options/all"), {
    method: "POST",
    body: JSON.stringify({
      cacheApiToken: import.meta.env.VITE_CACHE_TOKEN
    }),
    headers: new Headers({ "Content-Type": "application/json" })
  })).json()

  if (!response.ok) {
    showError(response.errorMessage);
    return [];
  }

  return response.options;
}

export async function updateOptions(state: State) {
  if (!fetchedOptions) {
    fetchedOptions = await fetchOptions();
  }

  const options = fetchedOptions.filter((option: Option) => validSchedule(option.schedule))

  const newlyAddedOptions = options.filter((newOption: Option) => !isOldOption(newOption, oldOptions));
  if (newlyAddedOptions.length > 0 || options.length !== oldOptions.length) {
    setPriorityOption(options, state);
  }

  const shouldRedraw = newlyAddedOptions.length > 0 || options.length !== oldOptions.length || state.selectedOptionIdChanged;
  if (shouldRedraw) {
    state.selectedOptionIdChanged = false;
    drawOptions(options, newlyAddedOptions, state);
  }
  oldOptions = [...options];
}
