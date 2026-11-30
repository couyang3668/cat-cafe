const mongoose = require('mongoose');
const SessionSchema = new mongoose.Schema({
    userId : {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'User',
       required: true, 
    },
    duration: { //secs
        type: Number,
        required: true,
    },
    completed : {
        type: Boolean,
        required: true,
    },
    beansEarned: {
        type: Number,
        default: 0,
    },
},{timestamps: true}); //adds createdAt n updatedAt fields

module.exports = mongoose.model('Session', SessionSchema, 'sessions');