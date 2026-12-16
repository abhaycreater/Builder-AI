import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password:{
        type:String,
        retuired: true
    }
},{timestamps: true});

// hash password before saving
userSchema.pre('save' , async function(){
    if(!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password , salt)
})

// compare password method
userSchema.method.comparePassword = async function(password){
    return bcrypt.compare(password , this.password)
}

export const User = mongoose.model("User" , userSchema)