import { useEffect, useState } from "react";
import AddTask from "../components/AddTask";
import TaskList from "../components/TaskList";
import ProductivityWidget from "../components/ProductivityWidget";
import { getTasks } from "../api/taskApi";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await getTasks();
        setTasks(data);
      } catch (err) {
        console.error("Error fetching tasks:", err);
      }
    };

    fetchTasks();
  }, []);

  const handleTaskAdded = (newTask) => {
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Your focused workspace</p>
          <h1>FocusForge</h1>
          <p>Turn a clear plan into meaningful progress.</p>
        </div>
        <div className="header-status" aria-label="FocusForge status">
          <span className="status-dot" />
          Ready to focus
        </div>
      </header>

      <div className="main-content">
        <main className="task-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Plan and execute</p>
              <h2>Task manager</h2>
            </div>
            <span className="task-count">{tasks.length} total</span>
          </div>
          <AddTask onTaskAdded={handleTaskAdded} />
          <TaskList tasks={tasks} onTaskUpdated={handleTaskUpdated} />
        </main>
        <aside className="sidebar">
          <ProductivityWidget tasks={tasks} />
        </aside>
      </div>
    </div>
  );
}
