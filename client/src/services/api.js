import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const dashboardAPI = {
  getSummary: () => API.get('/dashboard/summary'),
  getQuotaWise: () => API.get('/dashboard/quota-wise'),
  getProgramWise: () => API.get('/dashboard/program-wise'),
  getPendingDocuments: () => API.get('/dashboard/pending-documents'),
  getPendingFees: () => API.get('/dashboard/pending-fees'),
};

export const masterAPI = {
  getInstitutions: () => API.get('/master/institutions'),
  createInstitution: (data) => API.post('/master/institutions', data),
  updateInstitution: (id, data) => API.put(`/master/institutions/${id}`, data),
  deleteInstitution: (id) => API.delete(`/master/institutions/${id}`),

  getCampuses: (params) => API.get('/master/campuses', { params }),
  createCampus: (data) => API.post('/master/campuses', data),
  updateCampus: (id, data) => API.put(`/master/campuses/${id}`, data),
  deleteCampus: (id) => API.delete(`/master/campuses/${id}`),

  getDepartments: (params) => API.get('/master/departments', { params }),
  createDepartment: (data) => API.post('/master/departments', data),
  updateDepartment: (id, data) => API.put(`/master/departments/${id}`, data),
  deleteDepartment: (id) => API.delete(`/master/departments/${id}`),

  getPrograms: (params) => API.get('/master/programs', { params }),
  createProgram: (data) => API.post('/master/programs', data),
  updateProgram: (id, data) => API.put(`/master/programs/${id}`, data),
  deleteProgram: (id) => API.delete(`/master/programs/${id}`),

  getAcademicYears: () => API.get('/master/academic-years'),
  createAcademicYear: (data) => API.post('/master/academic-years', data),
  updateAcademicYear: (id, data) => API.put(`/master/academic-years/${id}`, data),
  deleteAcademicYear: (id) => API.delete(`/master/academic-years/${id}`),
};

export const seatMatrixAPI = {
  getMatrices: (academicYearId) => API.get(academicYearId ? `/seat-matrix?academicYear=${academicYearId}` : '/seat-matrix'),
  createMatrix: (data) => API.post('/seat-matrix', data),
  getAvailability: (programId, academicYearId) => API.get(`/seat-matrix/availability/${programId}/${academicYearId}`),
  deleteMatrix: (id) => API.delete(`/seat-matrix/${id}`),
};

export const applicantAPI = {
  getApplicants: () => API.get('/applicants'),
  createApplicant: (data) => API.post('/applicants', data),
  getApplicantById: (id) => API.get(`/applicants/${id}`),
  updateApplicant: (id, data) => API.put(`/applicants/${id}`, data),
  updateDocuments: (id, data) => API.put(`/applicants/${id}/documents`, data),
  deleteApplicant: (id) => API.delete(`/applicants/${id}`),
};

export const admissionAPI = {
  getAllAdmissions: () => API.get('/admission'),
  getAdmissionByApplicant: (applicantId) => API.get(`/admission/${applicantId}`),
  allocateGovt: (data) => API.post('/admission/government-allocate', data),
  allocateMgmt: (data) => API.post('/admission/management-allocate', data),
  updateFee: (applicantId, data) => API.put(`/admission/${applicantId}/fee`, data),
  confirmAdmission: (applicantId) => API.post(`/admission/${applicantId}/confirm`),
  cancelAdmission: (applicantId) => API.post(`/admission/${applicantId}/cancel`),
};

export default API;
