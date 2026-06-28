import Layout from "@/components/Layout";
import { useProductionEfficiencyReport, useUser } from "@/hooks/use-backend";
import { useState } from "react";

export default function ProductionEfficiencyReportPage() {
  const { data: user } = useUser();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const allowedRoles = ["admin", "production", "accountant"];
  const canAccess = user && allowedRoles.includes(user.role);

  const { data: report, isLoading } = useProductionEfficiencyReport(
    submitted ? startDate : "",
    submitted ? endDate : "",
  );

  if (!canAccess) {
    return (
      <Layout>
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="mt-2 text-gray-600">
            Only Admin, Production, and Accountant roles can view this report.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">
          Production Efficiency Report
        </h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label
                htmlFor="start-date"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Start Date
              </label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label
                htmlFor="end-date"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                End Date
              </label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border rounded-md px-3 py-2"
              />
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={!startDate || !endDate}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              Generate Report
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
            <p className="mt-2 text-gray-600">Loading report...</p>
          </div>
        )}

        {report?.entries && report.entries.length > 0 && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Units Completed
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {report.entries.map((entry) => (
                  <tr key={entry.date}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Number(entry.unitsCompleted)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-6 py-4 bg-gray-50 border-t">
              <p className="text-sm font-medium text-gray-700">
                Total Units: {Number(report.totalUnits)}
              </p>
            </div>
          </div>
        )}

        {submitted &&
          !isLoading &&
          (!report || !report.entries || report.entries.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              No data available for the selected date range.
            </div>
          )}
      </div>
    </Layout>
  );
}
