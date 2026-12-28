import {User}  from "../models/userModel.js";
import ApiError from "../utils/apiError.js";
import jwt from "jsonwebtoken";



const generateAccessAndRefreshTokens=async(userId)=>{
    try{
        const user = await User.findById(userId)
        if (!user) {
            throw new ApiError(404, "User not found");
}
        const accessToken=user.generateAccessToken()
        const refreshToken=user.generateRefreshToken()

        user.refreshToken=refreshToken
        await user.save({validateBeforeSave:false})

        return{accessToken,refreshToken}

    }catch(error){
        throw new ApiError(500,"something went wrong while generating access and refresh token")

    }

}

const registerUser = async(req,res)=>{
    const {email,username,fullname,password}=req.body;
    if ([email, username, fullname, password].some(
    (field) => !field?.trim()
)) {
    throw new ApiError(400, "All fields are required");
}


    const existingUser= await User.findOne({email});
    if(existingUser){
        throw new ApiError(409,"This user already exists");
    }
        const newUser=await User.create({
            fullname: fullname.trim(),
            username: username.toLowerCase().trim(),
            email: email.toLowerCase().trim(),
            password
        })
        const createdUser = await User.findById(newUser._id).select("-password -refreshToken");

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }
         res.status(201).json({
        data:createdUser,
        message: "User registered successfully"
    });

}


const loginUser= async(req,res)=>{
    const {email,password}=req.body;
    const existingUser= await User.findOne({email});
    if(!existingUser||  !(await existingUser.isPasswordCorrect(password))){
        throw new ApiError(401,"Invalid email or password")
     }
     const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(existingUser._id);


     existingUser.refreshToken=refreshToken;
     await existingUser.save({ validateBeforeSave: false });


     const cookieOptions={
        httpOnly:true,
        secure:false,
        sameSite:"lax"
     }

     return res.status(200)
     .cookie("accessToken",accessToken,{...cookieOptions,maxAge:24*60*60*1000})
     .cookie("refreshToken",refreshToken,{...cookieOptions,maxAge:10*24*60*60*1000})
     .json({
        success:true,
        message:"User logged in successfully",
        data:{
            _id:existingUser._id,
            email:existingUser.email
        }
     })

}

const logoutUser=async(req,res)=>{
    await User.findByIdAndUpdate(req.user._id,{
        $unset: {
        refreshToken: 1
    }
    })
    const cookieOptions={
        httpOnly:true,
        secure:false,
        sameSite:"lax"
    }
    return res.status(200)
    .clearCookie("accessToken",cookieOptions)
    .clearCookie("refreshToken",cookieOptions)
    .json({
        status:200,
        message:"User logged Out successfully"
    })

}

const refreshAccessToken=async(req,res)=>{
    try{
        const incomingRefreshToken=req.cookies?.refreshToken||req.body?.refreshToken

        if(!incomingRefreshToken){
            throw new ApiError(401,"Unauthorized request")
        }
        const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET);

        const user=await User.findById(decodedToken?._id);
        if(!user){
            throw new ApiError(401,"Invalid refresh token")
        }

        if(incomingRefreshToken!==user?.refreshToken){
            throw new ApiError(401,"Refresh token is expired or already used")
        }
       const{accessToken,refreshToken:newrefreshToken}= await generateAccessAndRefreshTokens(user._id)
        const cookieOptions={
            httpOnly:true,
            secure:false,
            sameSite: "lax"
        }
        return res.status(200)
        .cookie("accessToken",accessToken,{...cookieOptions,maxAge: 24 * 60 * 60 * 1000 })
        .cookie("refreshToken",newrefreshToken,{...cookieOptions,maxAge: 10 * 24 * 60 * 60 * 1000})
        .json({
            status:200,
            message:"Access token refreshed succesfully"
        })

    }catch(error){
        throw new ApiError(401,"Invalid or expired refresh token")

    }

}

export {registerUser,loginUser,logoutUser,refreshAccessToken};