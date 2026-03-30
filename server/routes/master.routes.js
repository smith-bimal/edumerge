const { Router } = require("express");
const router = Router();
const auth = require("../middlewares/auth.middleware.js");
const roleCheck = require("../middlewares/role.middleware.js");

const {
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
  deleteAcademicYear,
} = require("../controllers/master.controller");

// Institution Routes
router.get("/institutions", getAllInstitutions);
router.get("/institutions/:id", getInstitutionById);
router.post("/institutions", auth, roleCheck("admin"), createInstitution);
router.put("/institutions/:id", auth, roleCheck("admin"), updateInstitution);
router.delete("/institutions/:id", auth, roleCheck("admin"), deleteInstitution);

// Campus Routes
router.get("/campuses", getAllCampuses);
router.get("/campuses/:id", getCampusById);
router.post("/campuses", auth, roleCheck("admin"), createCampus);
router.put("/campuses/:id", auth, roleCheck("admin"), updateCampus);
router.delete("/campuses/:id", auth, roleCheck("admin"), deleteCampus);

// Department Routes
router.get("/departments", getAllDepartments);
router.get("/departments/:id", getDepartmentById);
router.post("/departments", auth, roleCheck("admin"), createDepartment);
router.put("/departments/:id", auth, roleCheck("admin"), updateDepartment);
router.delete("/departments/:id", auth, roleCheck("admin"), deleteDepartment);

// Program Routes
router.get("/programs", getAllPrograms);
router.get("/programs/:id", getProgramById);
router.post("/programs", auth, roleCheck("admin"), createProgram);
router.put("/programs/:id", auth, roleCheck("admin"), updateProgram);
router.delete("/programs/:id", auth, roleCheck("admin"), deleteProgram);

// Academic Year
router.get("/academic-years", getAllAcademicYears);
router.get("/academic-years/:id", getAcademicYearById);
router.post("/academic-years", auth, roleCheck("admin"), createAcademicYear);
router.put("/academic-years/:id", auth, roleCheck("admin"), updateAcademicYear);
router.delete(
  "/academic-years/:id",
  auth,
  roleCheck("admin"),
  deleteAcademicYear,
);

module.exports = router;
