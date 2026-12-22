const express = require("express");
const {
  createTask,
  getTasks,
  getTaskStats,
  getTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

router.route("/").get(getTasks).post(createTask);
router.get("/stats", getTaskStats); // must be before "/:id" or "stats" is read as an id
router.route("/:id").get(getTask).patch(updateTask).delete(deleteTask);

module.exports = router;
