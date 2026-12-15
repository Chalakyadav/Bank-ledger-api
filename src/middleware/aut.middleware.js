const userModel=require("../models/user.model");
const jwt=require("jsonwebtoken");



async function middlesware(req,res,next) {
    const token=req.cookies.token || req.headers.authorization?.split(" ")(1)

    if(!token){
        return res.status(401).json({
            message:"Unauthorized acess,token is missing"

        })
    }
    try{
        const decode=jwt.verify(token,process.env.JWT_SECRET)
        const user=await userModel.findById(decode.userId)
        req.user=user
        next()


    }
    catch(err){
        console.log(err);
        return res.status(401).json({
            message:"Unauthorized acess,token is missing"

        })

    }
}

async function authsystemuser(req,res,next) {
    const token=req.cookies.token || req.headers.authorization?.split(" ")[1]

    if (!token){
        return res.status(401).json({
            message:"Unauthorized access"
        })
    }

    try {
        const decode=jwt.verify(token,process.env.JWT_SECRET)

        const user=await userModel.findById(decode.userId).select("+systemUser");

        if(!user.systemUser){
            return res.status(403).json({
                message:"forbinned access"
            })
        }

        req.user=user;
        return next();
    
    } catch (error) {
        return res.status(401).json({
            message:"token expire",
            

        })

    }
}

module.exports={middlesware,authsystemuser
    
}