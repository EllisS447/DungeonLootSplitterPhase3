const STORAGE_KEY = "lootSplitterState";
const loot = [];
let partySize = 1;

// Check for invalid entries.
function addLoot() {
    let name = document.getElementById("lootName").value.trim();
    let lootValue = document.getElementById("lootValue").value;
    let value = Number(lootValue);
    let quantity = Number(document.getElementById("lootQuantity").value);
    let message = document.getElementById("addMessage");

    if (name === "") {
        message.textContent = "Enter a loot name.";
        return;
    }
    if (lootValue === "" || !Number.isFinite(value)) {
        message.textContent = "Enter a valid loot value.";
        return;
    }

    if (value < 0) {
        message.textContent = "Loot value cannot be negative.";
        return;
    }

    if (document.getElementById("lootValue").validity.stepMismatch) {
        message.textContent = "Enter a value with no more than two decimal places.";
        return;
    }
    if (quantity < 1 || !Number.isInteger(quantity)) {
        message.textContent = "Enter a whole number for quantity.";
        return;
    }

    loot.push({name: name, value: value, quantity: quantity});
    message.textContent = "";

    saveState();
    updateUI();
}

// Remove the selected loot.
function removeLoot(index) {
    loot.splice(index, 1);
    saveState();
    updateUI();
}

// Save loot and party size together.
function saveState() {
    let state = {
        loot: loot,
        partySize: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Restore saved data before updating the page.
function restoreState() {
    let savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState !== null) {
        try {
            let parsed = JSON.parse(savedState);

            if (parsed !== null && typeof parsed === "object" && Array.isArray(parsed.loot)) {

                // Only restore valid loot items.
                for (let i = 0; i < parsed.loot.length; i++) {
                    let item = parsed.loot[i];

                    if (item !== null && typeof item === "object" &&
                        typeof item.name === "string" && item.name.trim() !== "" &&
                        Number.isFinite(item.value) && item.value >= 0 &&
                        Number.isInteger(item.quantity) && item.quantity >= 1) {
                        loot.push(item);
                    }
                }

                if (Number.isInteger(parsed.partySize) && parsed.partySize >= 1) {
                    partySize = parsed.partySize;
                }
            }
        } catch (error) {
            // Use default values if saved data is invalid.
            loot.length = 0;
            partySize = 1;
        }
    }

    document.getElementById("partySize").value = partySize;
}

// Keep the last valid party size.
function changePartySize() {
    let newPartySize = Number(document.getElementById("partySize").value);

    if (Number.isInteger(newPartySize) && newPartySize >= 1) {
        partySize = newPartySize;
        saveState();
    }

    updateUI();
}

// Clear the loot and remove saved data.
function resetAll() {
    loot.length = 0;
    partySize = 1;

    document.getElementById("partySize").value = partySize;
    document.getElementById("addMessage").textContent = "";

    localStorage.removeItem(STORAGE_KEY);
    updateUI();
}

// Update the loot list and results.
function updateUI() {
    let list = document.getElementById("lootRows");
    let currentPartySize = Number(document.getElementById("partySize").value);
    let message = document.getElementById("splitMessage");
    let splitButton = document.getElementById("splitLootButton");
    let totalRow = document.getElementById("totalRow");
    let splitResults = document.getElementById("splitResults");
    let noLootMessage = document.getElementById("noLootMessage");
    let lootTable = document.getElementById("lootTable");
    let total = 0;

    // Calculate the total using value and quantity.
    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;
    }

    // Clear the old list before displaying the loot.
    list.textContent = "";

    for (let i = 0; i < loot.length; i++) {
        let row = document.createElement("div");
        row.className = "loot-row";
        row.setAttribute("role", "row");
        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.setAttribute("role", "cell");
        nameCell.textContent = loot[i].name;

        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.setAttribute("role", "cell");
        valueCell.textContent = "$" + loot[i].value.toFixed(2);
        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.setAttribute("role", "cell");
        quantityCell.textContent = loot[i].quantity;

        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell";
        actionCell.setAttribute("role", "cell");
        let removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", "Remove " + loot[i].name);

        removeButton.addEventListener("click", function () {
            removeLoot(i);
        });

        actionCell.appendChild(removeButton);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);
        list.appendChild(row);
    }

    // Display the same loot total in both sections.
    document.getElementById("totalLoot").textContent = total.toFixed(2);
    document.getElementById("splitTotal").textContent = total.toFixed(2);
    // Hide results when there is no loot.
    if (loot.length === 0) {
        noLootMessage.classList.remove("hidden");
        lootTable.classList.add("hidden");
        totalRow.classList.add("hidden");
        splitResults.classList.add("hidden");
        splitButton.disabled = true;
        message.textContent = "";
        return;
    }

    noLootMessage.classList.add("hidden");
    lootTable.classList.remove("hidden");
    totalRow.classList.remove("hidden");
    // Check for valid party size.
    if (currentPartySize < 1 || !Number.isInteger(currentPartySize)) {
        splitResults.classList.add("hidden");
        splitButton.disabled = true;
        message.textContent = "Enter a whole number of party members.";
        return;
    }

    // Split the total evenly amoung party members.
    let lootPerMember = total / currentPartySize;

    document.getElementById("lootPerMember").textContent = "$" + lootPerMember.toFixed(2);
    splitResults.classList.remove("hidden");
    splitButton.disabled = false;
    message.textContent = "";
}

// Event listeners
document.getElementById("addLootButton").addEventListener("click", addLoot);
document.getElementById("splitLootButton").addEventListener("click", updateUI);
document.getElementById("partySize").addEventListener("input", changePartySize);
document.getElementById("resetButton").addEventListener("click", resetAll);

// Restore saved state before displaying results.
restoreState();
updateUI();

