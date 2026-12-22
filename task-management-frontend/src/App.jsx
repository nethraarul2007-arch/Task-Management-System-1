
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: "",
    category: "Study",
  });

  const fetchData = async () => {
    try {
      setError("");

      const [taskResponse, statsResponse] = await Promise.all([
        fetch(API_URL),
        fetch(`${API_URL}/stats`),
      ]);

      if (!taskResponse.ok || !statsResponse.ok) {
        throw new Error("Could not load tasks");
      }

      const taskResult = await taskResponse.json();
      const statsResult = await statsResponse.json();

      setTasks(taskResult.data);
      setStats(statsResult.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          dueDate: form.dueDate || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create task");
      }

      setMessage("Task created successfully!");
      setForm({
        title: "",
        description: "",
        status: "Pending",
        priority: "Medium",
        dueDate: "",
        category: "Study",
      });

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>TaskFlow</h1>
          <p>Manage your tasks and stay productive.</p>
        </div>
        <button onClick={fetchData}>Refresh Tasks</button>
      </header>

      <main>
        <h2>Dashboard Overview</h2>

        <section className="stats">
          {[
            ["Total Tasks", stats.total],
            ["Pending", stats.pending],
            ["In Progress", stats.inProgress],
            ["Completed", stats.completed],
            ["Overdue", stats.overdue],
          ].map(([label, value]) => (
            <div className="stat-card" key={label}>
              <span>{label}</span>
              <h2>{value}</h2>
            </div>
          ))}
        </section>

        <section className="task-section">
          <h2>Create New Task</h2>

          <form className="task-form" onSubmit={handleSubmit}>
            <label>
              Task Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
                maxLength="100"
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter description"
                maxLength="500"
              />
            </label>

            <div className="form-grid">
              <label>
                Status
                <select name="status" value={form.status} onChange={handleChange}>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </label>

              <label>
                Priority
                <select name="priority" value={form.priority} onChange={handleChange}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Category
                <select name="category" value={form.category} onChange={handleChange}>
                  <option>Personal</option>
                  <option>Work</option>
                  <option>Study</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Due Date
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </label>
            </div>

            <button type="submit">Add Task</button>
          </form>

          {message && <p className="success">{message}</p>}
          {error && <p className="error">{error}</p>}
        </section>

        <section className="task-section">
          <h2>All Tasks</h2>

          {loading && <p>Loading tasks...</p>}

          {!loading && tasks.length === 0 && (
            <p>No tasks available. Add your first task soon!</p>
          )}

          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.description || "No description"}</p>
                  <small>
                    {task.category} · {task.priority} Priority
                  </small>
                </div>
                <span className="status">{task.status}</span>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
