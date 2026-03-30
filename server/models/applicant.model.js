const { model, Schema } = require("mongoose");

const documentSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ["Pending", "Submitted", "Verified"],
            default: "Pending",
        },
    },
    { _id: false },
);

const applicantSchema = new Schema(
    {
        firstName: {
            type: String,
            required: true
        },
        lastName: {
            type: String,
            required: true
        },
        gender: {
            type: String,
            enum: ["Male", "Female", "Other"]
        },
        email: {
            type: String,
            required: true, unique: true
        },
        phone: {
            type: String,
            required: true
        },
        dob: {
            type: Date,
            required: true
        },
        address: {
            type: String
        },
        category: {
            type: String,
            enum: ["GM", "SC", "ST", "OBC", "EWS"],
            required: true,
        },
        entryType: {
            type: String,
            enum: ["Regular", "Lateral"],
            required: true,
        },
        quotaType: {
            type: String,
            enum: ["KCET", "COMEDK", "Management"],
            required: true,
        },
        qualifyingExam: {
            type: String,
        },
        marks: {
            type: String,
        },
        allotmentNumber: {
            type: String,
        },
        program: {
            type: Schema.Types.ObjectId,
            ref: "Program",
            required: true,
        },
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        applicationNumber: {
            type: String,
            required: true,
            unique: true,
        },
        status: {
            type: String,
            enum: ["Applied", "Seat_Allocated", "Confirmed"],
            default: "Applied",
        },
        documents: [documentSchema],
    },
    { timestamps: true },
);

module.exports = model("Applicant", applicantSchema);
