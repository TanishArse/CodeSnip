import User  from "../models/userModel";
import ApiError from "../utils/apiError";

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
        success: true,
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
     const accessToken=existingUser.generateAccessToken();
     const refreshToken=existingUser.generateRefreshToken();

     existingUser.refreshToken=refreshToken;
     await existingUser.save({ validateBeforeSave: false });


     const cookieOptions={
        httpOnly:true,
        secure:true,
        sameSite:"lax"
     }

     return res.status(200)
     .cookie("accessToken",accessToken,{...cookieOptions,maxAge:15*60*1000})
     .cookie("refreshToken",refreshToken,{...cookieOptions,maxAge:7*24*60*60})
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
    await User.findByIdand



}
export default {registerUser,loginUser,logoutUser};