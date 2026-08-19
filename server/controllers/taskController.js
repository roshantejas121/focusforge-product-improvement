require("dotenv").config();
const { PrismaClient } = require("@prisma/client");

const hasDatabase = Boolean(process.env.DATABASE_URL?.trim());
const prisma = hasDatabase ? new PrismaClient() : null;
let memoryTasks = [];
let nextMemoryId = 1;

exports.getTasks = async (req, res) => {
  try {
    const tasks = hasDatabase
      ? await prisma.task.findMany({ orderBy: { createdAt: "desc" } })
      : [...memoryTasks].sort((a, b) => b.createdAt - a.createdAt);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

exports.createTask = async (req, res) => {
  const title = req.body.title?.trim();
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  try {
    const newTask = hasDatabase
      ? await prisma.task.create({ data: { title } })
      : {
          id: nextMemoryId++,
          title,
          completed: false,
          createdAt: new Date(),
        };

    if (!hasDatabase) memoryTasks.unshift(newTask);
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ error: "Failed to create task" });
  }
};

exports.updateTask = async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const { completed } = req.body;

  try {
    const updatedTask = hasDatabase
      ? await prisma.task.update({
          where: { id },
          data: { completed: Boolean(completed) },
        })
      : memoryTasks.find((task) => task.id === id);

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (!hasDatabase) updatedTask.completed = Boolean(completed);
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
};
