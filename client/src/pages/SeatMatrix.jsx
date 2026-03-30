import { useState, useEffect } from "react";
import { masterAPI, seatMatrixAPI } from "../services/api";

const SeatMatrix = () => {
  const [quotas, setQuotas] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [matrices, setMatrices] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    programId: "",
    academicYearId: "",
    totalIntake: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [progRes, yearRes, matrixRes] = await Promise.all([
        masterAPI.getPrograms(),
        masterAPI.getAcademicYears(),
        seatMatrixAPI.getMatrices(),
      ]);

      if (progRes.data && progRes.data.success) setPrograms(progRes.data.data);
      if (yearRes.data && yearRes.data.success)
        setAcademicYears(yearRes.data.data);
      if (matrixRes.data && matrixRes.data.success)
      setMatrices(matrixRes.data.data);
      console.log(matrixRes.data.data);
    } catch (err) {
      console.log(err);
      setError("Failed to load configs from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProgramChange = (e) => {
    const pId = e.target.value;
    const selectedProg = programs.find((p) => p._id === pId);
    setFormData({
      ...formData,
      programId: pId,
      totalIntake: selectedProg ? selectedProg.totalIntake : 0,
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      await seatMatrixAPI.createMatrix({
        programId: formData.programId,
        academicYearId: formData.academicYearId,
        totalIntake: formData.totalIntake,
        quotas: quotas,
      });
      alert(
        "Seat Matrix Configuration logically mapped and synced successfully!",
      );
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to save configuration",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this matrix configuration?")) return;
    try {
      await seatMatrixAPI.deleteMatrix(id);
      fetchData();
    } catch (err) {
      console.log(err);
      setError("Failed to delete matrix");
    }
  };

  const totalAllocated = quotas.reduce(
    (sum, q) => sum + (parseInt(q.totalSeats) || 0),
    0,
  );
  const isAllocationValid =
    totalAllocated === formData.totalIntake &&
    formData.totalIntake > 0 &&
    formData.programId &&
    formData.academicYearId;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
          <i className="ri-layout-grid-line text-blue-600 mr-2"></i> Seat Matrix
          Setup
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 mb-6 rounded-lg text-sm text-red-700 font-medium flex items-center">
          <i className="ri-error-warning-fill mr-2 text-lg"></i> Error: {error}
        </div>
      )}

      {/* Editor Block */}
      <div className="bg-white shadow rounded-lg p-6 mb-8 border border-gray-100">
        <h2 className="text-lg font-medium text-gray-900 mb-6 border-b pb-2">
          Configure Program Map
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Program
            </label>
            <select
              className="mt-1 block w-full border-gray-300 border p-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
              value={formData.programId}
              onChange={handleProgramChange}
            >
              <option value="">-- Select Program --</option>
              {programs.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Academic Year
            </label>
            <select
              className="mt-1 block w-full border-gray-300 border p-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
              value={formData.academicYearId}
              onChange={(e) =>
                setFormData({ ...formData, academicYearId: e.target.value })
              }
            >
              <option value="">-- Select Year --</option>
              {academicYears.map((y) => (
                <option key={y._id} value={y._id}>
                  {y.year}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center">
              Total Program Intake{" "}
              <i className="ri-lock-2-line ml-1 text-gray-400"></i>
            </label>
            <input
              type="number"
              value={formData.totalIntake}
              disabled
              className="mt-1 block w-full bg-gray-100/70 border-gray-200 border p-2 rounded-md shadow-sm text-sm cursor-not-allowed text-gray-500 font-medium"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          {/* Summary Bar */}
          <div className="flex justify-between items-center mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h3 className="text-base font-medium text-slate-800 flex items-center">
              <i className="ri-pie-chart-2-line mr-2 text-blue-500"></i> Quota
              Sub-distribution
            </h3>
            <div className="text-sm">
              Allocated:{" "}
              <span
                className={`font-bold ml-1 px-2 py-0.5 rounded ${
                  totalAllocated === formData.totalIntake
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {totalAllocated}
              </span>
              <span className="text-gray-400 font-bold mx-1">/</span>
              <span className="text-gray-700 font-bold">
                {formData.totalIntake}
              </span>
            </div>
          </div>

          {/* Quota Rows */}
          <div className="space-y-4">
            {quotas.map((quota, idx) => (
              <div
                key={quota.id}
                className="flex items-end gap-4 p-3 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
              >
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    Quota Standard
                  </label>
                  <select
                    value={quota.name}
                    onChange={(e) => {
                      const newQuotas = [...quotas];
                      newQuotas[idx].name = e.target.value;
                      setQuotas(newQuotas);
                    }}
                    className="block w-full border-gray-300 border p-2 rounded-md text-sm font-medium focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="KCET">KCET</option>
                    <option value="COMEDK">COMEDK</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    Assigned Seats
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={quota.totalSeats}
                    onChange={(e) => {
                      const newQuotas = [...quotas];
                      newQuotas[idx].totalSeats = e.target.value;
                      setQuotas(newQuotas);
                    }}
                    className="block w-full border-gray-300 border p-2 rounded-md text-sm font-bold focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setQuotas(quotas.filter((q) => q.id !== quota.id))
                  }
                  className="bg-white text-gray-400 hover:text-rose-600 px-3 py-2 rounded-md border border-gray-200 hover:border-rose-200 hover:bg-rose-50 transition-colors"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <button
              type="button"
              className="text-blue-600 font-medium text-sm hover:text-blue-800 bg-blue-50 px-4 py-2 rounded border border-blue-100 transition-colors"
              onClick={() =>
                setQuotas([
                  ...quotas,
                  { id: Date.now(), name: "Management", totalSeats: 0 },
                ])
              }
            >
              <i className="ri-add-line mr-1"></i> Add Quota Sub-group
            </button>
          </div>
        </div>

        <div className="mt-8 flex justify-end items-center">
          {totalAllocated !== formData.totalIntake &&
            formData.totalIntake > 0 && (
              <span className="text-sm text-rose-500 mr-4 font-medium flex items-center animate-pulse">
                <i className="ri-alert-line mr-1"></i> Sum mismatch natively
                blocking save
              </span>
            )}
          <button
            onClick={handleSave}
            disabled={loading || !isAllocationValid}
            className="bg-blue-600 border border-transparent rounded-lg shadow-sm py-2 px-6 inline-flex justify-center items-center text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <i className="ri-loader-4-line animate-spin mr-2"></i>
            ) : (
              <i className="ri-save-3-line mr-2"></i>
            )}
            Sync to Matrix Constraints
          </button>
        </div>
      </div>

      {/* Existing Maps Table */}
      <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-12 flex items-center">
        <i className="ri-table-view text-blue-600 mr-2"></i> Active
        Configuration Maps
      </h2>
      <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Program
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Academic Year
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Total Intake
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Nested Quotas
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {matrices.length > 0 ? (
                matrices.map((matrix) => (
                  <tr
                    key={matrix._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs mr-3">
                          {matrix.program?.code ? matrix.program.code.substring(0, 2).toUpperCase() : "NA"}
                        </div>
                        <span className="truncate max-w-[200px]" title={matrix.program?.name || "Unknown"}>
                          {matrix.program?.name || "Unknown"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {matrix.academicYear?.year || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-bold text-slate-700">
                      {matrix.totalIntake}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex flex-wrap gap-2">
                        {matrix.quotas.map((q) => (
                          <span
                            key={q._id || q.name}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200"
                          >
                            {q.name}: {q.totalSeats}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => handleDelete(matrix._id)}
                        className="text-rose-600 hover:text-rose-800 transition-colors bg-rose-50 px-3 py-1 rounded inline-flex items-center font-medium"
                      >
                        <i className="ri-delete-bin-line mr-1"></i> Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <i className="ri-inbox-archive-line text-3xl mb-2 block text-slate-300"></i>
                    No Seat Matrices have been mapped for any explicit program
                    yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SeatMatrix;
