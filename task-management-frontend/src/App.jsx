import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://localhost:3000/api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "pending",
    priority: "medium"
  });

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/tasks`);
      setTasks(response.data.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Failed to fetch tasks. Make sure backend is running on port 3000");
    } finally {
      setLoading(false);
    }
  };

  // Create new task
  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      alert("Please enter a task title");
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/tasks`, newTask);
      setNewTask({ title: "", description: "", status: "pending", priority: "medium" });
      fetchTasks();
      alert("Task created successfully!");
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Failed to create task");
    }
  };

  // Update task status
  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Failed to update task");
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await axios.delete(`${API_BASE_URL}/tasks/${taskId}`);
        fetchTasks();
        alert("Task deleted successfully!");
      } catch (error) {
        console.error("Error deleting task:", error);
        alert("Failed to delete task");
      }
    }
  };

  // Load tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // Filter tasks based on selected filter
  const filteredTasks = filter === "all" 
    ? tasks 
    : tasks.filter(task => task.status === filter);

  const getStatusCount = (status) => {
    return tasks.filter(task => task.status === status).length;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>📝 Task Management Dashboard</h1>
        <p>Manage your tasks efficiently with our full-stack application</p>
      </header>

      <div className="container">
        {/* Add Task Form */}
        <section className="add-task-section">
          <h2>➕ Add New Task</h2>
          <form onSubmit={createTask} className="task-form">
            <input
              type="text"
              placeholder="Task Title *"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Task Description (optional)"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            />
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            >
              <option value="low">🟢 Low Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="high">🔴 High Priority</option>
            </select>
            <button type="submit" className="submit-btn">Create Task</button>
          </form>
        </section>

        {/* Filter Tasks */}
        <section className="filter-section">
          <h2>📋 Your Tasks</h2>
          <div className="filter-buttons">
            <button 
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All ({tasks.length})
            </button>
            <button 
              className={filter === "pending" ? "active" : ""}
              onClick={() => setFilter("pending")}
            >
              ⏳ Pending ({getStatusCount("pending")})
            </button>
            <button 
              className={filter === "in-progress" ? "active" : ""}
              onClick={() => setFilter("in-progress")}
            >
              🔄 In Progress ({getStatusCount("in-progress")})
            </button>
            <button 
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              ✅ Completed ({getStatusCount("completed")})
            </button>
          </div>
        </section>

        {/* Tasks List */}
        <section className="tasks-section">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              Loading tasks from backend...
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="no-tasks">
              {filter === "all" ? "No tasks found. Create your first task above!" : `No ${filter} tasks found.`}
            </div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map((task) => (
                <div key={task.taskId} className={`task-card priority-${task.priority} status-${task.status}`}>
                  <div className="task-header">
                    <h3>{task.title}</h3>
                    <span className={`priority-badge ${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="task-description">{task.description}</p>
                  <div className="task-footer">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.taskId, e.target.value)}
                      className="status-select"
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="in-progress">🔄 In Progress</option>
                      <option value="completed">✅ Completed</option>
                    </select>
                    <button 
                      onClick={() => deleteTask(task.taskId)}
                      className="delete-btn"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                  <div className="task-meta">
                    <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                    {task.tags && task.tags.length > 0 && (
                      <div className="tags">
                        {task.tags.map(tag => (
                          <span key={tag} className="tag">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
