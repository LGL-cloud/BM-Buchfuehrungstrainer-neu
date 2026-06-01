const accounts = [
  ["0500", "Unbebaute Grundstücke", "Aktiv"],
  ["0700", "Technische Anlagen und Maschinen", "Aktiv"],
  ["0840", "Fuhrpark", "Aktiv"],
  ["0860", "Büromaschinen, Kommunikationsanlagen", "Aktiv"],
  ["0870", "Büromöbel und sonstige Geschäftsausstattung", "Aktiv"],
  ["2400", "Forderungen aus Lieferungen und Leistungen", "Aktiv"],
  ["2600", "Vorsteuer (19 %)", "Aktiv"],
  ["2800", "Hamburger Sparkasse", "Aktiv"],
  ["2880", "Kasse", "Aktiv"],
  ["4250", "Langfristige Bankverbindlichkeiten", "Passiv"],
  ["4400", "Verbindlichkeiten aus Lieferungen und Leistungen", "Passiv"],
  ["4800", "Umsatzsteuer (19 %)", "Passiv"],
  ["5100", "Umsatzerlöse", "Ertrag"],
  ["5401", "Nebenerlöse aus Vermietung und Verpachtung", "Ertrag"],
  ["5710", "Zinserträge", "Ertrag"],
  ["6050", "Aufwendungen für Energie", "Aufwand"],
  ["6080", "Aufwendungen für Handelsware", "Aufwand"],
  ["6150", "Vertriebsprovision", "Aufwand"],
  ["6700", "Mieten, Pachten", "Aufwand"],
  ["6710", "Leasing", "Aufwand"],
  ["6800", "Büromaterial", "Aufwand"],
  ["6810", "Zeitungen und Fachliteratur", "Aufwand"],
  ["6870", "Werbung", "Aufwand"],
  ["6900", "Versicherungsbeiträge", "Aufwand"],
  ["6920", "Beiträge zu Wirtschaftsverbänden und Berufsvertretungen", "Aufwand"],
  ["7020", "Grundsteuer", "Aufwand"],
  ["7030", "Kraftfahrzeugsteuer", "Aufwand"],
  ["7090", "Sonstige betriebliche Steuern", "Aufwand"],
  ["7510", "Zinsaufwendungen", "Aufwand"],
  ["8010", "Schlussbilanzkonto", "Abschluss"],
  ["8020", "Gewinn- und Verlust-Konto", "Abschluss"]
];

const state = {
  taskNumber: 0,
  currentTask: null,
  mode: "random",
  lessonIndex: 0,
  stats: {
    checked: 0,
    right: 0,
    wrong: 0
  }
};

const els = {
  taskMeta: document.querySelector("#taskMeta"),
  taskText: document.querySelector("#taskText"),
  hintBox: document.querySelector("#hintBox"),
  accountTemplate: document.querySelector("#accountInputTemplate"),
  amountTemplate: document.querySelector("#amountInputTemplate"),
  accountOptions: document.querySelector("#accountOptions"),
  debitLines: document.querySelector("#debitLines"),
  creditLines: document.querySelector("#creditLines"),
  debitAmounts: document.querySelector("#debitAmounts"),
  creditAmounts: document.querySelector("#creditAmounts"),
  checkButton: document.querySelector("#checkButton"),
  nextButton: document.querySelector("#nextButton"),
  lessonButton: document.querySelector("#lessonButton"),
  solutionButton: document.querySelector("#solutionButton"),
  hintButton: document.querySelector("#hintButton"),
  feedback: document.querySelector("#feedback"),
  taskCount: document.querySelector("#taskCount"),
  rightCount: document.querySelector("#rightCount"),
  wrongCount: document.querySelector("#wrongCount")
};

const randomTaskTemplates = [
  randomCashPurchase,
  randomCreditPurchase,
  randomCreditSale,
  randomCustomerPayment,
  randomSupplierPayment,
  randomOfficeSupplies,
  randomEquipmentPurchase,
  randomRentPayment,
  randomLeasingPayment,
  randomInsurancePayment,
  randomInterestExpense,
  randomAdvertisingInvoice,
  randomEnergyInvoice,
  randomLiteratureInvoice,
  randomTaxPayment,
  randomRentRevenue,
  randomInterestRevenue,
  randomExpenseClosing,
  randomRevenueClosing
];

