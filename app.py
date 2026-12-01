
from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__,template_folder="templates",static_folder="static")

# Database connection
def get_db():
    conn = sqlite3.connect("tasks.db")
    conn.row_factory = sqlite3.Row
    return conn

# Create database table
def create_table():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subject TEXT NOT NULL,
            deadline TEXT NOT NULL,
            status TEXT DEFAULT 'Pending'
        )
    """)
    conn.commit()
    conn.close()

# Home page
@app.route("/")
def home():
    return render_template("index.html")

# Get all tasks
@app.route("/tasks", methods=["GET"])
def get_tasks():
    conn = get_db()
    tasks = conn.execute("SELECT * FROM tasks ORDER BY deadline").fetchall()
    conn.close()

    return jsonify([dict(task) for task in tasks])

# Add a task
@app.route("/add", methods=["POST"])
def add_task():
    data = request.json

    if not data or not all(data.get(key) for key in ["title", "subject", "deadline"]):
        return jsonify({"message": "Please fill all fields"}), 400

    conn = get_db()
    conn.execute(
        "INSERT INTO tasks (title, subject, deadline) VALUES (?, ?, ?)",
        (data["title"], data["subject"], data["deadline"])
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Task added successfully!"})

# Update task status
@app.route("/update/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    conn = get_db()
    cursor = conn.execute(
        """UPDATE tasks SET status = 'Completed'
           WHERE id = ?""",
        (task_id,)
    )
    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"message": "Task not found"}), 404

    return jsonify({"message": "Task completed!"})

# Delete a task
@app.route("/delete/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    conn = get_db()
    cursor = conn.execute(
        "DELETE FROM tasks WHERE id = ?", (task_id,)
    )
    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"message": "Task not found"}), 404

    return jsonify({"message": "Task deleted!"})

if __name__ == "__main__":
    create_table()
    app.run(debug=True)
