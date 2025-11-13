import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { FaUserCircle, FaChartLine, FaSyncAlt } from "react-icons/fa";

const AgentActivityBoard = () => {
  const [agentData, setAgentData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAgentActivity();

    // 🔁 Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchAgentActivity();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // 🔹 Fetch agents who have "in_progress" tasks
  const fetchAgentActivity = async () => {
    setRefreshing(true);

    try {
      // Get all agents
      const { data: agents, error: agentError } = await supabase
        .from("agents")
        .select("id, name")
        .eq("role", "agent");

      if (agentError) throw agentError;

      // Get all "in_progress" task statuses
      const { data: progressData, error: progressError } = await supabase
        .from("task_progress")
        .select("task_id, agent_id, status")
        .eq("status", "in_progress");

      if (progressError) throw progressError;

      const inProgressTaskIds = progressData.map((p) => p.task_id);
      if (inProgressTaskIds.length === 0) {
        setAgentData([]);
        setLoading(false);
        setRefreshing(false);
        setLastUpdated(new Date().toLocaleTimeString());
        return;
      }

      // Get only those tasks currently in progress
      const { data: tasks, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, agent_id")
        .in("id", inProgressTaskIds);

      if (taskError) throw taskError;

      // Combine tasks and agent names
      const combined = tasks.map((task) => {
        const agent = agents.find((a) => a.id === task.agent_id);
        return {
          agent: agent?.name || "Unknown",
          task: task.title,
          status: "In Progress",
        };
      });

      setAgentData(combined);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Fetch error:", error.message);
    }

    setLoading(false);
    setRefreshing(false);
  };

  return (
    <div className="max-w-7xl mx-auto bg-white p-6 mt-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-red-700 flex items-center gap-2">
          <FaChartLine className="text-green-600" /> Agent Activity Board
        </h2>
        <button
          onClick={fetchAgentActivity}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-md transition ${
            refreshing
              ? "bg-sky-600 text-white"
              : "bg-zinc-100 text-indigo-700 hover:bg-indigo-200"
          }`}
        >
          <FaSyncAlt className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-gray-500 text-center py-10">Fetching activity...</p>
      ) : agentData.length === 0 ? (
        <p className="text-gray-500 text-center py-10">
          No agents currently working on in-progress tasks.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-red-600 text-white">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Agent Name</th>
                <th className="text-left py-3 px-4 font-semibold">Task Name</th>
                <th className="text-left py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {agentData.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-indigo-50 transition duration-150"
                >
                  <td className="py-3 px-4 flex items-center gap-2 text-red-900 font-bold">
                    <FaUserCircle className="text-red-500 text-xl" />
                    {row.agent}
                  </td>
                  <td className="py-3 px-4 text-gray-700 font-bold">{row.task}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      {!loading && (
        <p className="text-xs text-gray-400 text-center mt-4">
          Last updated: {lastUpdated || "—"}
        </p>
      )}
    </div>
  );
};

export default AgentActivityBoard;
