const { Router } = require("express");
const { getSummary, getQuotaWise, getProgramWise, getPendingDocuments, getPendingFees } = require("../controllers/dashboard.controller");
const router = Router();

router.get("/summary", getSummary);
router.get("/quota-wise", getQuotaWise);
router.get("/program-wise", getProgramWise);
router.get("/pending-documents", getPendingDocuments);
router.get("/pending-fees", getPendingFees);

module.exports = router;