const { Router } = require("express");
const router = Router();
const {createSeatMatrixWithQuotas, getAllSeatMatrices, getSeatMatrixById, getAvailableSeatsPerQuota, updateSeatMatrix, deleteSeatMatrix } = require("../controllers/seatMatrix.controller");
const auth = require("../middlewares/auth.middleware");
const roleCheck = require("../middlewares/role.middleware");

router.post("/", auth, roleCheck('admin'), createSeatMatrixWithQuotas);
router.get("/", getAllSeatMatrices);
router.get("/:id", getSeatMatrixById);
router.get("/availability/:programId/:academicYearId", getAvailableSeatsPerQuota);
router.put("/:id", auth, roleCheck('admin'), updateSeatMatrix);
router.delete("/:id", auth, roleCheck('admin'), deleteSeatMatrix);

module.exports = router;