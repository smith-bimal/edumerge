const Applicant = require('../models/applicant.model');

const generateApplicationNumber = async () => {
    const year = new Date().getFullYear();
    const count = await Applicant.countDocuments({
        createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`)
        }
    });

    const padding = String(count + 1).padStart(4, '0');
    return `APP-${year}-${padding}`;
};

const defaultDocuments = [
    { name: '10th Marks Card', status: 'Pending' },
    { name: '12th/PUC Marks Card', status: 'Pending' },
    { name: 'Transfer Certificate (TC)', status: 'Pending' },
    { name: 'Entrance Exam Rank Card', status: 'Pending' }
];

const createApplicant = async (req, res) => {
    try {
        const data = req.body;

        data.applicationNumber = await generateApplicationNumber();
        data.status = 'Applied';
        data.documents = defaultDocuments;

        const newApplicant = new Applicant(data);
        await newApplicant.save();

        res.status(201).json({ success: true, message: 'Applicant registered successfully', data: newApplicant });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Email or Application Number already exists.' });
        }
        res.status(400).json({ success: false, message: err.message });
    }
}

const getAllApplicants = async (req, res) => {
    try {
        const query = req.query.status ? { status: req.query.status } : {};

        const applicants = await Applicant.find(query)
            .populate('program', 'name code')
            .populate('academicYear', 'year')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, message: 'Applicants fetched successfully', data: applicants });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const getApplicantById = async (req, res) => {
    try {
        const applicant = await Applicant.findById(req.params.id)
            .populate('program', 'name code')
            .populate('academicYear', 'year');

        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

        res.status(200).json({ success: true, message: 'Applicant fetched successfully', data: applicant });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

const updateApplicant = async (req, res) => {
    try {
        const applicant = await Applicant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

        res.status(200).json({ success: true, message: 'Applicant updated successfully', data: applicant });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
}

const updateApplicantDocuments = async (req, res) => {
    try {
        const { documents } = req.body;
        const applicant = await Applicant.findById(req.params.id);

        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });
        applicant.documents.forEach(doc => {
            const match = documents.find(d => d.name === doc.name);
            if (match && ['Pending', 'Submitted', 'Verified'].includes(match.status)) {
                doc.status = match.status;
            }
        });

        await applicant.save();
        res.status(200).json({ success: true, message: 'Documents updated successfully', data: applicant });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
}

const deleteApplicant = async (req, res) => {
    try {
        const applicant = await Applicant.findByIdAndDelete(req.params.id);
        if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

        res.status(200).json({ success: true, message: 'Applicant deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

module.exports = {
    createApplicant,
    getAllApplicants,
    getApplicantById,
    updateApplicant,
    updateApplicantDocuments,
    deleteApplicant,
}