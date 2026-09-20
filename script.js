const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalExpenses = document.getElementById("total-expenses");

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
});

function showTotal(total) {
    totalExpenses.textContent = currencyFormatter.format(total);
}

function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
}

function renderExpenses(expenses) {
    expenseList.replaceChildren();

    expenses.forEach((expense, index) => {
        const row = document.createElement("tr");
        row.append(
            createCell(index + 1),
            createCell(expense.date),
            createCell(expense.category),
            createCell(expense.description),
            createCell(currencyFormatter.format(expense.amount)),
        );

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteExpense(expense.id));
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        expenseList.appendChild(row);
    });
}

async function loadExpenses() {
    const response = await fetch("/expenses");
    if (!response.ok) throw new Error("Unable to load expenses.");
    renderExpenses(await response.json());
}

async function loadTotal() {
    const response = await fetch("/total");
    if (!response.ok) throw new Error("Unable to load total.");
    showTotal((await response.json()).total);
}

async function deleteExpense(expenseId) {
    if (!window.confirm("Delete this expense?")) return;

    try {
        const response = await fetch(`/expenses/${expenseId}`, { method: "DELETE" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        showTotal(data.total);
        await loadExpenses();
    } catch (error) {
        alert(error.message || "Could not delete the expense.");
    }
}

expenseForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const expense = Object.fromEntries(new FormData(expenseForm).entries());
    expense.amount = Number(expense.amount);

    try {
        const response = await fetch("/add-expense", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(expense),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        expenseForm.reset();
        showTotal(data.total);
        await loadExpenses();
    } catch (error) {
        alert(error.message || "Could not add the expense.");
    }
});

Promise.all([loadExpenses(), loadTotal()]).catch((error) => {
    console.error(error);
    alert("Could not load the expense tracker.");
});
