import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import {
  FaTasks,
  FaSignInAlt,
  FaCheckCircle,
  FaSignOutAlt,
  FaUser,
  FaLock,
} from "react-icons/fa";

const AgentTasks = () => {
  const [agent, setAgent] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [taskStatus, setTaskStatus] = useState({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 Agent Login
  const handleAgentLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase
      .from("agents")
      .select("*")
      .eq("email", email)
      .eq("password", password)
      .eq("role", "agent")
      .single();

    if (error || !data) {
      alert("Invalid credentials");
    } else {
      setAgent(data);
      fetchTasks(data.id);
    }
    setLoading(false);
  };

  // 🔹 Logout Agent
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      setAgent(null);
      setTasks([]);
      setTaskStatus({});
    }
  };

  // 🔹 Fetch all tasks for this agent
  const fetchTasks = async (agentId) => {
    const { data, error } = await supabase
      .from("tasks")
      .select("id, title, description, due_date")
      .eq("agent_id", agentId);

    if (!error) {
      setTasks(data);
      fetchTaskProgress(agentId, data.map((t) => t.id));
    }
  };

  // 🔹 Fetch latest progress for each task
  const fetchTaskProgress = async (agentId, taskIds) => {
    const { data, error } = await supabase
      .from("task_progress")
      .select("task_id, status")
      .in("task_id", taskIds)
      .eq("agent_id", agentId)
      .order("updated_at", { ascending: false });

    if (!error && data.length > 0) {
      const latest = {};
      data.forEach((p) => {
        if (!latest[p.task_id]) latest[p.task_id] = p.status;
      });
      setTaskStatus(latest);
    }
  };

  // 🔹 Update progress
  const updateProgress = async (taskId, status) => {
    if (!agent) return alert("Please log in first!");
    const { error } = await supabase.from("task_progress").insert({
      task_id: taskId,
      agent_id: agent.id,
      status,
    });

    if (error) {
      console.error(error);
      alert("Failed to update status");
    } else {
      setTaskStatus((prev) => ({ ...prev, [taskId]: status }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto mt-20 bg-white p-6">
      <h2 className="text-2xl font-bold mb-6 text-red-700 flex items-center gap-2">
        <FaTasks /> Agent Task Board
      </h2>

      {/* 🔹 Login Form */}
      {!agent && (
        <form
          onSubmit={handleAgentLogin}
          className="max-w-md mx-auto border p-6 rounded-lg shadow-sm bg-gray-50"
        >
          <h3 className="text-lg font-bold mb-4 text-center gap-2 text-zinc-900">
            Login
          </h3>

          <div className="mb-3">
            <label className="block text-sm text-gray-600 mb-1 flex items-center gap-1">
              <FaUser /> Email
            </label>
            <input
              type="email"
              className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1 flex items-center gap-1">
              <FaLock /> Password
            </label>
            <input
              type="password"
              className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition flex justify-center items-center gap-2"
          >
            <FaSignInAlt />{loading ? "Logging in..." : "Login"}
          </button>
        </form>
      )}

      {/* 🔹 Agent Tasks Section */}
      {agent && (
        <>
          <div className="flex items-center justify-between mb-4 mt-6">
            <p className="text-green-600 flex items-center gap-2 font-medium">
              <FaCheckCircle /> Welcome, {agent.name}
            </p>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded-lg flex items-center gap-2 hover:bg-red-600"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>

          {/* 🔹 Tasks List */}
          <div className="grid gap-3">
            {tasks.length === 0 && (
              <p className="text-gray-500">No tasks assigned yet.</p>
            )}

            {tasks.map((t) => (
              <div
                key={t.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-800">{t.title}</p>
                  <p className="text-sm text-gray-500">{t.description}</p>
                  <p className="text-xs text-gray-400">Due: {t.due_date}</p>
                </div>

                {/* 🔹 Task Progress Buttons */}
                <div className="flex gap-2 mt-3 sm:mt-0">
                  {["pending", "in_progress", "completed"].map((status) => (
                    <button
                      key={status}
                      onClick={() => updateProgress(t.id, status)}
                      className={`px-3 py-1 text-xs font-medium rounded-full transition ${
                        taskStatus[t.id] === status
                          ? status === "completed"
                            ? "bg-green-600 text-white"
                            : status === "in_progress"
                            ? "bg-yellow-500 text-white"
                            : "bg-gray-400 text-white"
                          : status === "completed"
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : status === "in_progress"
                          ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {status.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AgentTasks;
