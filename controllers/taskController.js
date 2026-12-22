const mongoose = require("mongoose");
const Task = require("../models/taskModel");
const { asyncHandler, httpError } = require("../middleware/errorMiddleware");

const ALLOWED_FIELDS = ["title", "description", "status", "priority", "dueDate", "category"];
const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1 },
};

/* ---------- Helpers ---------- */
const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid task ID");
};

// Keep only the fields clients are allowed to set
const pickFields = (body = {}) =>
  ALLOWED_FIELDS.reduce((acc, field) => (body[field] !== undefined ? { ...acc, [field]: body[field] } : acc), {});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A filter value must be one of the schema's allowed (enum) values
const enumFilter = (field, value) => {
  const allowed = Task.schema.path(field).enumValues;
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw httpError(400, `Invalid ${field}. Allowed values: ${allowed.join(", ")}`);
  }
  return value;
};

/* ---------- Controllers ---------- */

// POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create(pickFields(req.body));
  res.status(201).json({ success: true, message: "Task created successfully", data: task });
});

// GET /api/tasks  (?status= &priority= &category= &search= &sort= &overdue=true &page= &limit=)
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, category, search, sort = "latest", overdue, page, limit } = req.query;
  const filter = {};

  if (status) filter.status = enumFilter("status", status);
  if (priority) filter.priority = enumFilter("priority", priority);
  if (category) filter.category = enumFilter("category", category);
  if (search) {
    if (typeof search !== "string") throw httpError(400, "Search must be text");
    filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
  }
  if (overdue === "true") {
    filter.dueDate = { $lt: new Date() };
    if (!status) filter.status = { $ne: "Completed" }; // completed tasks are never overdue
  }
  if (!Object.keys(SORT_OPTIONS).includes(sort)) {
    throw httpError(400, "Invalid sort. Use latest, oldest or dueDate");
  }

  let query = Task.find(filter).sort(SORT_OPTIONS[sort]);

  // Pagination only applies when a limit is given
  const limitNum = limit ? Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100) : null;
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  if (limitNum) query = query.skip((pageNum - 1) * limitNum).limit(limitNum);

  const [tasks, total] = await Promise.all([query, Task.countDocuments(filter)]);

  res.status(200).json({
    success: true,
    message: tasks.length ? "Tasks retrieved successfully" : "No tasks found",
    count: tasks.length,
    total,
    page: limitNum ? pageNum : 1,
    totalPages: limitNum ? Math.ceil(total / limitNum) : 1,
    data: tasks,
  });
});

// GET /api/tasks/stats
const getTaskStats = asyncHandler(async (req, res) => {
  const [grouped, overdue] = await Promise.all([
    Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: "Completed" } }),
  ]);

  const stats = { total: 0, pending: 0, inProgress: 0, completed: 0, overdue };
  grouped.forEach(({ _id, count }) => {
    stats.total += count;
    if (_id === "Pending") stats.pending = count;
    if (_id === "In Progress") stats.inProgress = count;
    if (_id === "Completed") stats.completed = count;
  });

  res.status(200).json({ success: true, message: "Task summary retrieved successfully", data: stats });
});

// GET /api/tasks/:id
const getTask = asyncHandler(async (req, res) => {
  checkId(req.params.id);
  const task = await Task.findById(req.params.id);
  if (!task) throw httpError(404, "Task not found");
  res.status(200).json({ success: true, message: "Task retrieved successfully", data: task });
});

// PATCH /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  checkId(req.params.id);
  const updates = pickFields(req.body);
  if (Object.keys(updates).length === 0) {
    throw httpError(400, `Provide at least one field to update: ${ALLOWED_FIELDS.join(", ")}`);
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true, // return the updated document
    runValidators: true, // apply the schema rules to updates too
  });
  if (!task) throw httpError(404, "Task not found");
  res.status(200).json({ success: true, message: "Task updated successfully", data: task });
});

// DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  checkId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw httpError(404, "Task not found");
  res.status(200).json({ success: true, message: "Task deleted successfully", data: task });
});

module.exports = { createTask, getTasks, getTaskStats, getTask, updateTask, deleteTask };