const lessonPath = [
  { create: lessonAssetCreditPurchase },
  { create: lessonAssetBankPurchase },
  { create: lessonAssetCashPurchase },
  { create: lessonExpenseCreditPurchase },
  { create: lessonExpenseBankPurchase },
  { create: lessonExpenseCashPurchase },
  { create: lessonGoodsCreditPurchase },
  { create: lessonGoodsBankPurchase },
  { create: lessonGoodsCashPurchase },
  { create: lessonGoodsCreditSale },
  { create: lessonGoodsBankSale },
  { create: lessonGoodsCashSale },
  { create: lessonSupplierBankPayment },
  { create: lessonSupplierCashPayment },
  { create: lessonCustomerBankPayment },
  { create: lessonCustomerCashPayment }
];

function line(side, account, amount) {
  return { side, account, amount };
}

function init() {
  renderAccountOptions();
  bindEvents();
  showNextTask();
  updateStats();
}

function bindEvents() {
  els.checkButton.addEventListener("click", checkAnswer);
  els.nextButton.addEventListener("click", showNextTask);
  els.lessonButton.addEventListener("click", startLessonPath);
  els.solutionButton.addEventListener("click", showSolution);
  els.hintButton.addEventListener("click", toggleHint);
}

function showNextTask() {
  if (state.mode === "lesson") {
    showLessonTask();
    return;
  }

  state.taskNumber += 1;
  state.currentTask = createRandomTask();
  els.taskMeta.textContent = `Aufgabe ${state.taskNumber}`;
  els.taskText.textContent = state.currentTask.text;
  els.hintBox.hidden = true;
  els.hintBox.textContent = state.currentTask.hint;
  resetBookingLines();
  hideFeedback();
}

function startLessonPath() {
  state.mode = "lesson";
  state.lessonIndex = 0;
  state.taskNumber = 0;
  els.nextButton.textContent = "Nächster Schritt";
  els.lessonButton.textContent = "Lernweg neu starten";
  showLessonTask();
}

function showLessonTask() {
  if (state.lessonIndex >= lessonPath.length) {
    state.lessonIndex = 0;
    state.taskNumber = 0;
  }

  const lesson = lessonPath[state.lessonIndex % lessonPath.length];
  state.lessonIndex += 1;
  state.taskNumber += 1;
  state.currentTask = {
    ...lesson.create(),
    id: `lesson-${state.lessonIndex}`
  };
  els.taskMeta.textContent = `Lernweg ${state.lessonIndex} von ${lessonPath.length}`;
  els.taskText.textContent = state.currentTask.text;
  els.hintBox.hidden = true;
  els.hintBox.textContent = state.currentTask.hint;
  resetBookingLines();
  hideFeedback();
}

