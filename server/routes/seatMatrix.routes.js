const { Router } = require("express");
const router = Router();
const {createSeatMatrixWithQuotas, getAllSeatMatrices, getSeatMatrixById, getAvailableSeatsPerQuota, updateSeatMatrix, deleteSeatMatrix } = require("../controllers/seatMatrix.controller");
const auth = require("../middlewares/auth.middleware");
const roleCheck = require("../middlewares/role.middleware");

router.post("/", auth, roleCheck('admin'), createSeatMatrixWithQuotas);
router.get("/", getAllSeatMatrices); // List all (supports ?academicYear=<id> filter)
router.get("/:id", getSeatMatrixById);
router.get("/availability/:programId/:academicYearId", getAvailableSeatsPerQuota);
router.put("/:id", auth, roleCheck('admin'), updateSeatMatrix); // only if no seats filled yet
router.delete("/:id", auth, roleCheck('admin'), deleteSeatMatrix); // only if no seats filled

module.exports = router;