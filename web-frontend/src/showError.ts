const errorTranslations: { [key: string]: string } = {
  "invalid rfid": "Ukendt rfid",
  "invalid option": "Ingen mulighed valgt",
  "already checked out": "Allerede tjekket ud",
  "already checked in": "Allerede tjekket ind",
}

let errorId = 0;

export function showError(message: string) {
  const error = errorTranslations[message] ?? message;
  // avoiding reference hijinx by copying explicitly
  const currentErrorId = errorId
  const errorContainer = document.createElement("div");
  errorContainer.id = "error-" + currentErrorId
  errorContainer.classList.add("error-popup-container");
  errorContainer.innerHTML =
    "<div class='new error-message'>" +
    "<h3>En fejl opstod</h3>" +
    "<p>" + error + "</p>" +
    "<button class='button selected' id='" + "error-button-" + currentErrorId + "'>OK</button>" +
    "</div>"
    ;

  document.body.appendChild(errorContainer);

  document.getElementById("error-button-" + currentErrorId)?.addEventListener("click", () => {
    document.getElementById("error-" + currentErrorId)?.remove();
  })

  errorId++;
  errorId %= 1000;
}

