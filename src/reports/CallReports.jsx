import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1HLZ7qznsPI_ggojBVpAdL72Of5kc2fDH0CPG1OdFw24/export?format=csv&sheet=CallData";

function toNumber(v) {
  if (!v) return 0;
  const s = String(v).replace(/,/g, "").replace(/%/g, "").trim();
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function getMonthName(dateStr) {
  if (!dateStr) return "Unknown";
  const d = new Date(dateStr);
  if (!isNaN(d))
    return d.toLocaleString("en-US", { month: "short" }).toUpperCase();
  const parts = dateStr.split("-");
  if (parts.length >= 2) return parts[1].substring(0, 3).toUpperCase();
  return "Unknown";
}

function getPerformanceBadge(performance) {
  const p = Number(performance);
  if (p >= 90)
    return (
      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
        Excellent
      </span>
    );
  if (p >= 75)
    return (
      <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
        Good
      </span>
    );
  if (p >= 50)
    return (
      <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
        Average
      </span>
    );
  return (
    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
      Needs Improvement
    </span>
  );
}

export default function CallReports() {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("All");

  useEffect(() => {
    async function fetchSheet() {
      try {
        const res = await fetch(SHEET_URL);
        const csv = await res.text();
        const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });
        const rows = parsed.data.map((r) => ({
          date: r["Date"],
          agent: r["Agent Name"],
          type: r["Call Type"],
          total: toNumber(r["Total Calls"]),
          answered: toNumber(r["Answered Calls"]),
          abandoned: toNumber(r["Abandoned Calls"]),
        }));
        setData(rows);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
    fetchSheet();
  }, []);

  if (loading) return <div className="p-6">Loading Google Sheet data...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error}</div>;

  const agentMap = {};
  const monthMap = {};
  const attendanceMap = {};

  data.forEach((r) => {
    if (!r.agent || !r.date) return;
    const month = getMonthName(r.date);
    const type = (r.type || "").toLowerCase();

    if (!agentMap[r.agent]) {
      agentMap[r.agent] = {
        agent: r.agent,
        inbound: 0,
        outbound: 0,
        totalCalls: 0,
        answered: 0,
        abandoned: 0,
        presentDays: new Set(),
      };
    }

    const a = agentMap[r.agent];
    if (type.includes("out") || type.includes("manual") || type.includes("dial"))
      a.outbound += r.total;
    else if (type.includes("in")) a.inbound += r.total;
    else a.inbound += r.total;

    a.totalCalls += r.total;
    a.answered += r.answered;
    a.abandoned += r.abandoned;
    a.presentDays.add(r.date);

    if (!monthMap[month])
      monthMap[month] = { month, total: 0, answered: 0, abandoned: 0 };
    monthMap[month].total += r.total;
    monthMap[month].answered += r.answered;
    monthMap[month].abandoned += r.abandoned;

    if (!attendanceMap[month]) attendanceMap[month] = {};
    if (!attendanceMap[month][r.agent])
      attendanceMap[month][r.agent] = new Set();
    attendanceMap[month][r.agent].add(r.date);
  });

  // Compute agents + performance
  let agents = Object.values(agentMap).map((a) => ({
    ...a,
    performance: a.totalCalls
      ? ((a.answered / a.totalCalls) * 100).toFixed(1)
      : 0,
    abandonedPercent: a.totalCalls
      ? ((a.abandoned / a.totalCalls) * 100).toFixed(1)
      : 0,
    attendance: a.presentDays.size,
  }));

// Sort agents by total calls (for rank)
agents.sort((a, b) => b.totalCalls - a.totalCalls);
agents = agents.map((a, i) => ({ ...a, rank: i + 1 }));


  const months = ["All", ...Object.keys(attendanceMap)];
  const filteredAgents =
    selectedMonth === "All"
      ? agents
      : agents.map((a) => ({
          ...a,
          attendance: attendanceMap[selectedMonth]?.[a.agent]?.size || 0,
        }));

  return (
    <div className="p-6 space-y-10 bg-white mt-14">
      <h1 className="text-2xl font-bold text-red-700">
        OZONETEL Call Reports
      </h1>

      <section>
        {/* Month Filter */}
        <div className="flex justify-end mb-4">
          <label className="mr-2 font-medium text-gray-700">
            Filter by Month:
          </label>
          <select
            className="border rounded px-2 py-1"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border rounded">
          <table className="min-w-full text-sm">
            <thead className="bg-red-700">
              <tr>
                <th className="p-2 text-center text-white">Rank</th>
                <th className="p-2 text-center text-white">Agent</th>
                <th className="p-2 text-center text-white">Inbound</th>
                <th className="p-2 text-center text-white">Outbound</th>
                <th className="p-2 text-center text-white">Total Calls</th>
                <th className="p-2 text-center text-white">Answered</th>
                <th className="p-2 text-center text-white">Abandoned</th>
                <th className="p-2 text-center text-white">Abandoned %</th>
                <th className="p-2 text-center text-white">Performance %</th>
                <th className="p-2 text-center text-white">Badge</th>
                <th className="p-2 text-center text-white">Days Present</th>
              </tr>
            </thead>
            <tbody>
              {filteredAgents.map((a) => (
                <tr key={a.agent} className="border-t hover:bg-gray-50 border border-zinc-300">
                  <td className="p-2 text-center font-bold text-indigo-600 border-r border-zinc-300">
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">
                      {a.rank}
                    </span>
                  </td>
                  <td className="p-2 text-center font-bold border-r border-zinc-300">{a.agent}</td>
                  <td className="p-2 text-center text-blue-600 border-r border-zinc-300">{a.inbound}</td>
                  <td className="p-2 text-center text-teal-600 border-r border-zinc-300">
                    {a.outbound}
                  </td>
                  <td className="p-2 text-center font-semibold border-r border-zinc-300">
                    {a.totalCalls}
                  </td>
                  <td className="p-2 text-center text-green-600 border-r border-zinc-300">
                    {a.answered}
                  </td>
                  <td className="p-2 text-center text-red-600 border-r border-zinc-300">
                    {a.abandoned}
                  </td>
                  <td className="p-2 text-center text-orange-500 border-r border-zinc-300">
                    {a.abandonedPercent}%
                  </td>
                  <td className="p-2 text-center text-indigo-600 border-r border-zinc-300">
                    {a.performance}%
                  </td>
                  <td className="p-2 text-center border-r border-zinc-300">
                    {getPerformanceBadge(a.performance)}
                  </td>
                  <td className="p-2 text-center border-r border-zinc-300">{a.attendance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bar Chart */}
        <div className="h-96 mt-14 mb-20">
          <h2 className="text-lg font-semibold text-center text-red-700 font-bold mb-4">
          Agent Calls Overview
          </h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={agents}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="agent" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="inbound" fill="#4F46E5" name="Inbound" />
              <Bar dataKey="outbound" fill="#10B981" name="Outbound" />
              <Bar dataKey="abandoned" fill="#F87171" name="Abandoned Calls" />
              <Bar dataKey="abandonedPercent" fill="#EF4444" name="Abandoned %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Agent Profile Cards */}
        <h2 className="text-lg font-semibold text-center text-red-700 font-bold mb-4">
          Agent Performance Overview
        </h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
          {filteredAgents.map((a) => (
            <div
              key={a.agent}
              className="relative border rounded-xl p-4 shadow-sm flex flex-col items-center bg-gray-50"
            >
              <div className="absolute top-2 right-2 flex flex-col items-center">
                <svg
                  width="70"
                  height="70"
                  viewBox="0 0 100 100"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon
                    points="50,5 61,35 95,35 67,55 78,90 50,70 22,90 33,55 5,35 39,35"
                    fill="#ff0000ff" // same as Tailwind bg-yellow-600
                    stroke="white"
                    strokeWidth="2"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))"
                  />
                  <text
                    x="50%"
                    y="58%"
                    textAnchor="middle"
                    fill="white"
                    fontSize="18"
                    fontWeight="bold"
                  >
                    #{a.rank}
                  </text>
                </svg>
                <span className="text-[10px] text-yellow-700 font-semibold mt-1">
                  Answered Calls
                </span>
              </div>


              {/* Profile Icon */}
              <div className="w-16 h-16 rounded-full bg-red-200 flex items-center justify-center text-2xl font-bold text-black mb-3">
                {a.agent[0]?.toUpperCase()}
              </div>

              <h3 className="font-bold text-red-600">{a.agent}</h3>

              {/* Performance Badge */}
              <div className="mt-2">{getPerformanceBadge(a.performance)}</div>

              {/* Answered Calls Progress */}
              <div className="w-full mt-4">
                <p className="text-xs text-gray-600">
                  Answered Calls ({a.answered})
                </p>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-1">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{
                      width: `${(a.answered / a.totalCalls) * 100 || 0}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Performance Progress */}
              <div className="w-full mt-4">
                <p className="text-xs text-gray-600">
                  Performance ({a.performance}%)
                </p>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-1">
                  <div
                    className="bg-indigo-500 h-3 rounded-full"
                    style={{ width: `${a.performance}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
