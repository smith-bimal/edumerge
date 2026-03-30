import { useState, useEffect } from "react";
import { applicantAPI, masterAPI } from "../services/api";
import { useNavigate } from "react-router";

const Applicants = () => {
  const [view, setView] = useState("list");
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  const initialForm = {
    firstName: "",
    lastName: "",
    gender: "",
    email: "",
    phone: "",
    dob: "",
    address: "",
    category: "",
    entryType: "",
    quotaType: "",
    qualifyingExam: "",
    marks: "",
    allotmentNumber: "",
    program: "",
    academicYear: "",
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [progRes, yearRes] = await Promise.all([
          masterAPI.getPrograms(),
          masterAPI.getAcademicYears(),
        ]);
        if (progRes.data && progRes.data.success)
          setPrograms(progRes.data.data);
        if (yearRes.data && yearRes.data.success)
          setAcademicYears(yearRes.data.data);
      } catch (err) {
        console.error("Failed to load master dropdowns", err);
      }
    };
    fetchMasterData();
  }, []);

  useEffect(() => {
    if (view === "list") {
      const fetchApplicants = async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await applicantAPI.getApplicants();
          if (res.data && res.data.success) {
            setDataList(res.data.data);
          } else {
            setDataList([]);
            setError(
              `Unexpected API construct: ${res.data?.message || res.data}`,
            );
          }
        } catch (err) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to fetch applicants",
          );
        } finally {
          setLoading(false);
        }
      };
      fetchApplicants();
    }
  }, [view]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await applicantAPI.createApplicant(formData);
      alert("Applicant Registered Successfully!");
      setFormData(initialForm);
      setView("list");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to execute registry mappings.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isAllotmentRequired = ["KCET", "COMEDK"].includes(formData.quotaType);

  const filteredList = dataList.filter((app) => {
    const searchString = searchQuery.toLowerCase();
    const appNoMatch = (app.applicationNumber || "").toLowerCase().includes(searchString);
    const firstNameMatch = (app.firstName || "").toLowerCase().includes(searchString);
    const lastNameMatch = (app.lastName || "").toLowerCase().includes(searchString);
    
    const matchesSearch = appNoMatch || firstNameMatch || lastNameMatch;
    const matchesStatus = statusFilter ? app.status === statusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  if (view === "form") {
    return (
      <div className="w-full">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
            <i className="ri-user-add-line text-blue-600 mr-2"></i> New
            Applicant Registration
          </h1>
          <button
            type="button"
            onClick={() => {
              setView("list");
              setError(null);
            }}
            className="text-gray-600 border border-gray-300 px-4 py-2 rounded-lg shadow-sm bg-white hover:bg-gray-50 font-medium transition-colors"
          >
            <i className="ri-arrow-left-line mr-1"></i> Back to List
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 p-4 mb-6 rounded-lg text-sm text-red-700 font-medium flex items-center shadow-sm">
            <i className="ri-error-warning-fill mr-2 text-lg"></i> Validation
            Error: {error}
          </div>
        )}

        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6">
          <form className="space-y-8" onSubmit={handleSubmit}>
            {/* Personal Group */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2 mb-4">
                <i className="ri-user-smile-line mr-2 text-blue-500"></i>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) =>
                      handleInputChange("firstName", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) =>
                      handleInputChange("lastName", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender *
                  </label>
                  <select
                    required
                    value={formData.gender}
                    onChange={(e) =>
                      handleInputChange("gender", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dob}
                    onChange={(e) => handleInputChange("dob", e.target.value)}
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mailing Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      handleInputChange("address", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Academic Group */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2 mb-4 mt-8">
                <i className="ri-book-read-line mr-2 text-emerald-500"></i>
                Academic & Entry Setup
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Program Target *
                  </label>
                  <select
                    required
                    value={formData.program}
                    onChange={(e) =>
                      handleInputChange("program", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select Program --</option>
                    {programs.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Academic Year *
                  </label>
                  <select
                    required
                    value={formData.academicYear}
                    onChange={(e) =>
                      handleInputChange("academicYear", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Student Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) =>
                      handleInputChange("category", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select --</option>
                    <option value="GM">GM</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="OBC">OBC</option>
                    <option value="EWS">EWS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Entry Flow *
                  </label>
                  <select
                    required
                    value={formData.entryType}
                    onChange={(e) =>
                      handleInputChange("entryType", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select Mode --</option>
                    <option value="Regular">Regular</option>
                    <option value="Lateral">Lateral</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admission Quota *
                  </label>
                  <select
                    required
                    value={formData.quotaType}
                    onChange={(e) =>
                      handleInputChange("quotaType", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select Quota --</option>
                    <option value="KCET">KCET</option>
                    <option value="COMEDK">COMEDK</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Allotment No.{" "}
                    {isAllotmentRequired && (
                      <span className="text-rose-500">*</span>
                    )}
                  </label>
                  <input
                    type="text"
                    required={isAllotmentRequired}
                    value={formData.allotmentNumber}
                    onChange={(e) =>
                      handleInputChange("allotmentNumber", e.target.value)
                    }
                    className={`w-full border p-2 text-sm rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors ${isAllotmentRequired && !formData.allotmentNumber ? "border-amber-400 bg-amber-50 outline-amber-400" : "border-gray-300"}`}
                    placeholder={
                      isAllotmentRequired
                        ? "Mandatory for Govt. Quotas"
                        : "Optional"
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Exam Type
                  </label>
                  <input
                    type="text"
                    value={formData.qualifyingExam}
                    onChange={(e) =>
                      handleInputChange("qualifyingExam", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g. CBSE 12th"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Score / Rank
                  </label>
                  <input
                    type="text"
                    value={formData.marks}
                    onChange={(e) => handleInputChange("marks", e.target.value)}
                    className="w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g. 85%"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                disabled={loading}
                type="submit"
                className="bg-blue-600 border px-8 py-2.5 rounded-lg shadow-sm font-semibold text-white hover:bg-blue-700 transition-colors inline-flex items-center disabled:opacity-60 disabled:cursor-not-allowed text-sm"
              >
                {loading ? (
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                ) : (
                  <i className="ri-save-3-line mr-2"></i>
                )}
                Register Applicant
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
          <i className="ri-team-line text-blue-600 mr-2"></i> Applicants Data
        </h1>
        <button
          onClick={() => {
            setView("form");
            setError(null);
          }}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg shadow-sm text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center"
        >
          <i className="ri-add-circle-fill mr-2"></i> Register New
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 mb-6 rounded-lg text-sm text-red-700 font-medium flex items-center shadow-sm">
          <i className="ri-error-warning-fill mr-2 text-lg"></i> Loading Error:{" "}
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex gap-4 bg-gray-50/80 items-center justify-between">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search Application No. or Name..."
              className="border p-2 rounded-md text-sm w-64 border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select 
              className="border p-2 rounded-md text-sm border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-600 font-medium"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status Configurations</option>
              <option value="Applied">Only Applied</option>
              <option value="Seat_Allocated">Seat Allocated</option>
              <option value="Confirmed">Admissions Confirmed</option>
            </select>
          </div>
          <span className="text-sm font-medium text-gray-500 px-3 py-1 bg-white border border-gray-200 rounded-full shadow-sm">
            <i className="ri-database-2-line mr-1 text-blue-500"></i>
            {filteredList.length} total records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Application ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Applicant Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Target Program
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Current Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    <i className="ri-loader-4-line animate-spin text-3xl text-blue-600 mb-3 block"></i>
                    Resolving active applicant mappings...
                  </td>
                </tr>
              ) : filteredList.length > 0 ? (
                filteredList.map((app) => (
                  <tr
                    key={app._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold tracking-wide border-l-[3px] border-blue-500">
                      {app.applicationNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                      {app.firstName} {app.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                        {app.program?.code || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded ${
                          app.status === "Applied"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : app.status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : "bg-blue-100 text-blue-800 border border-blue-200"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => navigate(`/admissions?appId=${app._id}`)}
                        className="text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-600 px-4 py-1.5 rounded-md inline-flex items-center transition-colors shadow-sm"
                      >
                        Inspect Flow
                        <i className="ri-arrow-right-s-line ml-3"></i>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-8 inline-block max-w-sm">
                      <i className="ri-folder-user-line text-4xl text-gray-400 mb-2 block"></i>
                      {error
                        ? "Network constraint blocked payload."
                        : "No applicant registries injected into the system yet."}
                    </div>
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

export default Applicants;
