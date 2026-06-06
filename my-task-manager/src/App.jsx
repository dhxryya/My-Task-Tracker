import { useState, useEffect } from "react";
import "./App.css";

// --- Custom Modal Component ---
const TaskModal = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Low");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() === "") return;
    onSave({ title, priority, completed: false, id: Date.now() });
    setTitle("");
    setPriority("Low");
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Create New Task</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., Complete React Assessment"
              required
            />
          </div>
          <div className="form-group">
            <label>Priority Level</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main Application Component ---
function App() {
  const [tasks, setTasks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState("All"); // 'All', 'Active', 'Completed'

  // Load tasks from LocalStorage on initial render
  useEffect(() => {
    const savedTasks = JSON.parse(localStorage.getItem("taskflow_data"));
    if (savedTasks) {
      setTasks(savedTasks);
    }
  }, []);

  // Save tasks to LocalStorage whenever the task list changes
  useEffect(() => {
    localStorage.setItem("taskflow_data", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask) => {
    setTasks([...tasks, newTask]);
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const toggleTaskStatus = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // Filter logic
  const filteredTasks = tasks.filter((task) => {
    if (filter === "Active") return !task.completed;
    if (filter === "Completed") return task.completed;
    return true;
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>TaskFlow Pro</h1>
          <p>Manage your daily workflow efficiently</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          + Add Task
        </button>
      </header>

      {/* Filter Section */}
      <div className="filter-container">
        {["All", "Active", "Completed"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active-filter" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">No tasks found in this category.</div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className={`task-card ${task.completed ? "completed" : ""}`}>
              <div className="task-info">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTaskStatus(task.id)}
                  className="checkbox"
                />
                <span className="task-title">{task.title}</span>
                <span className={`badge badge-${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </div>
              <button className="btn-delete" onClick={() => deleteTask(task.id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </div>

      {/* Reusable Modal Component */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={addTask}
      />
    </div>
  );
}

export default App;