const SeatMatrix = require('../models/seatMatrix.model');
const Applicant = require('../models/applicant.model');
const Admission = require('../models/admission.model');

const getSummary = async (req, res) => {
    try {
        const matrices = await SeatMatrix.find({});
        let totalIntake = 0;
        matrices.forEach(m => totalIntake += m.totalIntake);
        const totalAdmitted = await Admission.countDocuments({});
        const pendingDocs = await Applicant.countDocuments({
            'documents.status': { $ne: 'Verified' }
        });
        const pendingFees = await Admission.countDocuments({
            feeStatus: 'Pending'
        });

        res.status(200).json({
            success: true,
            data: { totalIntake, totalAdmitted, pendingDocs, pendingFees },
            message: "Dashboard data fetched successfully"
        });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const getQuotaWise = async (req, res) => {
    try {
        const matrices = await SeatMatrix.find({});
        const quotaData = { KCET: 0, COMEDK: 0, Management: 0 };
        
        matrices.forEach(m => {
            m.quotas.forEach(q => {
                if (quotaData[q.name] !== undefined) {
                    quotaData[q.name] += q.filledSeats;
                }
            });
        });

        const formattedData = Object.keys(quotaData).map(key => ({
            name: key,
            value: quotaData[key]
        }));

        res.status(200).json({ success: true, data: formattedData, message: "Quota-wise data fetched successfully" });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const getProgramWise = async (req, res) => {
    try {
        const matrices = await SeatMatrix.find({}).populate('program', 'name code');
        
        const programData = matrices.map(m => {
            let filled = 0;
            m.quotas.forEach(q => filled += q.filledSeats);
            return {
                program: m.program ? m.program.code : 'Unknown',
                totalIntake: m.totalIntake,
                filled: filled
            };
        });

        res.status(200).json({ success: true, data: programData, message: "Program-wise data fetched successfully" });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const getPendingDocuments = async (req, res) => {
    try {
        const applicants = await Applicant.find({
            'documents.status': { $ne: 'Verified' }
        }).populate('program', 'name code');

        const formatted = applicants.map(a => ({
            _id: a._id,
            name: `${a.firstName} ${a.lastName}`,
            program: a.program ? a.program.code : 'N/A',
            applicationNumber: a.applicationNumber
        }));

        res.status(200).json({ success: true, data: formatted, message: "Pending documents data fetched successfully" });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const getPendingFees = async (req, res) => {
    try {
        const admissions = await Admission.find({
            feeStatus: 'Pending'
        }).populate({
            path: 'applicant',
            select: 'firstName lastName applicationNumber program',
            populate: { path: 'program', select: 'name code' }
        });

        const formatted = admissions.map(adm => {
            const a = adm.applicant;
            return {
                _id: adm._id,
                name: a ? `${a.firstName} ${a.lastName}` : 'Unknown',
                program: a && a.program ? a.program.code : 'N/A',
                applicationNumber: a ? a.applicationNumber : 'N/A'
            };
        });

        res.status(200).json({ success: true, data: formatted, message: "Pending fees data fetched successfully" });
    } catch(err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

module.exports = {
    getSummary,
    getQuotaWise,
    getProgramWise,
    getPendingDocuments,
    getPendingFees
}