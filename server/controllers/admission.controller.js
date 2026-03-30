const Admission = require('../models/admission.model');
const Applicant = require('../models/applicant.model');
const SeatMatrix = require('../models/seatMatrix.model');

const allocateSeatLogic = async (applicantId, expectedTypeGroup, res) => {
    try {
        const applicant = await Applicant.findById(applicantId).populate('program');
        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

        if (applicant.status !== 'Applied') {
            return res.status(400).json({ success: false, message: 'Applicant status must be "Applied" to allocate a seat.' });
        }

        const isGovt = ['KCET', 'COMEDK'].includes(applicant.quotaType);
        if (expectedTypeGroup === 'govt' && !isGovt) {
            return res.status(400).json({ success: false, message: 'Applicant does not have a Government quota configured.' });
        }
        if (expectedTypeGroup === 'mgmt' && isGovt) {
            return res.status(400).json({ success: false, message: 'Applicant has a Govt quota, use the Govt allocation portal.' });
        }

        const sm = await SeatMatrix.findOne({ program: applicant.program._id, academicYear: applicant.academicYear });
        if (!sm) {
            return res.status(404).json({ success: false, message: 'No seat matrix configured for this program and academic year.' });
        }

        const quotaIndex = sm.quotas.findIndex(q => q.name === applicant.quotaType);
        if (quotaIndex === -1) {
            return res.status(404).json({ success: false, message: `The quota type ${applicant.quotaType} is not actively mapped in the Seat Matrix.` });
        }

        const quotaConfig = sm.quotas[quotaIndex];

        if (quotaConfig.filledSeats >= quotaConfig.totalSeats) {
            return res.status(400).json({ success: false, message: `No seats remaining in the ${applicant.quotaType} quota bucket.` });
        }
        sm.quotas[quotaIndex].filledSeats += 1;
        await sm.save();

        applicant.status = 'Seat_Allocated';
        await applicant.save();

        const admissionCount = await Admission.countDocuments();
        const year = new Date().getFullYear();
        const padding = String(admissionCount + 1).padStart(4, '0');

        const courseType = applicant.program?.courseType || 'UG';
        const progCode = applicant.program?.code || 'GEN';
        
        const admNumber = `INST/${year}/${courseType}/${progCode}/${applicant.quotaType}/${padding}`.toUpperCase();

        const admission = new Admission({
            admissionNumber: admNumber,
            applicant: applicantId,
            seatCategory: applicant.quotaType,
            feeStatus: 'Pending',
            feeAmount: 0
        });

        await admission.save();

        res.status(200).json({ success: true, message: 'Seat allocated successfully!', data: admission });

    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const allocateGovtQuota = async (req, res) => {
    await allocateSeatLogic(req.body.applicantId, 'govt', res);
};

const allocateMgmtQuota = async (req, res) => {
    console.log(req.body);
    await allocateSeatLogic(req.body.applicantId, 'mgmt', res);
};

const getAllAdmissions = async (req, res) => {
    try {
        const admissions = await Admission.find()
            .populate({
                path: 'applicant',
                populate: { path: 'program' }
            });
        res.status(200).json({ success: true, data: admissions, message: 'Admissions fetched successfully!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getApplicantAdmission = async (req, res) => {
    try {
        const admission = await Admission.findOne({ applicant: req.params.applicantId });
        if (!admission) return res.status(404).json({ success: false, message: 'No admission data found for this applicant.' });
        res.status(200).json({ success: true, data: admission, message: 'Admission data fetched successfully!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateFeeStatus = async (req, res) => {
    try {
        const admission = await Admission.findOneAndUpdate(
            { applicant: req.params.applicantId },
            { feeStatus: req.body.feeStatus },
            { new: true }
        );
        if (!admission) return res.status(404).json({ success: false, message: 'Admission not found to update fee.' });
        res.status(200).json({ success: true, message: 'Fee updated natively', data: admission });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const confirmAdmission = async (req, res) => {
    try {
        const applicantId = req.params.applicantId;

        const applicant = await Applicant.findById(applicantId);
        const admission = await Admission.findOne({ applicant: applicantId });

        if (!applicant || !admission) {
            return res.status(404).json({ success: false, message: 'Admission linkage broken. Cannot secure Confirmation.' });
        }

        if (admission.feeStatus !== 'Paid' && admission.feeStatus !== 'Completed') {
            return res.status(400).json({ success: false, message: 'Cannot confirm admission until the fee is explicitly Paid.' });
        }
        const pendingDocs = applicant.documents.some(doc => doc.status !== 'Verified');
        if (pendingDocs) {
            return res.status(400).json({ success: false, message: 'All active applicant documents must formulate to "Verified" before standard admission override.' });
        }

        applicant.status = 'Confirmed';
        await applicant.save();

        res.status(200).json({ success: true, message: 'Admission Confirmed!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const cancelAdmission = async (req, res) => {
    res.status(501).json({ success: false, message: 'Cancellation not implemented yet.' });
};

module.exports = {
    allocateGovtQuota,
    allocateMgmtQuota,
    getAllAdmissions,
    getApplicantAdmission,
    updateFeeStatus,
    confirmAdmission,
    cancelAdmission,
};
