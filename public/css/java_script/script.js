const updateStats = (stats) => {
  if (!stats) return;

  Object.entries(stats).forEach(([key, value]) => {
    const statElement = document.querySelector(`[data-stat="${key}"]`);
    if (statElement) {
      statElement.textContent = value;
    }
  });
};

const submitTodoAction = async (form) => {
  const todoItem = form.closest("[data-todo-id]");
  const action = form.dataset.todoAction;
  const button = form.querySelector("button");

  if (!todoItem || !action || !button) return;

  button.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      form.submit();
      return;
    }

    const data = await response.json();
    updateStats(data.stats);

    if (action === "toggle") {
      const statusText = todoItem.querySelector("[data-status-text]");
      todoItem.classList.toggle("is-complete", data.completed);
      button.textContent = data.completed ? "OK" : "";

      if (statusText) {
        statusText.textContent = data.completed ? "Completed" : "Active";
      }
    }

    if (action === "delete") {
      todoItem.remove();
    }
  } catch (err) {
    form.submit();
  } finally {
    button.disabled = false;
  }
};

document.querySelectorAll("[data-todo-action]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitTodoAction(form);
  });
});
