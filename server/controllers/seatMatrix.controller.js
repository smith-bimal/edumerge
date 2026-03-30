const SeatMatrix = require('../models/seatMatrix.model');
const Program = require('../models/program.model');

const createSeatMatrixWithQuotas = async (req, res) => {
    try {
        const { programId, academicYearId, totalIntake, quotas } = req.body;

        if (!programId || !academicYearId || !totalIntake || !quotas || quotas.length === 0) {
            return res.status(400).json({ success: false, message: 'All fields are required including quotas' });
        }

        const sumOfQuotas = quotas.reduce((acc, curr) => acc + (parseInt(curr.totalSeats) || 0), 0);

        if (sumOfQuotas !== parseInt(totalIntake)) {
            return res.status(400).json({
                success: false,
                message: `Sum of quotas (${sumOfQuotas}) must equal the total intake (${totalIntake})`
            });
        }

        const formattedQuotas = quotas.map(q => ({
            name: q.name,
            totalSeats: parseInt(q.totalSeats),
            filledSeats: 0
        }));

        const existingMatrix = await SeatMatrix.findOne({ program: programId, academicYear: academicYearId });

        if (existingMatrix) {
            existingMatrix.totalIntake = totalIntake;
            existingMatrix.quotas = formattedQuotas;
            await existingMatrix.save();
            return res.status(200).json({ success: true, message: 'Seat matrix updated successfully', data: existingMatrix });
        }

        const newMatrix = new SeatMatrix({
            program: programId,
            academicYear: academicYearId,
            totalIntake: parseInt(totalIntake),
            quotas: formattedQuotas
        });

        await newMatrix.save();
        res.status(201).json({ success: true, message: 'Seat matrix created successfully', data: newMatrix });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Unique combination violated. Matrix might already exist.' });
        }
        res.status(500).json({ success: false, message: err.message });
    }
};

const getAllSeatMatrices = async (req, res) => {
    try {
        const query = {};
        if (req.query.academicYear) {
            query.academicYear = req.query.academicYear;
        }

        const matrices = await SeatMatrix.find(query)
            .populate('program', 'name code')
            .populate('academicYear', 'year');

        res.status(200).json({ success: true, message: 'Matrices fetched successfully', data: matrices });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getSeatMatrixById = async (req, res) => {
    try {
        const matrix = await SeatMatrix.findById(req.params.id)
            .populate('program', 'name code')
            .populate('academicYear', 'name');

        if (!matrix) return res.status(404).json({ success: false, message: 'Matrix not found' });

        res.status(200).json({ success: true, message: 'Matrix fetched successfully', data: matrix });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getAvailableSeatsPerQuota = async (req, res) => {
    try {
        const { programId, academicYearId } = req.params;
        const matrix = await SeatMatrix.findOne({ program: programId, academicYear: academicYearId });

        if (!matrix) return res.status(404).json({ success: false, message: 'Matrix not configured for this program' });

        const availability = matrix.quotas.map(q => ({
            name: q.name,
            total: q.totalSeats,
            filled: q.filledSeats,
            remaining: q.totalSeats - q.filledSeats
        }));

        res.status(200).json({ success: true, message: 'Availability fetched successfully', data: availability });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateSeatMatrix = async (req, res) => {
    res.status(200).json({ success: true, message: 'updateSeatMatrix' });
};

const deleteSeatMatrix = async (req, res) => {
    try {
        await SeatMatrix.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Seat Matrix deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    createSeatMatrixWithQuotas,
    getAllSeatMatrices,
    getSeatMatrixById,
    getAvailableSeatsPerQuota,
    updateSeatMatrix,
    deleteSeatMatrix,
};
