const userModel=require("../models/user.model")
const jwt=require("jsonwebtoken")
const emailService=require("../services/email.services")
async function userRegister(req,res){
    
    try {
        const{email,password,name}=req.body;
    
    
       const isexists=await userModel.findOne({email:email});
       if(isexists){
            return res.status(422).json({
               message:"user already exist",
               status:"failed"
        })
    }
   

        const user=await userModel.create({
            email,password,name
    })
        await emailService.sendRegistrationEmail(user.email,user.name)

        const token=jwt.sign({userId:user._id},process.env.JWT_SECRET);
            res.cookie("token",token)
            res.status(201).json({
                user:{
                    _id:user._id,
                    email:user.email,
                    name:user.name
         },
                token
        })
      }

        

catch (error) {
        console.log(error) ;
           return res.status(500).json({
            message:error.message
    });
    }
     
    

}


async function userLogin(req,res) {
    try {
        const {email,password}=req.body;

        const user=await userModel.findOne({email}).select("+password");
        if(!user){
            return res.status(401).json({
                message:"email or password is INVALID"
            })
        }

        const isValidPassword=await user.comparePassword(password);

        if(!isValidPassword){
            return res.status(401).json({
                message:" password is INVALID"
            })
        }


        const token=jwt.sign({userId:user._id},process.env.JWT_SECRET);
            res.cookie("token",token)
            res.status(200).json({
                user:{
                    _id:user._id,
                    email:user.email,
                    name:user.name
         },
                token
        })
     
    } catch (error) {
        console.log(error);
    }

    
    
}
module.exports={userRegister,userLogin}