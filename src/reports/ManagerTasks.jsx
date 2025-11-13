import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import {
  FaUserPlus,
  FaSignOutAlt,
  FaUserShield,
  FaClipboardList,
  FaSignInAlt,
  FaUser,
  FaLock,
} from "react-icons/fa";

const ManagerTasks = () => {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [tasks, setTasks] = useState([{ title: "", description: "", due_date: "" }]);
  const [manager, setManager] = useState(null);
  const [newAgent, setNewAgent] = useState({ name: "", email: "", password: "" });
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" });

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    const { data, error } = await supabase.from("agents").select("*").eq("role", "agent");
    if (!error) setAgents(data);
  };

  const handleTaskChange = (i, field, value) => {
    const newTasks = [...tasks];
    newTasks[i][field] = value;
    setTasks(newTasks);
  };

  const addTaskRow = () => {
    setTasks([...tasks, { title: "", description: "", due_date: "" }]);
  };

  const assignTasks = async () => {
    if (!selectedAgent || !manager) return alert("Select agent and login as manager!");

    const tasksWithAgent = tasks.map((t) => ({
      ...t,
      agent_id: selectedAgent,
      created_by: manager.id,
    }));

    const { error } = await supabase.from("tasks").insert(tasksWithAgent);
    if (!error) {
      alert("✅ Tasks assigned successfully!");
      // Clear fields after assignment
      setTasks([{ title: "", description: "", due_date: "" }]);
      setSelectedAgent("");
    }
  };

  const handleManagerLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from("agents")
      .select("*")
      .eq("email", login.email)
      .eq("password", login.password)
      .eq("role", "manager")
      .single();

    if (error || !data) alert("Invalid credentials");
    else setManager(data);
  };

  const handleLogout = () => {
    setManager(null);
    setSelectedAgent("");
    setTasks([{ title: "", description: "", due_date: "" }]);
  };

  const handleCreateAgent = async () => {
    if (!newAgent.name || !newAgent.email || !newAgent.password)
      return alert("Please fill all fields");

    const { error } = await supabase.from("agents").insert({
      ...newAgent,
      role: "agent",
    });

    if (!error) {
      alert("Agent created successfully!");
      setNewAgent({ name: "", email: "", password: "" });
      setShowAgentForm(false);
      fetchAgents();
    }
  };

  return (
    <div className="max-w-7xl mx-auto mt-20 bg-white p-8 relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-red-700 flex items-center gap-2">
          <FaUserShield /> Manager Dashboard
        </h2>
        {manager && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
          >
            <FaSignOutAlt /> Logout
          </button>
        )}
      </div>

      {/* Login Form */}
      {!manager && (
          <form
            onSubmit={handleManagerLogin}
            className="max-w-md mx-auto border p-6 rounded-lg shadow-sm bg-gray-50 mt-8"
          >
            <h3 className="text-lg font-bold mb-4 text-center gap-2 text-zinc-800">
              Login
            </h3>

            <div className="mb-3">
              <label className="block text-sm text-gray-600 mb-1 flex items-center gap-1">
                <FaUser /> Email
              </label>
              <input
                type="email"
                placeholder="Enter manager email"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
                className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1 flex items-center gap-1">
                <FaLock /> Password
              </label>
              <input
                type="password"
                placeholder="Enter password"
                value={login.password}
                onChange={(e) => setLogin({ ...login, password: e.target.value })}
                className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition flex justify-center items-center gap-2"
            >
              <FaSignInAlt /> Login
            </button>
          </form>
        )}

      {manager && (
        <>
          <p className="text-green-600 mb-4 font-medium">Welcome, {manager.name}</p>

          {/* Agent Management */}
          <div className="border rounded-lg p-4 mb-6 bg-gray-50 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-900">
                <FaUserPlus /> Manage Agents
              </h3>
              <button
                onClick={() => setShowAgentForm(!showAgentForm)}
                className="bg-zinc-500 text-white px-3 py-1 rounded-md hover:bg-zinc-600"
              >
                + Add Agent
              </button>
            </div>

            {showAgentForm && (
              <div className="grid md:grid-cols-3 gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Agent Name"
                  className="border p-2 rounded"
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                />
                <input
                  type="email"
                  placeholder="Agent Email"
                  className="border p-2 rounded"
                  value={newAgent.email}
                  onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="Password"
                  className="border p-2 rounded"
                  value={newAgent.password}
                  onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
                />
                <button
                  onClick={handleCreateAgent}
                  className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                >
                  Create Agent
                </button>
              </div>
            )}

            <select
              className="border p-2 w-full rounded"
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
            >
              <option value="">Select Agent</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.email})
                </option>
              ))}
            </select>
          </div>

          {/* Task Assignment */}
          <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-gray-700">
              <FaClipboardList /> Assign Tasks
            </h3>
            {tasks.map((t, i) => (
              <div key={i} className="grid md:grid-cols-3 gap-3 mb-3">
                <input
                  type="text"
                  placeholder="Task title"
                  className="border p-2 rounded"
                  value={t.title}
                  onChange={(e) => handleTaskChange(i, "title", e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Description"
                  className="border p-2 rounded"
                  value={t.description}
                  onChange={(e) => handleTaskChange(i, "description", e.target.value)}
                />
                <input
                  type="date"
                  className="border p-2 rounded"
                  value={t.due_date}
                  onChange={(e) => handleTaskChange(i, "due_date", e.target.value)}
                />
              </div>
            ))}

            <div className="flex gap-2">
              <button
                onClick={addTaskRow}
                className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
              >
                + Add More
              </button>
              <button
                onClick={assignTasks}
                className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
              >
              Assign
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ManagerTasks;
