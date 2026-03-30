import { useState, useEffect } from 'react';
import { masterAPI } from '../services/api';

const MasterSetup = () => {
  const [activeTab, setActiveTab] = useState('institution');
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Cascading Filters
  const [selectedInst, setSelectedInst] = useState('');
  const [selectedCampus, setSelectedCampus] = useState('');
  
  // Dropdown Options
  const [instOptions, setInstOptions] = useState([]);
  const [campusOptions, setCampusOptions] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);

  const initialForm = {
    name: '', code: '', address: '', contact: '', email: '', description: '',
    courseType: 'UG', entryType: 'Regular', programMode: 'Government', duration: 4, totalIntake: 60,
    year: '', startDate: '', endDate: '', isActive: false
  };
  const [formData, setFormData] = useState(initialForm);

  const tabs = [
    { id: 'institution', name: 'Institution' },
    { id: 'campus', name: 'Campus' },
    { id: 'department', name: 'Department' },
    { id: 'program', name: 'Program' },
    { id: 'academic-year', name: 'Academic Year' },
  ];

  // Load dropdown references
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const instRes = await masterAPI.getInstitutions();
        setInstOptions(instRes.data.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDropdowns();
  }, []);

  // Cascade Campus when Inst changes
  useEffect(() => {
    if (selectedInst) {
      masterAPI.getCampuses({ institution: selectedInst }).then(res => setCampusOptions(res.data.data || [])).catch(console.error);
    } else {
      setCampusOptions([]);
    }
  }, [selectedInst]);

  // Cascade Dept when Campus changes
  useEffect(() => {
    if (selectedCampus) {
      masterAPI.getDepartments({ campus: selectedCampus }).then(res => setDeptOptions(res.data.data || [])).catch(console.error);
    } else {
      setDeptOptions([]);
    }
  }, [selectedCampus]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      let res;
      switch (activeTab) {
        case 'institution': 
          res = await masterAPI.getInstitutions(); 
          break;
        case 'campus': 
          res = await masterAPI.getCampuses(); 
          break;
        case 'department': 
          res = await masterAPI.getDepartments(); 
          break;
        case 'program': 
          res = await masterAPI.getPrograms(); 
          break;
        case 'academic-year': 
          res = await masterAPI.getAcademicYears(); 
          break;
        default: 
          return;
      }
      
      if (Array.isArray(res.data.data)) {
        setDataList(res.data.data);
      } else {
        setDataList([]);
        setError(`API Error: Expected array but received stub.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch data');
      setDataList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setFormData(initialForm);
    setSelectedInst('');
    setSelectedCampus('');
  }, [activeTab]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let payload = { ...formData };
      
      if (['campus', 'department', 'program'].includes(activeTab) && !selectedInst) {
        throw new Error('Please select an Institution');
      }
      if (['department', 'program'].includes(activeTab) && !selectedCampus) {
        throw new Error('Please select a Campus');
      }
      
      if (activeTab === 'campus') {
        payload.institution = selectedInst;
      } else if (activeTab === 'department') {
        payload.institution = selectedInst;
        payload.campus = selectedCampus;
      } else if (activeTab === 'program') {
        if (!formData.department) throw new Error('Please select a Department');
        payload.institution = selectedInst;
      }

      switch (activeTab) {
        case 'institution': 
          await masterAPI.createInstitution(payload); 
          break;
        case 'campus': 
          await masterAPI.createCampus(payload); 
          break;
        case 'department': 
          await masterAPI.createDepartment(payload); 
          break;
        case 'program': 
          await masterAPI.createProgram(payload); 
          break;
        case 'academic-year': 
          await masterAPI.createAcademicYear(payload); 
          break;
      }
      alert(`Created ${activeTab} successfully!`);
      setFormData(initialForm);
      fetchData();
    } catch (err) {
      alert(`Error submitting data: ${err.message || (err.response && err.response.data && err.response.data.message)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      switch (activeTab) {
        case 'institution': 
          await masterAPI.deleteInstitution(id); 
          break;
        case 'campus': 
          await masterAPI.deleteCampus(id); 
          break;
        case 'department': 
          await masterAPI.deleteDepartment(id); 
          break;
        case 'program': 
          await masterAPI.deleteProgram(id); 
          break;
        case 'academic-year': 
          await masterAPI.deleteAcademicYear(id); 
          break;
      }
      fetchData();
    } catch (err) {
      alert(`Failed to delete: ${err.response?.data?.message || err.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
          <i className="ri-settings-4-line text-blue-600 mr-2"></i> Master Setup
        </h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700 font-semibold'
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
              } whitespace-nowrap py-3 px-2 border-b-2 text-sm transition-colors`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Form Area */}
      <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6 mb-8">
        <h2 className="text-base font-semibold text-gray-900 mb-5 capitalize flex items-center">
          <i className="ri-add-circle-line text-blue-500 mr-2 text-lg"></i> Add {activeTab.replace('-', ' ')}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {['campus', 'department', 'program'].includes(activeTab) && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Institution</label>
                <select required value={selectedInst} onChange={(e) => setSelectedInst(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm">
                  <option value="">-- Select Institution --</option>
                  {instOptions.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
                </select>
              </div>
            )}
            {['department', 'program'].includes(activeTab) && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Campus</label>
                <select required value={selectedCampus} onChange={(e) => setSelectedCampus(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm" disabled={!selectedInst}>
                  <option value="">-- Select Campus --</option>
                  {campusOptions.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
            )}
            {activeTab === 'program' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <select name="department" required value={formData.department || ''} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2 text-sm" disabled={!selectedCampus}>
                  <option value="">-- Select Department --</option>
                  {deptOptions.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
            )}

            {/* Standard Fields */}
            {activeTab !== 'academic-year' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input name="name" type="text" required value={formData.name} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Code</label>
                  <input name="code" type="text" required value={formData.code} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
              </>
            )}

            {/* Contact Info */}
            {['institution', 'campus'].includes(activeTab) && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact</label>
                  <input name="contact" type="text" required value={formData.contact} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input name="email" type="email" required value={formData.email} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <input name="address" type="text" required value={formData.address} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
              </>
            )}

            {/* Department Info */}
            {activeTab === 'department' && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <input name="description" type="text" required value={formData.description} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
              </div>
            )}

            {/* Program Specific Info */}
            {activeTab === 'program' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Course Type</label>
                  <select name="courseType" value={formData.courseType} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm">
                    <option value="UG">UG</option>
                    <option value="PG">PG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Entry Type</label>
                  <select name="entryType" value={formData.entryType} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm">
                    <option value="Regular">Regular</option>
                    <option value="Lateral">Lateral</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Program Mode</label>
                  <select name="programMode" value={formData.programMode} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm">
                    <option value="Government">Government</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Duration (Years)</label>
                  <input name="duration" type="number" required value={formData.duration} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Intake</label>
                  <input name="totalIntake" type="number" required value={formData.totalIntake} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
              </>
            )}

            {/* Academic Year Info */}
            {activeTab === 'academic-year' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Year (e.g. 2026-27)</label>
                  <input name="year" type="text" required value={formData.year} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input name="startDate" type="date" required value={formData.startDate} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input name="endDate" type="date" required value={formData.endDate} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md border p-2 text-sm" />
                </div>
                <div className="flex items-center mt-6">
                  <input name="isActive" type="checkbox" checked={formData.isActive} onChange={handleInputChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                  <label className="ml-2 block text-sm text-gray-900 font-medium">Is Active Year</label>
                </div>
              </>
            )}
            
          </div>
          <div className="mt-6 flex justify-end">
            <button 
              type="submit"
              disabled={loading}
              className="bg-blue-600 border border-transparent rounded-lg shadow-sm py-2 px-6 inline-flex items-center justify-center text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? <i className="ri-loader-4-line animate-spin mr-2"></i> : <i className="ri-save-3-line mr-2"></i>}
              Save {activeTab.replace('-', ' ')}
            </button>
          </div>
        </form>
      </div>

      {/* Data Table */}
      <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
        {error && (
          <div className="bg-red-50 p-4 border-b border-red-100 flex items-center">
            <i className="ri-error-warning-fill mr-2 text-red-600"></i>
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {activeTab === 'academic-year' ? 'Year' : 'Name'}
                </th>
                {activeTab !== 'academic-year' && (
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Code</th>
                )}
                {['campus', 'department', 'program'].includes(activeTab) && (
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Institution</th>
                )}
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
                    <i className="ri-loader-4-line animate-spin text-2xl text-blue-600 mb-2 inline-block"></i>
                    <p>Loading records...</p>
                  </td>
                </tr>
              ) : dataList.length > 0 ? (
                dataList.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {activeTab === 'academic-year' ? item.year : item.name}
                      {item.isActive && <span className="ml-2 px-2 py-0.5 rounded text-xs bg-green-100 text-green-800 border border-green-200">Active</span>}
                    </td>
                    {activeTab !== 'academic-year' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.code}</td>
                    )}
                    {['campus', 'department', 'program'].includes(activeTab) && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.institution?.name || 'N/A'}</td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleDelete(item._id)} className="text-rose-600 hover:text-rose-800 transition-colors bg-rose-50 px-3 py-1 rounded inline-flex items-center">
                        <i className="ri-delete-bin-line mr-1"></i> Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-gray-500">
                    <i className="ri-database-2-line text-3xl text-gray-300 block mb-2"></i>
                    No {activeTab.replace('-', ' ')} records found. Create one.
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

export default MasterSetup;
