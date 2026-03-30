const { model, Schema } = require('mongoose');

const quotaSchema = new Schema({
    name: {
        type: String,
        required: true,
        enum: ['KCET', 'COMEDK', 'Management']
    },
    totalSeats: {
        type: Number,
        required: true
    },
    filledSeats: {
        type: Number,
        default: 0
    }
}, { _id: false });

const seatMatrixSchema = new Schema({
    program: {
        type: Schema.Types.ObjectId,
        ref: 'Program',
        required: true
    },
    academicYear: {
        type: Schema.Types.ObjectId,
        ref: 'AcademicYear',
        required: true
    },
    totalIntake: {
        type: Number,
        required: true
    },
    quotas: [quotaSchema]
}, { timestamps: true });

seatMatrixSchema.index({ program: 1, academicYear: 1 }, { unique: true });

module.exports = model('SeatMatrix', seatMatrixSchema);
