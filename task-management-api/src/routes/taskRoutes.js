const express = require("express");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

// In-memory storage with sample data
let tasks = [
  {
    taskId: "1",
    title: "Learn Node.js",
    description: "Study Express.js framework and build REST APIs",
    status: "completed",
    priority: "high",
    dueDate: "2024-01-15T00:00:00.000Z",
    tags: ["learning", "backend"],
    createdAt: "2024-01-10T00:00:00.000Z",
    updatedAt: "2024-01-12T00:00:00.000Z"
  },
  {
    taskId: "2",
    title: "Build Task Management API",
    description: "Create a full CRUD API for task management",
    status: "in-progress",
    priority: "high",
    dueDate: "2024-01-20T00:00:00.000Z",
    tags: ["project", "api"],
    createdAt: "2024-01-12T00:00:00.000Z",
    updatedAt: "2024-01-12T00:00:00.000Z"
  },
  {
    taskId: "3",
    title: "Document the project",
    description: "Write comprehensive documentation and README",
    status: "pending",
    priority: "medium",
    dueDate: "2024-01-25T00:00:00.000Z",
    tags: ["documentation"],
    createdAt: "2024-01-12T00:00:00.000Z",
    updatedAt: "2024-01-12T00:00:00.000Z"
  },
  {
    taskId: "4",
    title: "Test the API endpoints",
    description: "Use Postman to test all CRUD operations",
    status: "pending",
    priority: "medium",
    dueDate: "2024-01-18T00:00:00.000Z",
    tags: ["testing", "postman"],
    createdAt: "2024-01-12T00:00:00.000Z",
    updatedAt: "2024-01-12T00:00:00.000Z"
  },
  {
    taskId: "5",
    title: "Deploy the application",
    description: "Deploy both frontend and backend to hosting platform",
    status: "pending",
    priority: "low",
    dueDate: "2024-01-30T00:00:00.000Z",
    tags: ["deployment"],
    createdAt: "2024-01-12T00:00:00.000Z",
    updatedAt: "2024-01-12T00:00:00.000Z"
  }
];

// GET /api/tasks - Get all tasks with filtering
router.get("/", (req, res) => {
  try {
    let filteredTasks = [...tasks];
    
    // Filter by status
    if (req.query.status) {
      filteredTasks = filteredTasks.filter(task => 
        task.status === req.query.status
      );
    }
    
    // Filter by priority
    if (req.query.priority) {
      filteredTasks = filteredTasks.filter(task => 
        task.priority === req.query.priority
      );
    }
    
    // Sort by dueDate
    if (req.query.sortBy === "dueDate") {
      filteredTasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    }
    
    res.json({
      success: true,
      data: filteredTasks,
      count: filteredTasks.length,
      total: tasks.length
    });
  } catch (error) {
    console.error("Error getting tasks:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// GET /api/tasks/:taskId - Get single task by ID
router.get("/:taskId", (req, res) => {
  try {
    const task = tasks.find(t => t.taskId === req.params.taskId);
    if (!task) {
      return res.status(404).json({ 
        success: false,
        error: "Task not found" 
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error("Error getting task:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// POST /api/tasks - Create new task
router.post("/", (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;
    
    // Validation
    if (!title || title.trim() === "") {
      return res.status(400).json({ 
        success: false,
        error: "Title is required" 
      });
    }
    
    if (title.length > 100) {
      return res.status(400).json({ 
        success: false,
        error: "Title must be less than 100 characters" 
      });
    }
    
    const validStatuses = ["pending", "in-progress", "completed"];
    const validPriorities = ["low", "medium", "high"];
    
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false,
        error: "Status must be one of: pending, in-progress, completed" 
      });
    }
    
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ 
        success: false,
        error: "Priority must be one of: low, medium, high" 
      });
    }
    
    const newTask = {
      taskId: uuidv4(),
      title: title.trim(),
      description: description ? description.trim() : "",
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate || null,
      tags: tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    
    res.status(201).json({
      success: true,
      data: newTask,
      message: "Task created successfully"
    });
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// PUT /api/tasks/:taskId - Complete task replacement
router.put("/:taskId", (req, res) => {
  try {
    const taskIndex = tasks.findIndex(t => t.taskId === req.params.taskId);
    if (taskIndex === -1) {
      return res.status(404).json({ 
        success: false,
        error: "Task not found" 
      });
    }
    
    const { title, description, status, priority, dueDate, tags } = req.body;
    
    // Validation for required fields in PUT
    if (!title || title.trim() === "") {
      return res.status(400).json({ 
        success: false,
        error: "Title is required for complete update" 
      });
    }
    
    const updatedTask = {
      taskId: req.params.taskId,
      title: title.trim(),
      description: description ? description.trim() : "",
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate || null,
      tags: tags || [],
      createdAt: tasks[taskIndex].createdAt,
      updatedAt: new Date().toISOString()
    };
    
    tasks[taskIndex] = updatedTask;
    
    res.json({
      success: true,
      data: updatedTask,
      message: "Task updated successfully"
    });
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// PATCH /api/tasks/:taskId - Partial task update
router.patch("/:taskId", (req, res) => {
  try {
    const taskIndex = tasks.findIndex(t => t.taskId === req.params.taskId);
    if (taskIndex === -1) {
      return res.status(404).json({ 
        success: false,
        error: "Task not found" 
      });
    }
    
    const updatedTask = {
      ...tasks[taskIndex],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    
    // Validate title if provided
    if (req.body.title && req.body.title.trim() === "") {
      return res.status(400).json({ 
        success: false,
        error: "Title cannot be empty" 
      });
    }
    
    if (req.body.title) {
      updatedTask.title = req.body.title.trim();
    }
    
    tasks[taskIndex] = updatedTask;
    
    res.json({
      success: true,
      data: updatedTask,
      message: "Task updated successfully"
    });
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// DELETE /api/tasks/:taskId - Delete task
router.delete("/:taskId", (req, res) => {
  try {
    const taskIndex = tasks.findIndex(t => t.taskId === req.params.taskId);
    if (taskIndex === -1) {
      return res.status(404).json({ 
        success: false,
        error: "Task not found" 
      });
    }
    
    const deletedTask = tasks[taskIndex];
    tasks.splice(taskIndex, 1);
    
    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: deletedTask
    });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

module.exports = router;
