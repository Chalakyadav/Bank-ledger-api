const mongoose=require("mongoose");
const { updateMany, deleteMany, deleteOne, updateOne } = require("./user.model");

const ledgerShecema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"account is required "],
        immutable:true,
        index:true
    },
    amount:{
        type:Number,
        required:[true,"amount is required"],
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.ObjectId,
        ref:"transaction",
        required:[true,"transaction is required"],
        immutable:true,
        index:true
    },
    type:{
        type:String,
        enum:{
            values:["credit","debit"],
            message:"type can be credit or debit"
        },
        immutable:true,
        required:[true,"type of transcation is required"]
    }
})


function avoidmodification(){
    throw new Error("ledger cannot be modified");
    
}

ledgerShecema.pre(updateMany,avoidmodification);
ledgerShecema.pre(deleteMany,avoidmodification);
ledgerShecema.pre(deleteOne,avoidmodification);
ledgerShecema.pre(updateOne,avoidmodification);


const ledgerModel=mongoose.model("ledger",ledgerShecema);

module.exports=ledgerModel;