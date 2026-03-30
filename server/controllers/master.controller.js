const Institution = require('../models/institution.model');
const Campus = require('../models/campus.model');
const Department = require('../models/department.model');
const Program = require('../models/program.model');
const AcademicYear = require('../models/academicYear.model');

// INSTITUTION
const getAllInstitutions = async (req, res) => {
    try {
        const data = await Institution.find();
        res.status(200).json({data, message: "Institutions fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const getInstitutionById = async (req, res) => {
    try {
        const data = await Institution.findById(req.params.id);
        if(!data) return res.status(404).json({ message: "Institution not found", success: false });
        res.status(200).json({data, message: "Institution fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const createInstitution = async (req, res) => {
    try {
        const data = new Institution(req.body);
        await data.save();
        res.status(201).json({data, message: "Institution created successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const updateInstitution = async (req, res) => {
    try {
        const data = await Institution.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({data, message: "Institution updated successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const deleteInstitution = async (req, res) => {
    try {
        await Institution.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}

// CAMPUS
const getAllCampuses = async (req, res) => {
    try {
        const query = req.query.institution ? { institution: req.query.institution } : {};
        const data = await Campus.find(query).populate('institution', 'name');
        res.status(200).json({data, message: "Campuses fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const getCampusById = async (req, res) => {
    try {
        const data = await Campus.findById(req.params.id);
        res.status(200).json({data, message: "Campus fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const createCampus = async (req, res) => {
    try {
        const data = new Campus(req.body);
        await data.save();
        res.status(201).json({data, message: "Campus created successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const updateCampus = async (req, res) => {
    try {
        const data = await Campus.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({data, message: "Campus updated successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const deleteCampus = async (req, res) => {
    try {
        await Campus.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}

// DEPARTMENT
const getAllDepartments = async (req, res) => {
    try {
        const query = req.query.campus ? { campus: req.query.campus } : {};
        if (req.query.institution) query.institution = req.query.institution;
        const data = await Department.find(query).populate('campus', 'name').populate('institution', 'name');
        res.status(200).json({data, message: "Departments fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const getDepartmentById = async (req, res) => {
    try {
        const data = await Department.findById(req.params.id);
        res.status(200).json({data, message: "Department fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const createDepartment = async (req, res) => {
    try {
        const data = new Department(req.body);
        await data.save();
        res.status(201).json({data, message: "Department created successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const updateDepartment = async (req, res) => {
    try {
        const data = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({data, message: "Department updated successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const deleteDepartment = async (req, res) => {
    try {
        await Department.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}

// PROGRAM
const getAllPrograms = async (req, res) => {
    try {
        const query = req.query.department ? { department: req.query.department } : {};
        if (req.query.institution) query.institution = req.query.institution;
        const data = await Program.find(query).populate('department', 'name').populate('institution', 'name');
        res.status(200).json({data, message: "Programs fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const getProgramById = async (req, res) => {
    try {
        const data = await Program.findById(req.params.id);
        res.status(200).json({data, message: "Program fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const createProgram = async (req, res) => {
    try {
        const data = new Program(req.body);
        await data.save();
        res.status(201).json({data, message: "Program created successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const updateProgram = async (req, res) => {
    try {
        const data = await Program.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({data, message: "Program updated successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const deleteProgram = async (req, res) => {
    try {
        await Program.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}

// ACADEMIC YEAR
const getAllAcademicYears = async (req, res) => {
    try {
        const data = await AcademicYear.find();
        res.status(200).json({data, message: "Academic Years fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const getAcademicYearById = async (req, res) => {
    try {
        const data = await AcademicYear.findById(req.params.id);
        res.status(200).json({data, message: "Academic Year fetched successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}
const createAcademicYear = async (req, res) => {
    try {
        const data = new AcademicYear(req.body);
        await data.save();
        res.status(201).json({data, message: "Academic Year created successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const updateAcademicYear = async (req, res) => {
    try {
        const data = await AcademicYear.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({data, message: "Academic Year updated successfully", success: true });
    } catch (err) {
        res.status(400).json({ message: err.message, success: false });
    }
}
const deleteAcademicYear = async (req, res) => {
    try {
        await AcademicYear.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully", success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
}

module.exports = {
    getAllInstitutions,
    getInstitutionById,
    createInstitution,
    updateInstitution,
    deleteInstitution,
    getAllCampuses,
    getCampusById,
    createCampus,
    updateCampus,
    deleteCampus,
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getAllPrograms,
    getProgramById,
    createProgram,
    updateProgram,
    deleteProgram,
    getAllAcademicYears,
    getAcademicYearById,
    createAcademicYear,
    updateAcademicYear,
    deleteAcademicYear
}