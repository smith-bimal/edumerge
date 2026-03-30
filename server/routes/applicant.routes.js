const { Router } = require("express");
const router = Router();
const {
  createApplicant,
  getAllApplicants,
  getApplicantById,
  updateApplicant,
  updateApplicantDocuments,
  deleteApplicant,
} = require("../controllers/applicant.controller");
const auth = require("../middlewares/auth.middleware.js");
const roleCheck = require("../middlewares/role.middleware.js");

router.post("/", auth, roleCheck('admission_officer', 'admin'), createApplicant);
router.get("/", auth, roleCheck('admission_officer', 'admin'), getAllApplicants);
router.get("/:id", auth, roleCheck('admission_officer', 'admin'), getApplicantById);
router.put("/:id", auth, roleCheck('admission_officer', 'admin'), updateApplicant);
router.put("/:id/documents", auth, roleCheck('admission_officer', 'admin'), updateApplicantDocuments);
router.delete("/:id", auth, roleCheck('admin'), deleteApplicant);

module.exports = router;