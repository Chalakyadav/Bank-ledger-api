const mongoose=require('mongoose');


function connectDB(){
    console.log(process.env.MONGO_URI);
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("connec db")
    })
    .catch(err=>{
        console.log("error connecting db",err)
        process.exit(1)
    })
}

module.exports=connectDB;