const {model, Schema} = require('mongoose');

const academicYearSchema = new Schema({
    year:{
        type:String,
        required:true
    },
    startDate:{
        type:Date,
        required:true
    },
    endDate:{
        type:Date,
        required:true
    },
    isActive:{
        type:Boolean,
        default:false
    }
}, {timestamps: true});

module.exports = model('AcademicYear', academicYearSchema);