const { model, Schema } = require('mongoose');

const admissionSchema = new Schema({
    applicant: {
        type: Schema.Types.ObjectId,
        ref: 'Applicant',
        required: true,
        unique: true
    },
    feeStatus: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending',
        required: true
    },
    admissionNumber: {
        type: String,
        unique: true,
    }
}, { timestamps: true });

module.exports = model('Admission', admissionSchema);
