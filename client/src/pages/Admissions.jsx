import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { admissionAPI, applicantAPI, seatMatrixAPI } from "../services/api";

const Admissions = () => {
    const [searchParams] = useSearchParams();
    const rawAppId = searchParams.get("appId");

    const [applicants, setApplicants] = useState([]);
    const [selectedAppId, setSelectedAppId] = useState(rawAppId || "");
    const [applicantFlow, setApplicantFlow] = useState(null);

    const [availability, setAvailability] = useState([]);
    const [admissionMeta, setAdmissionMeta] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const role = localStorage.getItem("role");

    useEffect(() => {
        const fetchApplicants = async () => {
            setLoading(true);
            try {
                const res = await applicantAPI.getApplicants();
                if (Array.isArray(res.data.data)) {
                    const filterable = res.data.data.filter(
                        (a) => a.status !== "Confirmed",
                    );
                    setApplicants(filterable);
                }
            } catch (err) {
                setError(err.message || "Failed to fetch tracking lists");
            } finally {
                setLoading(false);
            }
        };
        fetchApplicants();
    }, []);

    useEffect(() => {
        if (!selectedAppId) {
            setApplicantFlow(null);
            setAvailability([]);
            setAdmissionMeta(null);
            return;
        }

        const resolveContext = async () => {
            setLoading(true);
            setError(null);
            try {
                const appRes = await applicantAPI.getApplicantById(selectedAppId);
                const appData = appRes.data.data;
                setApplicantFlow(appData);

                if (appData.status === "Applied") {
                    const matrixRes = await seatMatrixAPI.getAvailability(
                        appData.program._id,
                        appData.academicYear._id,
                    );
                    setAvailability(matrixRes.data.data || []);
                }

                if (appData.status === "Seat_Allocated") {
                    try {
                        const metaRes =
                            await admissionAPI.getAdmissionByApplicant(selectedAppId);
                        setAdmissionMeta(metaRes.data.data);
                    } catch (e) {
                        console.error("Failed to fetch admission meta", e);
                    }
                }
            } catch (err) {
                setError(err.response?.data?.message || err.message);
            } finally {
                setLoading(false);
            }
        };
        resolveContext();
    }, [selectedAppId]);

    const handleDocumentToggle = async (docObj) => {
        const newStatus = docObj.status === "Verified" ? "Pending" : "Verified";
        const payload = {
            documents: [{ name: docObj.name, status: newStatus }],
        };

        try {
            await applicantAPI.updateDocuments(selectedAppId, payload);
            setApplicantFlow((prev) => ({
                ...prev,
                documents: prev.documents.map((d) =>
                    d.name === docObj.name ? { ...d, status: newStatus } : d,
                ),
            }));
        } catch (err) {
            console.log(err);
            alert("Failed to execute Document mapping updates");
        }
    };

    const handleAllocate = async () => {
        if (!applicantFlow) return;
        setLoading(true);
        setError(null);
        try {
            const isGovt = ["KCET", "COMEDK"].includes(applicantFlow.quotaType);
            const actionTrigger = isGovt
                ? admissionAPI.allocateGovt
                : admissionAPI.allocateMgmt;

            const res = await actionTrigger({ applicantId: selectedAppId });
            console.log(res);
            alert("Seat Atomically Locked and Guaranteed!");

            setApplicantFlow((prev) => ({ ...prev, status: "Seat_Allocated" }));
            setAdmissionMeta(res.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Seat Allocation execution strictly rejected",
            );
        } finally {
            setLoading(false);
        }
    };

    const updateFee = async (e) => {
        const val = e.target.value;
        try {
            await admissionAPI.updateFee(selectedAppId, { feeStatus: val });
            setAdmissionMeta((prev) => ({ ...prev, feeStatus: val }));
        } catch (err) {
            console.log(err);
            alert("Failed updating fee tracker");
        }
    };

    const handleConfirm = async () => {
        setLoading(true);
        setError(null);
        try {
            await admissionAPI.confirmAdmission(selectedAppId);
            alert("Admission Completely Secured!");
            setApplicantFlow((prev) => ({ ...prev, status: "Confirmed" }));
            setApplicants((prev) => prev.filter((a) => a._id !== selectedAppId));
            setSelectedAppId("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Confirmation Logic rejected",
            );
        } finally {
            setLoading(false);
        }
    };

    let matchingQuotaConfig = null;
    if (applicantFlow && applicantFlow.status === "Applied") {
        matchingQuotaConfig = availability.find(
            (a) => a.name === applicantFlow.quotaType,
        );
    }

    const documentsClear = applicantFlow?.documents.every(
        (d) => d.status === "Verified",
    );
    const feeClear =
        admissionMeta?.feeStatus === "Paid" ||
        admissionMeta?.feeStatus === "Completed";

    return (
        <div className="w-full h-full pb-12">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                    <i className="ri-pass-valid-line text-blue-600 mr-2"></i> Admissions
                    Workspace
                </h1>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-100 p-4 mb-6 rounded-lg text-sm text-red-700 font-medium flex items-center shadow-sm">
                    <i className="ri-error-warning-fill mr-2 text-lg"></i> Framework
                    Notice: {error}
                </div>
            )}

            <div className="bg-white p-5 border shadow-sm rounded-xl mb-6">
                <label className="block text-sm font-semibold text-gray-700 tracking-wide uppercase mb-3">
                    <i className="ri-user-search-line mr-1 text-slate-500"></i> Active
                    Pipeline Selection
                </label>
                <select
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="w-full border p-3 rounded-md text-sm font-medium border-gray-300 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 shadow-sm"
                >
                    <option value="">
                        -- Dropdown to configure an Applicant Queue --
                    </option>
                    {applicants.map((app) => (
                        <option key={app._id} value={app._id}>
                            [{app.applicationNumber}] - {app.firstName} {app.lastName} -{" "}
                            {app.program?.code} ({app.status})
                        </option>
                    ))}
                </select>
            </div>

            {loading && !applicantFlow && (
                <div className="py-12 text-center text-sm text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
                    <i className="ri-loader-4-line animate-spin text-3xl text-blue-600 mb-3 block"></i>
                    Compiling pipeline schemas...
                </div>
            )}

            {applicantFlow && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4">
                                <span
                                    className={`px-3 py-1 text-xs font-bold rounded-full ${applicantFlow.status === "Applied"
                                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                                            : applicantFlow.status === "Seat_Allocated"
                                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                                : "bg-emerald-100 text-emerald-800"
                                        }`}
                                >
                                    {applicantFlow.status.toUpperCase()}
                                </span>
                            </div>
                            <div className="flex gap-4 items-center border-b pb-4 mb-4">
                                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg h-14 w-14 flex items-center justify-center text-white font-bold text-xl shadow-inner">
                                    {applicantFlow.firstName.charAt(0)}
                                    {applicantFlow.lastName.charAt(0)}
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        {applicantFlow.firstName} {applicantFlow.lastName}
                                    </h2>
                                    <p className="text-sm font-medium text-gray-500">
                                        {applicantFlow.applicationNumber}
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="bg-gray-50 p-2.5 rounded border border-gray-100">
                                    <span className="block text-xs text-gray-400 font-semibold mb-0.5">
                                        TARGET PROGRAM
                                    </span>
                                    <span className="font-bold text-gray-700">
                                        {applicantFlow.program?.name}
                                    </span>
                                </div>
                                <div className="bg-gray-50 p-2.5 rounded border border-gray-100">
                                    <span className="block text-xs text-gray-400 font-semibold mb-0.5">
                                        ENTRY QUOTA
                                    </span>
                                    <span className="font-bold text-gray-700">
                                        {applicantFlow.quotaType}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Document Checklist Array */}
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                            <h3 className="font-bold text-gray-900 flex justify-between items-center mb-4">
                                <span className="flex items-center">
                                    <i className="ri-folder-shield-2-line text-blue-500 mr-2 text-lg"></i>{" "}
                                    Schema Document Flags
                                </span>

                                {documentsClear ? (
                                    <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded text-xs font-bold border border-emerald-100">
                                        <i className="ri-check-double-line"></i> Fully Valid
                                    </span>
                                ) : (
                                    <span className="bg-amber-50 text-amber-600 px-2 py-1 rounded text-xs font-bold border border-amber-100">
                                        <i className="ri-alert-line"></i> Pending Verification
                                    </span>
                                )}
                            </h3>

                            <div className="space-y-2">
                                {applicantFlow.documents.map((doc, idx) => (
                                    <label
                                        key={idx}
                                        className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer select-none group focus-within:ring-2 focus-within:ring-blue-500
                                ${doc.status === "Verified" ? "bg-emerald-50 border-emerald-200" : "bg-white border-gray-200 hover:bg-gray-50"}
                            `}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={doc.status === "Verified"}
                                            onChange={() => handleDocumentToggle(doc)}
                                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 bg-white"
                                        />
                                        <span
                                            className={`font-medium text-sm flex-1 ${doc.status === "Verified" ? "text-emerald-800" : "text-gray-700"}`}
                                        >
                                            {doc.name}
                                        </span>
                                        {doc.status === "Verified" ? (
                                            <i className="ri-checkbox-circle-fill text-emerald-500 text-lg"></i>
                                        ) : (
                                            <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 text-gray-500 rounded border">
                                                Missing
                                            </span>
                                        )}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {applicantFlow.status === "Applied" && (
                            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 border-l-4 border-l-blue-500">
                                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                                    <i className="ri-building-4-line mr-2 text-blue-500 text-lg"></i>{" "}
                                    Quota Allocation Control
                                </h3>

                                {matchingQuotaConfig ? (
                                    <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-4">
                                        <div className="flex justify-between items-center text-sm font-semibold mb-2">
                                            <span className="text-slate-600 font-bold uppercase tracking-wide text-xs">
                                                Available {applicantFlow.quotaType} Seats
                                            </span>
                                            <span className="text-blue-700 text-lg">
                                                {matchingQuotaConfig.remaining} /{" "}
                                                {matchingQuotaConfig.total}
                                            </span>
                                        </div>
                                        <div className="w-full bg-blue-100 rounded-full h-2.5 mb-2 overflow-hidden shadow-inner">
                                            <div
                                                className="bg-blue-500 h-2.5 rounded-full"
                                                style={{
                                                    width: `${(matchingQuotaConfig.filled / matchingQuotaConfig.total) * 100}%`,
                                                }}
                                            ></div>
                                        </div>

                                        {matchingQuotaConfig.filled >= matchingQuotaConfig.total ? (
                                            <p className="text-xs text-rose-600 font-bold mt-3 bg-rose-50 p-2 rounded border border-rose-100">
                                                <i className="ri-error-warning-fill mr-1"></i> Quota
                                                Limit Exhausted. Cannot Overbook.
                                            </p>
                                        ) : null}
                                    </div>
                                ) : (
                                    <div className="text-amber-600 bg-amber-50 p-3 rounded text-sm mb-4 border border-amber-100 font-medium">
                                        Loading availability... (Or SeatMatrix unregistered for
                                        current params)
                                    </div>
                                )}

                                {role === "admission_officer" && (
                                    <button
                                        disabled={
                                            loading ||
                                            !matchingQuotaConfig ||
                                            matchingQuotaConfig.filled >= matchingQuotaConfig.total
                                        }
                                        onClick={handleAllocate}
                                        className="w-full bg-blue-600 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition-all flex items-center justify-center transform active:scale-[0.99]"
                                    >
                                        {loading ? (
                                            <i className="ri-loader-line animate-spin text-xl mr-2"></i>
                                        ) : (
                                            <i className="ri-lock-star-line text-xl mr-2"></i>
                                        )}
                                        Lock & Allocate Seat
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Fee & Confirmation Interface (Show if pre checks completed) */}
                        {applicantFlow.status === "Seat_Allocated" && admissionMeta && (
                            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
                                <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500 left-0"></div>

                                <h3 className="font-bold text-gray-900 mb-6 flex items-center">
                                    <i className="ri-verified-badge-line mr-2 text-emerald-500 text-xl"></i>{" "}
                                    Final Confirmation Handshake
                                </h3>

                                <div className="mb-6 bg-slate-50 p-4 border rounded-lg">
                                    <div className="flex justify-between text-sm mb-3 items-center">
                                        <span className="font-semibold text-gray-600">
                                            Generated Admission ID:
                                        </span>
                                        <span className="font-bold tracking-wide bg-blue-100 text-blue-800 px-2.5 py-1 rounded shadow-sm">
                                            {admissionMeta.admissionNumber}
                                        </span>
                                    </div>

                                    <label className="block text-sm font-semibold text-gray-700 tracking-wide mb-2 mt-4 mt-6border-t pt-4 border-gray-200">
                                        Financial Processing Tracker
                                    </label>
                                    <select
                                        className="w-full border p-2.5 rounded-md text-sm font-medium border-gray-300 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        value={admissionMeta.feeStatus}
                                        onChange={updateFee}
                                        disabled={role !== "admission_officer"}
                                    >
                                        <option value="Pending">Pending Overdue</option>
                                        <option value="Paid">Payment Cleared Logically</option>
                                    </select>
                                </div>

                                {role !== "admission_officer" ? (
                                    <p>You are not authorized to perform this action</p>
                                ) : (
                                    <>
                                        <div className="mb-6 space-y-2">
                                            {!documentsClear && (
                                                <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2 rounded border border-rose-100 flex items-center">
                                                    <i className="ri-error-warning-fill text-lg mr-2"></i>{" "}
                                                    Resolve all files first
                                                </p>
                                            )}
                                            {!feeClear && (
                                                <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2 rounded border border-rose-100 flex items-center">
                                                    <i className="ri-error-warning-fill text-lg mr-2"></i>{" "}
                                                    Complete the fee payment first
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            disabled={loading || !documentsClear || !feeClear}
                                            onClick={handleConfirm}
                                            className={`w-full font-bold py-3.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center transform active:scale-[0.99] group mt-auto
                                    ${documentsClear && feeClear ? "bg-gradient-to-r hover:to-emerald-500 hover:from-teal-600 from-emerald-500 to-teal-600 text-white" : "bg-gray-200 text-gray-400 cursor-not-allowed border outline-none border-gray-300 shadow-none"}
                                    `}
                                        >
                                            {loading ? (
                                                <i className="ri-loader-line animate-spin text-xl mr-2"></i>
                                            ) : (
                                                <i className="ri-checkbox-circle-fill text-xl mr-2 group-hover:scale-110 transition-transform"></i>
                                            )}
                                            Confirm & Issue Admission
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admissions;