function createRandomTask() {
  const task = pick(randomTaskTemplates)();
  return {
    ...task,
    id: `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
  };
}

function resetBookingLines() {
  els.debitLines.innerHTML = "";
  els.creditLines.innerHTML = "";
  els.debitAmounts.innerHTML = "";
  els.creditAmounts.innerHTML = "";

  for (let i = 0; i < 2; i += 1) {
    addAccountInput(els.debitLines);
    addAccountInput(els.creditLines);
    addAmountInput(els.debitAmounts);
    addAmountInput(els.creditAmounts);
  }
}

function addAccountInput(container, value = "") {
  const input = els.accountTemplate.content.firstElementChild.cloneNode(true);
  input.value = value;
  container.appendChild(input);
}

function addAmountInput(container, value = "") {
  const field = els.amountTemplate.content.firstElementChild.cloneNode(true);
  field.querySelector("input").value = value;
  container.appendChild(field);
}

function renderAccountOptions() {
  els.accountOptions.innerHTML = accounts
    .map(([code, name, type]) => `<option value="${code} ${name}" label="${type}"></option>`)
    .join("");
}

function checkAnswer() {
  const errors = validateLines(readEntryRows(), state.currentTask.solution);
  state.stats.checked += 1;

  if (errors.length === 0) {
    state.stats.right += 1;
    updateStats();
    showFeedback("Richtig", "Der Buchungssatz stimmt.", "ok");
    return;
  }

  state.stats.wrong += 1;
  updateStats();
  showFeedback("Noch nicht richtig", errors.join(" "), "error");
}

function validateLines(userLines, solution) {
  const errors = [];
  const filled = userLines.filter((entry) => entry.account || entry.amount);
  const normalizedUser = filled.map(normalizeEntry);
  const normalizedSolution = solution.map(normalizeEntry);

  if (filled.length !== solution.length) {
    errors.push(`Es werden ${solution.length} Buchungszeilen erwartet.`);
  }

  const userDebit = sumBySide(normalizedUser, "debit");
  const userCredit = sumBySide(normalizedUser, "credit");
  if (Math.abs(userDebit - userCredit) > 0.005) {
    errors.push(`Soll (${formatAmount(userDebit)}) und Haben (${formatAmount(userCredit)}) sind nicht ausgeglichen.`);
  }

  normalizedSolution.forEach((expected) => {
    const match = normalizedUser.find((entry) => (
      entry.side === expected.side &&
      entry.account === expected.account &&
      Math.abs(entry.amount - expected.amount) < 0.005
    ));

    if (!match) {
      const side = expected.side === "debit" ? "Soll" : "Haben";
      errors.push(`${side}: ${accountLabel(expected.account)} mit ${formatAmount(expected.amount)} EUR fehlt oder ist falsch.`);
    }
  });

  const unknownAccounts = normalizedUser.filter((entry) => entry.account && !findAccount(entry.account));
  if (unknownAccounts.length > 0) {
    errors.push("Mindestens eine Kontonummer ist nicht im Kontenplan enthalten.");
  }

  return errors;
}

function readEntryRows() {
  return [
    ...readSideRows("debit", els.debitLines, els.debitAmounts),
    ...readSideRows("credit", els.creditLines, els.creditAmounts)
  ];
}

function readSideRows(side, accountContainer, amountContainer) {
  const accountInputs = [...accountContainer.querySelectorAll(".account-input")];
  const amountInputs = [...amountContainer.querySelectorAll(".amount-input")];

  return accountInputs.map((accountInput, index) => ({
    side,
    account: extractAccountCode(accountInput.value),
    amount: parseAmount(amountInputs[index]?.value)
  }));
}

function normalizeEntry(entry) {
  return {
    side: entry.side,
    account: extractAccountCode(entry.account),
    amount: Number(entry.amount || 0)
  };
}

function showSolution() {
  resetBookingLines();
  fillSolutionSide("debit", state.currentTask.solution.filter((entry) => entry.side === "debit"));
  fillSolutionSide("credit", state.currentTask.solution.filter((entry) => entry.side === "credit"));
  showFeedback("Lösung", solutionMarkup(state.currentTask.solution), "ok", true);
}

function fillSolutionSide(side, entries) {
  const accountInputs = [...(side === "debit" ? els.debitLines : els.creditLines).querySelectorAll(".account-input")];
  const amountInputs = [...(side === "debit" ? els.debitAmounts : els.creditAmounts).querySelectorAll(".amount-input")];

  entries.forEach((entry, index) => {
    accountInputs[index].value = accountLabel(entry.account);
    amountInputs[index].value = formatAmount(entry.amount);
  });
}

function solutionMarkup(solution) {
  const items = solution.map((entry) => {
    const side = entry.side === "debit" ? "Soll" : "Haben";
    return `<li>${side}: ${accountLabel(entry.account)} · ${formatAmount(entry.amount)} EUR</li>`;
  }).join("");
  return `<ol class="solution-lines">${items}</ol>`;
}

function showFeedback(title, body, type, isHtml = false) {
  els.feedback.className = `feedback show ${type}`;
  els.feedback.innerHTML = `<h3>${title}</h3>${isHtml ? body : `<p>${body}</p>`}`;
}

function hideFeedback() {
  els.feedback.className = "feedback";
  els.feedback.innerHTML = "";
}

function toggleHint() {
  els.hintBox.hidden = !els.hintBox.hidden;
}

function updateStats() {
  els.taskCount.textContent = state.stats.checked;
  els.rightCount.textContent = state.stats.right;
  els.wrongCount.textContent = state.stats.wrong;
}


function taxableAmount(net) {
  const tax = vat(net);
  const gross = money(net + tax);
  const showGross = Math.random() < 0.5;
  return {
    net,
    tax,
    gross,
    phrase: showGross
      ? `${formatAmount(gross)} EUR brutto inklusive 19 % Umsatzsteuer`
      : `${formatAmount(net)} EUR netto zuzüglich 19 % Umsatzsteuer`
  };
}

function fixedTaxableAmount(net, mode = "net") {
  const tax = vat(net);
  const gross = money(net + tax);
  return {
    net,
    tax,
    gross,
    phrase: mode === "gross"
      ? `${formatAmount(gross)} EUR brutto inklusive 19 % Umsatzsteuer`
      : `${formatAmount(net)} EUR netto zuzüglich 19 % Umsatzsteuer`
  };
}

function lessonAssetCreditPurchase() {
  const amount = fixedTaxableAmount(1200, "net");
  return {
    text: `Kauf von Büromöbeln auf Ziel: ${amount.phrase}.`,
    hint: "Lernschritt: Anlagevermögen auf Ziel.\nBüromöbel sind ein Aktivkonto und stehen im Soll. Die Vorsteuer steht ebenfalls im Soll. Weil noch nicht bezahlt wird, entsteht im Haben eine Verbindlichkeit.",
    solution: [
      line("debit", "0870", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function lessonAssetBankPurchase() {
  const amount = fixedTaxableAmount(2000, "gross");
  return {
    text: `Kauf einer Büromaschine per Banküberweisung: ${amount.phrase}.`,
    hint: "Lernschritt: Anlagevermögen sofort per Bank bezahlen.\nDas Anlagegut und die Vorsteuer stehen im Soll. Da direkt per Bank bezahlt wird, steht die Bank im Haben.",
    solution: [
      line("debit", "0860", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2800", amount.gross)
    ]
  };
}

function lessonAssetCashPurchase() {
  const amount = fixedTaxableAmount(850, "net");
  return {
    text: `Kauf von Geschäftsausstattung gegen Barzahlung: ${amount.phrase}.`,
    hint: "Lernschritt: Anlagevermögen bar bezahlen.\nDas Anlagekonto steht im Soll, die Vorsteuer auch. Bei Barzahlung nimmt die Kasse ab und steht deshalb im Haben.",
    solution: [
      line("debit", "0870", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2880", amount.gross)
    ]
  };
}

function lessonExpenseCreditPurchase() {
  const amount = fixedTaxableAmount(480, "net");
  return {
    text: `Eingangsrechnung für Büromaterial auf Ziel: ${amount.phrase}.`,
    hint: "Lernschritt: Aufwand auf Ziel.\nBüromaterial ist Aufwand und steht im Soll. Die Vorsteuer steht im Soll. Weil die Rechnung später bezahlt wird, stehen Verbindlichkeiten im Haben.",
    solution: [
      line("debit", "6800", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function lessonExpenseBankPurchase() {
  const amount = fixedTaxableAmount(600, "gross");
  return {
    text: `Eine Werbeleistung wird sofort per Banküberweisung bezahlt: ${amount.phrase}.`,
    hint: "Lernschritt: Aufwand sofort per Bank bezahlen.\nWerbung und Vorsteuer stehen im Soll. Die Bank nimmt ab und steht im Haben.",
    solution: [
      line("debit", "6870", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2800", amount.gross)
    ]
  };
}

function lessonExpenseCashPurchase() {
  const amount = fixedTaxableAmount(120, "net");
  return {
    text: `Kauf von Büromaterial gegen Barzahlung: ${amount.phrase}.`,
    hint: "Lernschritt: Aufwand bar bezahlen.\nDer Aufwand steht im Soll, die Vorsteuer steht im Soll. Die Kasse nimmt durch die Barzahlung im Haben ab.",
    solution: [
      line("debit", "6800", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2880", amount.gross)
    ]
  };
}

function lessonGoodsCreditPurchase() {
  const amount = fixedTaxableAmount(1500, "net");
  return {
    text: `Eingangsrechnung über Handelswaren auf Ziel: ${amount.phrase}.`,
    hint: "Lernschritt: Handelswaren im Büromanagement unterjährig einkaufen.\nDer Einkauf wird auf Aufwendungen für Handelsware gebucht. Vorsteuer steht im Soll. Da später bezahlt wird, entstehen Verbindlichkeiten im Haben.",
    solution: [
      line("debit", "6080", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function lessonGoodsBankPurchase() {
  const amount = fixedTaxableAmount(700, "gross");
  return {
    text: `Kauf von Handelswaren per Banküberweisung: ${amount.phrase}.`,
    hint: "Lernschritt: Handelswaren sofort per Bank bezahlen.\nAufwendungen für Handelsware und Vorsteuer stehen im Soll. Die Bank nimmt im Haben ab.",
    solution: [
      line("debit", "6080", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2800", amount.gross)
    ]
  };
}

function lessonGoodsCashPurchase() {
  const amount = fixedTaxableAmount(300, "net");
  return {
    text: `Kauf von Handelswaren gegen Barzahlung: ${amount.phrase}.`,
    hint: "Lernschritt: Handelswaren bar einkaufen.\nAufwendungen für Handelsware und Vorsteuer stehen im Soll. Die Kasse steht im Haben.",
    solution: [
      line("debit", "6080", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2880", amount.gross)
    ]
  };
}

function lessonGoodsCreditSale() {
  const amount = fixedTaxableAmount(2400, "net");
  return {
    text: `Ausgangsrechnung über Handelswaren auf Ziel: ${amount.phrase}.`,
    hint: "Lernschritt: Verkauf auf Ziel.\nDer Kunde zahlt später, deshalb entstehen Forderungen im Soll. Umsatzerlöse und Umsatzsteuer stehen im Haben.",
    solution: [
      line("debit", "2400", amount.gross),
      line("credit", "5100", amount.net),
      line("credit", "4800", amount.tax)
    ]
  };
}

function lessonGoodsBankSale() {
  const amount = fixedTaxableAmount(1500, "gross");
  return {
    text: `Verkauf von Handelswaren gegen sofortige Banküberweisung: ${amount.phrase}.`,
    hint: "Lernschritt: Verkauf mit sofortigem Bankeingang.\nDie Bank nimmt im Soll zu. Umsatzerlöse und Umsatzsteuer stehen im Haben.",
    solution: [
      line("debit", "2800", amount.gross),
      line("credit", "5100", amount.net),
      line("credit", "4800", amount.tax)
    ]
  };
}

function lessonGoodsCashSale() {
  const amount = fixedTaxableAmount(650, "net");
  return {
    text: `Barverkauf von Handelswaren: ${amount.phrase}.`,
    hint: "Lernschritt: Barverkauf.\nDie Kasse nimmt im Soll zu. Umsatzerlöse und Umsatzsteuer stehen im Haben.",
    solution: [
      line("debit", "2880", amount.gross),
      line("credit", "5100", amount.net),
      line("credit", "4800", amount.tax)
    ]
  };
}

function lessonSupplierBankPayment() {
  const amount = 1190;
  return {
    text: `Eine offene Lieferantenrechnung wird später per Banküberweisung bezahlt: ${formatAmount(amount)} EUR. Keine erneute Umsatzsteuer.`,
    hint: "Lernschritt: Zahlung einer Verbindlichkeit per Bank.\nDie Umsatzsteuer wurde schon beim Einkauf gebucht. Jetzt wird nur die Verbindlichkeit ausgeglichen: Verbindlichkeiten im Soll, Bank im Haben.",
    solution: [
      line("debit", "4400", amount),
      line("credit", "2800", amount)
    ]
  };
}

function lessonSupplierCashPayment() {
  const amount = 476;
  return {
    text: `Eine offene Lieferantenrechnung wird später bar bezahlt: ${formatAmount(amount)} EUR. Keine erneute Umsatzsteuer.`,
    hint: "Lernschritt: Zahlung einer Verbindlichkeit aus der Kasse.\nDie Verbindlichkeit wird im Soll weniger. Die Kasse nimmt im Haben ab. Umsatzsteuer wird hier nicht noch einmal gebucht.",
    solution: [
      line("debit", "4400", amount),
      line("credit", "2880", amount)
    ]
  };
}

function lessonCustomerBankPayment() {
  const amount = 2380;
  return {
    text: `Ein Kunde bezahlt eine offene Ausgangsrechnung per Banküberweisung: ${formatAmount(amount)} EUR. Keine erneute Umsatzsteuer.`,
    hint: "Lernschritt: Kunde zahlt eine Forderung per Bank.\nDie Bank nimmt im Soll zu. Die Forderung wird im Haben ausgeglichen. Umsatzsteuer wurde schon bei der Ausgangsrechnung gebucht.",
    solution: [
      line("debit", "2800", amount),
      line("credit", "2400", amount)
    ]
  };
}

function lessonCustomerCashPayment() {
  const amount = 714;
  return {
    text: `Ein Kunde bezahlt eine offene Ausgangsrechnung bar: ${formatAmount(amount)} EUR. Keine erneute Umsatzsteuer.`,
    hint: "Lernschritt: Kunde zahlt eine Forderung bar.\nDie Kasse nimmt im Soll zu. Die Forderung wird im Haben ausgeglichen. Umsatzsteuer wird nicht noch einmal gebucht.",
    solution: [
      line("debit", "2880", amount),
      line("credit", "2400", amount)
    ]
  };
}

function randomCashPurchase() {
  const amount = taxableAmount(randomAmount(250, 3800, 10));
  return {
    text: `${pick(["Die CSBWV Loft KG kauft", "Das Unternehmen kauft"])} Waren gegen Barzahlung: ${amount.phrase}.`,
    hint: "Aufwendungen für Handelsware und Vorsteuer stehen im Soll. Die Kasse steht im Haben.",
    solution: [
      line("debit", "6080", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2880", amount.gross)
    ]
  };
}

function randomCreditPurchase() {
  const amount = taxableAmount(randomAmount(600, 9200, 50));
  return {
    text: `Eingangsrechnung über Waren: ${amount.phrase}.`,
    hint: "Aufwendungen für Handelsware und Vorsteuer stehen im Soll. Bei Kauf auf Ziel entstehen Verbindlichkeiten im Haben.",
    solution: [
      line("debit", "6080", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function randomCreditSale() {
  const amount = taxableAmount(randomAmount(900, 12500, 50));
  return {
    text: `Ausgangsrechnung über Waren: ${amount.phrase}.`,
    hint: "Beim Verkauf auf Ziel entstehen Forderungen im Soll. Umsatzerlöse und Umsatzsteuer stehen im Haben.",
    solution: [
      line("debit", "2400", amount.gross),
      line("credit", "5100", amount.net),
      line("credit", "4800", amount.tax)
    ]
  };
}

function randomCustomerPayment() {
  const amount = randomAmount(400, 9500, 10);
  return {
    text: `Ein Kunde überweist eine offene Rechnung über ${formatAmount(amount)} EUR auf das Bankkonto. Es erfolgt keine erneute Umsatzsteuerbuchung.`,
    hint: "Die Bank nimmt im Soll zu. Forderungen nehmen im Haben ab.",
    solution: [
      line("debit", "2800", amount),
      line("credit", "2400", amount)
    ]
  };
}

function randomSupplierPayment() {
  const amount = randomAmount(350, 7800, 10);
  return {
    text: `Eine offene Lieferantenrechnung über ${formatAmount(amount)} EUR wird per Bank überwiesen. Es erfolgt keine erneute Umsatzsteuerbuchung.`,
    hint: "Die Verbindlichkeit sinkt im Soll. Das Bankkonto sinkt im Haben.",
    solution: [
      line("debit", "4400", amount),
      line("credit", "2800", amount)
    ]
  };
}

function randomOfficeSupplies() {
  const amount = taxableAmount(randomAmount(80, 950, 10));
  return {
    text: `Eingangsrechnung für Büromaterial: ${amount.phrase}.`,
    hint: "Büromaterial und Vorsteuer stehen im Soll. Verbindlichkeiten stehen im Haben.",
    solution: [
      line("debit", "6800", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function randomEquipmentPurchase() {
  const asset = pick(["0860", "0870", "0840"]);
  const amount = taxableAmount(randomAmount(450, 4800, 50));
  return {
    text: `Kauf von ${accountName(asset)} gegen Barzahlung: ${amount.phrase}.`,
    hint: "Das Anlagegut und die Vorsteuer stehen im Soll. Die Kasse steht im Haben.",
    solution: [
      line("debit", asset, amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2880", amount.gross)
    ]
  };
}

function randomRentPayment() {
  const amount = randomAmount(900, 5200, 50);
  return {
    text: `Die Miete für Verkaufs- und Lagerräume wird per Bank überwiesen: ${formatAmount(amount)} EUR. Keine Umsatzsteuer.`,
    hint: "Mieten und Pachten sind Aufwand. Das Bankkonto nimmt im Haben ab.",
    solution: [
      line("debit", "6700", amount),
      line("credit", "2800", amount)
    ]
  };
}


function randomLeasingPayment() {
  const amount = taxableAmount(randomAmount(240, 1800, 10));
  return {
    text: `Leasingrate wird per Bank überwiesen: ${amount.phrase}.`,
    hint: "Leasing ist Aufwand. Die Vorsteuer steht im Soll, das Bankkonto im Haben.",
    solution: [
      line("debit", "6710", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "2800", amount.gross)
    ]
  };
}

function randomInsurancePayment() {
  const amount = randomAmount(420, 2400, 10);
  return {
    text: `Die betriebliche Versicherung wird per Bank überwiesen: ${formatAmount(amount)} EUR. Keine Umsatzsteuer.`,
    hint: "Versicherungsbeiträge sind Aufwand. Das Bankkonto nimmt im Haben ab.",
    solution: [
      line("debit", "6900", amount),
      line("credit", "2800", amount)
    ]
  };
}

function randomInterestExpense() {
  const amount = randomAmount(90, 980, 10);
  return {
    text: `Die Hamburger Sparkasse belastet das Bankkonto mit Darlehenszinsen: ${formatAmount(amount)} EUR. Keine Umsatzsteuer.`,
    hint: "Darlehenszinsen sind Aufwand. Die Bank nimmt im Haben ab.",
    solution: [
      line("debit", "7510", amount),
      line("credit", "2800", amount)
    ]
  };
}

function randomAdvertisingInvoice() {
  const amount = taxableAmount(randomAmount(180, 2400, 10));
  return {
    text: `Eine Werbeleistung wird in Rechnung gestellt: ${amount.phrase}.`,
    hint: "Werbung und Vorsteuer stehen im Soll. Verbindlichkeiten stehen im Haben.",
    solution: [
      line("debit", "6870", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function randomEnergyInvoice() {
  const amount = taxableAmount(randomAmount(120, 1600, 10));
  return {
    text: `Eingangsrechnung für Energie: ${amount.phrase}.`,
    hint: "Energieaufwand und Vorsteuer stehen im Soll. Verbindlichkeiten stehen im Haben.",
    solution: [
      line("debit", "6050", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function randomLiteratureInvoice() {
  const amount = taxableAmount(randomAmount(60, 680, 10));
  return {
    text: `Eingangsrechnung für Fachliteratur: ${amount.phrase}.`,
    hint: "Fachliteratur und Vorsteuer stehen im Soll. Verbindlichkeiten stehen im Haben.",
    solution: [
      line("debit", "6810", amount.net),
      line("debit", "2600", amount.tax),
      line("credit", "4400", amount.gross)
    ]
  };
}

function randomTaxPayment() {
  const account = pick(["7020", "7030", "7090"]);
  const amount = randomAmount(120, 1800, 10);
  return {
    text: `${accountName(account)} wird per Bank überwiesen: ${formatAmount(amount)} EUR. Keine Umsatzsteuer.`,
    hint: "Die Steuer ist Aufwand. Das Bankkonto nimmt im Haben ab.",
    solution: [
      line("debit", account, amount),
      line("credit", "2800", amount)
    ]
  };
}

function randomRentRevenue() {
  const amount = randomAmount(350, 2400, 50);
  return {
    text: `Mieteinnahmen für überlassene Lagerfläche werden dem Bankkonto gutgeschrieben: ${formatAmount(amount)} EUR. Keine Umsatzsteuer.`,
    hint: "Die Bank nimmt im Soll zu. Nebenerlöse stehen im Haben.",
    solution: [
      line("debit", "2800", amount),
      line("credit", "5401", amount)
    ]
  };
}

function randomInterestRevenue() {
  const amount = randomAmount(20, 360, 10);
  return {
    text: `Die Bank schreibt Zinserträge in Höhe von ${formatAmount(amount)} EUR gut. Keine Umsatzsteuer.`,
    hint: "Die Bank nimmt im Soll zu. Zinserträge stehen im Haben.",
    solution: [
      line("debit", "2800", amount),
      line("credit", "5710", amount)
    ]
  };
}

function randomExpenseClosing() {
  const account = pick(["6050", "6080", "6700", "6800", "6870", "6900", "7510"]);
  const amount = randomAmount(300, 8500, 50);
  return {
    text: `Das Konto ${accountName(account)} weist am Jahresende einen Sollsaldo von ${formatAmount(amount)} EUR auf und wird abgeschlossen. Keine Umsatzsteuer.`,
    hint: "Aufwandskonten werden über das Gewinn- und Verlust-Konto abgeschlossen.",
    solution: [
      line("debit", "8020", amount),
      line("credit", account, amount)
    ]
  };
}

function randomRevenueClosing() {
  const account = pick(["5100", "5401", "5710"]);
  const amount = randomAmount(700, 14000, 100);
  return {
    text: `Das Konto ${accountName(account)} weist am Jahresende einen Habensaldo von ${formatAmount(amount)} EUR auf und wird abgeschlossen. Keine Umsatzsteuer.`,
    hint: "Ertragskonten werden im Soll abgeschlossen. Das GuV-Konto steht im Haben.",
    solution: [
      line("debit", account, amount),
      line("credit", "8020", amount)
    ]
  };
}

function randomAmount(min, max, step) {
  const steps = Math.floor((max - min) / step);
  return money(min + randomInt(0, steps) * step);
}

function vat(net) {
  return money(net * 0.19);
}

function money(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function pick(items) {
  return items[randomInt(0, items.length - 1)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function accountName(code) {
  const account = accounts.find(([accountCode]) => accountCode === code);
  return account ? account[1] : code;
}

function accountLabel(code) {
  const account = findAccount(code);
  return account ? `${account[0]} ${account[1]}` : code;
}

function findAccount(code) {
  const normalizedCode = extractAccountCode(code);
  return accounts.find(([accountCode]) => accountCode === normalizedCode);
}

function extractAccountCode(value) {
  const match = String(value || "").match(/\d{4}/);
  return match ? match[0] : "";
}

function parseAmount(value) {
  const normalized = String(value || "")
    .replace(/\s/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const amount = Number.parseFloat(normalized);
  return Number.isFinite(amount) ? amount : 0;
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function sumBySide(lines, side) {
  return lines
    .filter((entry) => entry.side === side)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

init();
