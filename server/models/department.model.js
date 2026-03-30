const {model, Schema} = require('mongoose');

const departmentSchema = new Schema({
    name:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    code:{
        type:String,
        required:true,
        unique:true
    },
    campus:{
        type:Schema.Types.ObjectId,
        ref:'Campus',
        required:true
    },
    institution:{
        type:Schema.Types.ObjectId,
        ref:'Institution',
        required:true
    }
}, {timestamps: true});

module.exports = model('Department', departmentSchema);