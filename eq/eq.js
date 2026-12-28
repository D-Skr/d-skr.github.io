document.addEventListener("DOMContentLoaded", () => {
  const intro = document.getElementById("intro");
  const calculator = document.getElementById("calculator");
  const startBtn = document.getElementById("start-btn");
  const homeBtn = document.getElementById("home-btn");
  const participantForm = document.getElementById("participant-form");
  const participantNameInput = document.getElementById("participant-name");
  const participantsList = document.getElementById("participants-list");
  const participantTemplate = document.getElementById("participant-template");
  const equalizeBtn = document.getElementById("equalize-btn");
  const resultsContainer = document.getElementById("results");
  const totalOutput = document.getElementById("total");
  const averageOutput = document.getElementById("average");
  const hint = document.getElementById("hint");

  // One entry per participant: { nameInput, expenseInput, expenses, totalOutput }.
  // Money is kept in whole cents so that the shares always add up.
  const participants = [];
  let showResults = false;

  const formatMoney = (cents) =>
    `$${(cents / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Accepts "12.50" and "12,50"; returns cents, or null if it is not an amount.
  function parseAmount(text) {
    const value = text.replace(/[\s$]/g, "").replace(",", ".");
    if (!/^(\d{1,9}(\.\d*)?|\.\d+)$/.test(value)) return null;
    return Math.round(parseFloat(value) * 100) || null;
  }

  function showScreen(isCalculator) {
    intro.hidden = isCalculator;
    calculator.hidden = !isCalculator;
    window.scrollTo(0, 0);
    (isCalculator ? participantNameInput : startBtn).focus();
  }

  startBtn.addEventListener("click", () => showScreen(true));

  // Entered data stays in place, so a stray tap on "home" loses nothing.
  homeBtn.addEventListener("click", () => {
    startBtn.textContent = participants.length ? "Continue" : "Start";
    showScreen(false);
  });

  participantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = participantNameInput.value.trim();
    if (name) addParticipant(name[0].toUpperCase() + name.slice(1));
    participantNameInput.value = "";
    participantNameInput.focus();
  });

  function addParticipant(name) {
    const card = participantTemplate.content.cloneNode(true).firstElementChild;
    const removeBtn = card.querySelector(".remove-participant");
    const expensesList = card.querySelector(".expenses");
    const participant = {
      nameInput: card.querySelector(".participant-name"),
      expenseInput: card.querySelector(".expense-input"),
      totalOutput: card.querySelector(".participant-total"),
      expenses: [],
    };

    function labelControls() {
      const currentName = participant.nameInput.value;
      removeBtn.setAttribute("aria-label", `Remove ${currentName}`);
      participant.expenseInput.setAttribute(
        "aria-label",
        `Expense amount for ${currentName}`
      );
    }

    participant.nameInput.value = name;
    labelControls();
    participant.nameInput.addEventListener("input", () => {
      labelControls();
      update();
    });
    participant.nameInput.addEventListener("change", () => {
      participant.nameInput.value = participant.nameInput.value.trim() || name;
      labelControls();
      update();
    });

    removeBtn.addEventListener("click", () => {
      participants.splice(participants.indexOf(participant), 1);
      card.remove();
      update();
    });

    participant.expenseInput.addEventListener("input", () => {
      participant.expenseInput.removeAttribute("aria-invalid");
      update();
    });

    card.querySelector(".expense-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = participant.expenseInput;
      const cents = parseAmount(input.value);
      input.focus();
      if (cents === null) {
        if (input.value.trim()) input.setAttribute("aria-invalid", "true");
        return;
      }
      addExpense(participant, expensesList, cents);
      input.value = "";
      update();
    });

    participants.push(participant);
    participantsList.appendChild(card);
    update();
  }

  function addExpense(participant, expensesList, cents) {
    const expense = { cents };
    const item = document.createElement("li");
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "icon-btn";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", `Remove ${formatMoney(cents)}`);
    removeBtn.addEventListener("click", () => {
      participant.expenses.splice(participant.expenses.indexOf(expense), 1);
      item.remove();
      update();
    });
    item.append(formatMoney(cents), removeBtn);
    participant.expenses.push(expense);
    expensesList.appendChild(item);
  }

  // An amount that is typed but not added yet counts too.
  const paidBy = (participant) =>
    participant.expenses.reduce((sum, { cents }) => sum + cents, 0) +
    (parseAmount(participant.expenseInput.value) || 0);

  equalizeBtn.addEventListener("click", () => {
    showResults = true;
    update();
    resultsContainer.scrollIntoView({ block: "nearest" });
  });

  function update() {
    const paid = participants.map(paidBy);
    const total = paid.reduce((sum, cents) => sum + cents, 0);
    const count = participants.length;

    participants.forEach((participant, index) => {
      participant.totalOutput.textContent = formatMoney(paid[index]);
    });
    totalOutput.textContent = formatMoney(total);
    averageOutput.textContent = formatMoney(count ? total / count : 0);

    if (count < 2) hint.textContent = "Add at least two participants.";
    else if (!total) hint.textContent = "Add at least one expense.";
    else hint.textContent = "";

    const ready = count > 1 && total > 0;
    equalizeBtn.disabled = !ready;
    if (!ready) showResults = false;
    resultsContainer.hidden = !showResults;
    if (showResults) renderResults(settle(paid, total));
  }

  function settle(paid, total) {
    const share = Math.floor(total / paid.length);
    const spareCents = total % paid.length;

    // Those who paid the most cover the cents that do not divide evenly.
    const balances = paid
      .map((cents, index) => ({ index, balance: cents - share }))
      .sort((a, b) => b.balance - a.balance);
    for (let k = 0; k < spareCents; k++) balances[k].balance -= 1;
    balances.sort((a, b) => a.balance - b.balance);

    const transactions = [];
    let i = 0; // Owes money
    let j = balances.length - 1; // Receives money
    while (i < j) {
      const payer = balances[i];
      const receiver = balances[j];
      const amount = Math.min(-payer.balance, receiver.balance);
      if (amount > 0) {
        transactions.push({ from: payer.index, to: receiver.index, amount });
        payer.balance += amount;
        receiver.balance -= amount;
      }
      if (payer.balance === 0) i++;
      if (receiver.balance === 0) j--;
    }
    return transactions;
  }

  function renderResults(transactions) {
    const heading = document.createElement("h2");
    if (!transactions.length) {
      heading.textContent = "Everyone is even";
      resultsContainer.replaceChildren(heading);
      return;
    }
    heading.textContent = "Who owes whom";

    const list = document.createElement("ul");
    transactions.forEach(({ from, to, amount }) => {
      const item = document.createElement("li");
      const people = document.createElement("span");
      const payer = document.createElement("strong");
      const receiver = document.createElement("strong");
      const sum = document.createElement("span");
      payer.textContent = participants[from].nameInput.value;
      receiver.textContent = participants[to].nameInput.value;
      sum.className = "amount";
      sum.textContent = formatMoney(amount);
      people.append(payer, " owes ", receiver);
      item.append(people, " ", sum);
      list.appendChild(item);
    });
    resultsContainer.replaceChildren(heading, list);
  }

  update();
});
