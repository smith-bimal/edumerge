const { Router } = require("express");
const router = Router();
const {
  allocateGovtQuota,
  allocateMgmtQuota,
  getAllAdmissions,
  getApplicantAdmission,
  updateFeeStatus,
  confirmAdmission,
  cancelAdmission,
} = require("../controllers/admission.controller");
const auth = require("../middlewares/auth.middleware.js");
const roleCheck = require("../middlewares/role.middleware.js");

router.post(
  "/government-allocate",
  auth,
  roleCheck("admission_officer"),
  allocateGovtQuota,
);

router.post(
  "/management-allocate",
  auth,
  roleCheck("admission_officer"),
  allocateMgmtQuota,
);

router.get(
  "/",
  auth,
  roleCheck("admin", "admission_officer"),
  getAllAdmissions,
);

router.get(
  "/:applicantId",
  auth,
  roleCheck("admin", "admission_officer"),
  getApplicantAdmission,
);

router.put(
  "/:applicantId/fee",
  auth,
  roleCheck("admission_officer"),
  updateFeeStatus,
);

router.post(
  "/:applicantId/confirm",
  auth,
  roleCheck("admission_officer"),
  confirmAdmission,
);

router.post(
  "/:applicantId/cancel",
  auth,
  roleCheck("admin", "admission_officer"),
  cancelAdmission,
);

module.exports = router;
