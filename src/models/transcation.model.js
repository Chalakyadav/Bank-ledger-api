const mongoose=require("mongoose");

const transcationSchrma=new mongoose.Schema ({
    FromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"from account is required for transcation"],
        index:true
    },
    ToAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"to account is required for transcation"],
        index:true
    },
    transcationStatus:{
        type:String,
        enum:{
            values:["pending","completed","failed","reversed"],
            message:"transcation status can be pending,failed,completed or reversed"
        },
        default:"pending"
    },
    amount:{
        type:Number,
        min:[0,"amount cannot ne negative"],
        required:[true,"amount is required for transcation"]
    },
    idempotencyKey:{
        type:String,
        required:[true],
        unique:true,
        index:true
    }
},{
    timestamps:true
})

const transcationmodel=mongoose.model("transaction",transcationSchrma);

module.exports=transcationmodel;