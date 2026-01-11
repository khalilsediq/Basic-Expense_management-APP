   // State management
      let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
      let currentCurrency = localStorage.getItem("currency") || "$";
      let editId = null; // ID of the expense currently being edited

      const addBtn = document.getElementById("add-btn");
      const expensesContainer = document.getElementById("expense-list");
      const totalAmountElem = document.getElementById("total-amount");
      const totalCurrencyElem = document.getElementById("total-currency");
      const currencySelector = document.getElementById("currency-selector");
      const currencyLabel = document.getElementById("currency-label");

      // Input elements
      const inputs = {
        amount: document.getElementById("amount"),
        category: document.getElementById("category"),
        description: document.getElementById("description"),
        date: document.getElementById("date"),
      };

      const cancelBtn = document.getElementById("cancel-btn");

      // Initialize
      window.onload = () => {
        // Set default date to today
        inputs.date.valueAsDate = new Date();
        // Set currency
        currencySelector.value = currentCurrency;
        updateCurrencyUI();

        renderExpenses();
      };

      function updateCurrency() {
        currentCurrency = currencySelector.value;
        localStorage.setItem("currency", currentCurrency);
        updateCurrencyUI();
        renderExpenses();
      }

      function updateCurrencyUI() {
        currencyLabel.innerText = currentCurrency;
        totalCurrencyElem.innerText = currentCurrency;
      }

      // Save to LocalStorage
      function saveToStorage() {
        localStorage.setItem("expenses", JSON.stringify(expenses));
        renderExpenses();
      }

      // Add or Update Expense
      function addOrUpdateExpense() {
        const amount = parseFloat(inputs.amount.value);
        const category = inputs.category.value;
        const description = inputs.description.value.trim();
        const date = inputs.date.value;

        // Validation
        if (isNaN(amount) || amount <= 0) {
          alert("Please enter a valid amount.");
          return;
        }
        if (!description) {
          alert("Please enter a description.");
          return;
        }
        if (!date) {
          alert("Please select a date.");
          return;
        }

        if (editId !== null) {
          // Update existing expense
          const index = expenses.findIndex((exp) => exp.id === editId);
          if (index !== -1) {
            expenses[index] = {
              id: editId,
              amount,
              category,
              description,
              date,
            };
          }
          resetForm();
        } else {
          // Add new expense
          const newExpense = {
            id: Date.now(),
            amount,
            category,
            description,
            date,
          };
          expenses.push(newExpense);
          // Clear inputs but keep add mode
          inputs.amount.value = "";
          inputs.description.value = "";
          inputs.date.valueAsDate = new Date();
          saveToStorage();
        }
      }

      // Delete Expense
      function deleteExpense(id) {
        if (confirm("Are you sure you want to delete this expense?")) {
          expenses = expenses.filter((exp) => exp.id !== id);

          // If we were editing this item, reset the form
          if (editId === id) {
            resetForm();
          }
          saveToStorage();
        }
      }

      // Edit Expense (Populate options)
      function editExpense(id) {
        const expense = expenses.find((exp) => exp.id === id);
        if (expense) {
          inputs.amount.value = expense.amount;
          inputs.category.value = expense.category;
          inputs.description.value = expense.description;
          inputs.date.value = expense.date;

          editId = id;
          addBtn.textContent = "Update Expense";
          addBtn.style.backgroundColor = "#f39c12"; // Orange for edit mode
          cancelBtn.style.display = "block";

          // Scroll to top
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }

      function resetForm() {
        editId = null;
        addBtn.textContent = "Add Expense";
        addBtn.style.backgroundColor = "";
        cancelBtn.style.display = "none";
        inputs.amount.value = "";
        inputs.description.value = "";
        inputs.date.valueAsDate = new Date();
        saveToStorage(); // Ensure list is up to date (though reset usually follows save)
      }

      // Render List
      function renderExpenses() {
        expensesContainer.innerHTML = "";
        let total = 0;

        // Sort by date (newest first)
        expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (expenses.length === 0) {
          expensesContainer.innerHTML =
            '<div class="empty-state">No expenses added yet.</div>';
        } else {
          expenses.forEach((exp) => {
            total += exp.amount;

            const card = document.createElement("div");
            card.className = "expense-card";

            // Format amount
            const formattedAmount = exp.amount.toFixed(2);

            card.innerHTML = `
                    <div class="card-header">
                        <span class="category-badge">${exp.category}</span>
                        <span class="expense-date">${exp.date}</span>
                    </div>
                    <div class="card-body">
                        <span class="expense-desc">${exp.description}</span>
                        <span class="expense-amount">${currentCurrency}${formattedAmount}</span>
                    </div>
                    <div class="card-actions">
                        <button type="button" class="action-btn edit-btn" onclick="editExpense(${exp.id})">Edit</button>
                        <button type="button" class="action-btn delete-btn" onclick="deleteExpense(${exp.id})">Delete</button>
                    </div>
                `;
            expensesContainer.appendChild(card);
          });
        }

        totalAmountElem.innerText = total.toFixed(2);
      }