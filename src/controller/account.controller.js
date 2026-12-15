const accountModel=require("../models/account.model")

async function createAccount(req,res) {
    const user=req.user;

    const account=await accountModel.create({
        user:user._id,
         
    })
    return res.status(201).json({
        account
    })
    
}


async function getaccount(req,res) {
    const user=req.user;

    return res.status(200).json({
        account:user
    })
}


async function getBalance(req,res) {
    const{accountid}=req.params;

    const account=await accountModel.findOne({
        _id:accountid,
        user:req.user._id

    })

    if(!account){
        return res.status(400).json({
            message:"account not found"
        })
    }

    const balance=await account.getbalance();

    return res.status(200).json({
        accountid:account._id,
        balance:balance
    })
}
module.exports={createAccount,getaccount,getBalance}
