const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
    username : {
       type: String,
       required: true,
       unique: true, 
    },
    passwordHash: {
        type: String,
        required: true,
    },
    beans : {
        type: Number,
        default: 20
    }

});
module.exports = mongoose.model('User', UserSchema, 'users');