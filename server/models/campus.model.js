const {model, Schema} = require('mongoose');

const campusSchema = new Schema({
    name:{
        type:String,
        required:true
    },
    code:{
        type:String,
        required:true,
        unique:true
    },
    address:{
        type:String,
        required:true
    },
    contact:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    institution:{
        type:Schema.Types.ObjectId,
        ref:'Institution',
        required:true
    }
}, {timestamps: true});

module.exports = model('Campus', campusSchema);