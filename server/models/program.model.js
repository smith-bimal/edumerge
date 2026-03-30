const {model, Schema} = require('mongoose');

const programSchema = new Schema({
    name:{
        type:String,
        required:true
    },
    code:{
        type:String,
        required:true,
        unique:true
    },
    courseType:{
        type:String,
        enum:['UG', 'PG'],
        required:true
    },
    entryType:{
        type:String,
        enum:['Regular', 'Lateral'],
        required: true
    },
    programMode:{
        type: String,
        enum:['Government', 'Management'],
        required: true
    },
    duration:{
        type:Number,
        required:true
    },
    totalIntake:{
        type:Number,
        required:true
    },
    department:{
        type:Schema.Types.ObjectId,
        ref:'Department',
        required:true
    },
    institution:{
        type:Schema.Types.ObjectId,
        ref:'Institution',
        required:true
    }
}, {timestamps: true});

module.exports = model('Program', programSchema);