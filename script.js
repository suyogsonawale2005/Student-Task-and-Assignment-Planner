
// Display all tasks
async function loadTasks() {
    const response = await fetch("/tasks");
    const tasks = await response.json();

    const list = document.getElementById("taskList");

    list.innerHTML = "";

    let completed = 0;

    tasks.forEach(task => {

        if (task.status === "Completed") {
            completed++;
        }

        list.innerHTML += `
            <div class="task">
                <h3>${escapeHTML(task.title)}</h3>

                <p>Subject: ${escapeHTML(task.subject)}</p>

                <p>Deadline: ${escapeHTML(task.deadline)}</p>

                <p class="${task.status === 'Completed' ? 'completed' : 'pending'}">
                    Status: ${task.status}
                </p>

                ${task.status === "Pending" ?
                `<button onclick="completeTask(${task.id})">
                    Mark Completed
                </button>` : ""}

                <button onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;
    });

    document.getElementById("total").innerText = tasks.length;

    document.getElementById("completed").innerText = completed;

    document.getElementById("pending").innerText =
        tasks.length - completed;

    if (tasks.length === 0) {
        list.innerHTML = "<p>No assignments added yet!</p>";
    }
}

// Escape user text before displaying it
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add new task
async function addTask() {

    const title = document.getElementById("title").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const deadline = document.getElementById("deadline").value;

    if (!title || !subject || !deadline) {
        alert("Please fill all fields!");
        return;
    }

    const response = await fetch("/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: title,
            subject: subject,
            deadline: deadline
        })
    });

    const result = await response.json();

    if (!response.ok) {
        alert(result.message);
        return;
    }

    alert("Assignment added successfully!");

    document.getElementById("title").value = "";
    document.getElementById("subject").value = "";
    document.getElementById("deadline").value = "";

    loadTasks();
}

// Mark task completed
async function completeTask(id) {

    await fetch(`/update/${id}`, {
        method: "PUT"
    });

    loadTasks();
}

// Delete task
async function deleteTask(id) {

    if (confirm("Are you sure you want to delete this task?")) {

        await fetch(`/delete/${id}`, {
            method: "DELETE"
        });

        loadTasks();
    }
}

// Load tasks when page opens
loadTasks();
