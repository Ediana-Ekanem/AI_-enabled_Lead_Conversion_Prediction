import React, { useState, useMemo } from "react";
import leadsData from "./data/data.json";
import { FaChartLine, FaUsers, FaCogs } from "react-icons/fa"; // icons for sidebar

export default function Dashboard() {
  const [leads, setLeads] = useState(() =>
    leadsData.map((lead) => {
      const predicted =
        0.3 +
        0.4 * Number(lead.Existing_Customer) +
        0.2 * (Number(lead.Annual_Revenue_Millions) / 100000) +
        0.1 * (Number(lead.Company_Size_Employees) / 10000);
      const score = Math.min(Math.round(predicted * 100), 100);
      return { ...lead, Predicted_Conversion: predicted, Prioritization_Score: score };
    })
  );

  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [priorityField, setPriorityField] = useState("prioritizationScore");
  const [selectedPriority, setSelectedPriority] = useState("All");

  const totalLeads = leads.length;
  const conversions = leads.filter((l) => l.Converted === "1").length;
  const totalRevenue = leads.reduce(
    (sum, l) => sum + Number(l.Annual_Revenue_Millions || 0),
    0
  );

  const prioritizeLeads = () => {
    setIsPrioritizing(true);
    setTimeout(() => {
      const sorted = [...leads].sort((a, b) => {
        switch (priorityField) {
          case "existingCustomer":
            return Number(b.Existing_Customer) - Number(a.Existing_Customer);
          case "revenue":
            return Number(b.Annual_Revenue_Millions) - Number(a.Annual_Revenue_Millions);
          case "companySize":
            return Number(b.Company_Size_Employees) - Number(a.Company_Size_Employees);
          default:
            return Number(b.Prioritization_Score) - Number(a.Prioritization_Score);
        }
      });
      setLeads(sorted);
      setIsPrioritizing(false);
      setSelectedPriority("All");
    }, 400);
  };

  const priorityDistribution = useMemo(() => {
    const high = leads.filter((l) => l.Prioritization_Score >= 70).length;
    const medium = leads.filter(
      (l) => l.Prioritization_Score >= 40 && l.Prioritization_Score < 70
    ).length;
    const low = leads.filter((l) => l.Prioritization_Score < 40).length;
    return { high, medium, low };
  }, [leads]);

  const maxCount = Math.max(
    priorityDistribution.high,
    priorityDistribution.medium,
    priorityDistribution.low
  );

  const filteredLeads = useMemo(() => {
    if (selectedPriority === "All") return leads;
    if (selectedPriority === "High")
      return leads.filter((l) => l.Prioritization_Score >= 70);
    if (selectedPriority === "Medium")
      return leads.filter((l) => l.Prioritization_Score >= 40 && l.Prioritization_Score < 70);
    if (selectedPriority === "Low")
      return leads.filter((l) => l.Prioritization_Score < 40);
    return leads;
  }, [leads, selectedPriority]);

  return (
    <div className="min-h-screen flex bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white flex flex-col p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-8 text-yellow-400">LeadVision AI</h2>
        <nav className="flex flex-col gap-4 text-lg">
          <a className="flex items-center gap-2 hover:bg-blue-800 p-2 rounded">
            <FaChartLine /> Dashboard
          </a>
          <a className="flex items-center gap-2 hover:bg-blue-800 p-2 rounded">
            <FaUsers /> Leads
          </a>
          <a className="flex items-center gap-2 hover:bg-blue-800 p-2 rounded">
            <FaCogs /> Analytics
          </a>
          <a className="flex items-center gap-2 hover:bg-blue-800 p-2 rounded">
            <FaCogs /> Settings
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={priorityField}
              onChange={(e) => setPriorityField(e.target.value)}
              className="px-3 py-2 border rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="prioritizationScore">Prioritization Score</option>
              <option value="existingCustomer">Previous Customer</option>
              <option value="revenue">Revenue (USD)</option>
              <option value="companySize">Company Size</option>
            </select>

            <button
              onClick={prioritizeLeads}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow"
            >
              Prioritize
            </button>

            <button
              onClick={() => {
                const sorted = [...leads].sort(
                  (a, b) => Number(b.Predicted_Conversion) - Number(a.Predicted_Conversion)
                );
                setLeads(sorted);
                setSelectedPriority("All");
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow"
            >
              Sort by Predicted Conversion
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition">
            <h2 className="text-gray-400 text-sm">Total Leads</h2>
            <p className="text-2xl font-bold mt-2">{totalLeads}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition">
            <h2 className="text-gray-400 text-sm">Conversions</h2>
            <p className="text-2xl font-bold mt-2">{conversions}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition">
            <h2 className="text-gray-400 text-sm">Total Pipeline Revenue ($M)</h2>
            <p className="text-2xl font-bold mt-2">
              ${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white p-6 rounded-xl shadow mb-8">
          <h2 className="text-xl font-bold mb-4">Lead Priority Distribution</h2>

          <div className="space-y-4">
            {["High", "Medium", "Low"].map((level) => {
              const count = priorityDistribution[level.toLowerCase()];
              return (
                <div
                  key={level}
                  className="flex items-center gap-4 cursor-pointer"
                  onClick={() => setSelectedPriority(level)}
                >
                  <span
                    className={`w-16 font-medium ${
                      level === "High"
                        ? "text-red-600"
                        : level === "Medium"
                        ? "text-yellow-600"
                        : "text-green-600"
                    }`}
                  >
                    {level}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        level === "High"
                          ? "bg-red-500"
                          : level === "Medium"
                          ? "bg-yellow-400"
                          : "bg-green-500"
                      }`}
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-semibold">{count}</span>
                </div>
              );
            })}
          </div>
          {selectedPriority !== "All" && (
            <p className="mt-2 text-sm text-gray-500">
              Showing <strong>{selectedPriority}</strong> priority leads only.
            </p>
          )}
        </div>

        {/* Lead Table */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold mb-4">Recent Leads</h2>

          {isPrioritizing && (
            <p className="text-yellow-600 font-medium mb-2 animate-pulse">
              Applying prioritization...
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="p-3 border-b">Lead #</th>
                  <th className="p-3 border-b">Source</th>
                  <th className="p-3 border-b">Customer Type</th>
                  <th className="p-3 border-b">Company Revenue ($M)</th>
                  <th className="p-3 border-b">Company Size</th>
                  <th className="p-3 border-b">Existing Customer</th>
                  <th className="p-3 border-b">Predicted Conversion %</th>
                  <th className="p-3 border-b">Location</th>
                  <th className="p-3 border-b">Product</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, index) => (
                  <tr
                    key={lead.Lead_Number}
                    className={`transition-all duration-300 ${
                      index < 3
                        ? "bg-blue-50 border-l-4 border-blue-500"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="p-3 border-b">{lead.Lead_Number}</td>
                    <td className="p-3 border-b">{lead.Lead_Source}</td>
                    <td className="p-3 border-b">{lead.Customer_Type}</td>
                    <td className="p-3 border-b">
                      {Number(lead.Annual_Revenue_Millions).toLocaleString()}
                    </td>
                    <td className="p-3 border-b">{lead.Company_Size_Employees}</td>
                    <td className="p-3 border-b font-semibold">
                      {lead.Existing_Customer === "1" ? "Yes" : "No"}
                    </td>
                    <td
                      className={`p-3 border-b font-semibold ${
                        lead.Predicted_Conversion > 0.7
                          ? "text-green-600"
                          : lead.Predicted_Conversion > 0.4
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {(lead.Predicted_Conversion * 100).toFixed(1)}%
                    </td>
                    <td className="p-3 border-b">{lead.Geographic_Location}</td>
                    <td className="p-3 border-b">{lead.Product_Category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
