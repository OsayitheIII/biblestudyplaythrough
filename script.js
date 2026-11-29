
function startGame() {
    document.querySelector("h1").textContent = "THE BEGINNING";

    document.querySelector("p").textContent =
        "In the beginning, God created the heavens and the earth. (Genesis 1:1)";

    const button = document.querySelector("button");
    button.textContent = "GAME STARTED!";
    button.disabled = true;
}
