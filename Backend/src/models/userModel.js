import mongoose from 'mongoose';
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"

const userSchema= new mongoose.Schema({
    email:{
        type:String,
        required:[true,'email is required'],
        trim:true,
        lowercase:true,
        unique:true
    },
    username:{
        type:String,
        required:[true,'User name is required'],
        minlength: [2, ' User name must be at least 2 characters'],
        maxlength: [50, 'User name cannot exceed 50 characters'],
        unique:true,
        trim:true,
        index:true
    

    },
     fullname:{
        type:String,
        required:[true,'Name is required'],
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
        trim:true,

    },
    password:{
        type:String,
        required:[true,'Password is required'],


    },
    refreshToken:{
        type:String

    },
    


},{timestamps:true})

userSchema.pre("save", async function(next){
    if(!this.isModified("password")) return next();

    this.password=await bcrypt.hash(this.password,10);
    next();

})

userSchema.methods.isPasswordCorrect=async function(password){
    return await bcrypt.compare(password,this.password)
}
userSchema.methods.generateAccessToken= function(){
    return jwt.sign(
        {
        _id:this._id,
        email:this.email,
        username:this.username
    },
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_SECRET_EXPIRY}
)



}
userSchema.methods.generateRefreshToken=function(){
    return jwt.sign(
        {
        _id:this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:process.env.REFRESH_TOKEN_SECRET_EXPIRY}
)
}

export const User=mongoose.model("User",userSchema)