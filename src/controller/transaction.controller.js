const transcationmodel=require("../models/transcation.model")
const ledgerModel=require("../models/ledger.model")
const accountModel=require("../models/account.model");
const mongoose = require("mongoose");
const userModel = require("../models/user.model");

// create transaction
/*

the 10 steps for this 
1. validate request
2. validate idempotency key
3. check account status
4. derive spender balance from ledger
5. create transaction 
6. create debit ledger entry
7. create credit ledger entry
8 mark transaction complete
9.commit mongodb session
10. send email notification
 */
async function createTransaction(req,res) {
    const {FromAccount, ToAccount,idempotencyKey,amount}=req.body;

// 1 validate request

    if (!FromAccount || !ToAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"FromAccount, ToAccount,idempotencyKey,amount are required"
        })

    }

    const fromuser=await accountModel.findOne({
        _id:FromAccount
    });

    const touser=await accountModel.findOne({
        _id:ToAccount
    });

    if (!fromuser || !touser){
       return res.status(400).json({
            message:"invalid fromuser or touser"
        }) 
    }


    // validate idempotency key

    const isexistingtransaction=await transcationmodel.findOne({
        idempotencyKey:idempotencyKey
    })

    
    if(isexistingtransaction){
        if(isexistingtransaction.transcationStatus == "completed"){
            return res.status(200).json({
                message:"transaction has been processed"
            })
        }
        if(isexistingtransaction.transcationStatus == "pending"){
            return res.status(200).json({
                message:"transaction is processing"
            })

        }
        if(isexistingtransaction.transcationStatus == "failed"){
            return res.status(400).json({
                message:"transaction has been failed please retry"
            })
 
        }

        if(isexistingtransaction.transcationStatus== "reversed"){
            return res.status(400).json({
                message:"transaction has been reversed please retry"
            })
        }
}


// 3. check account status

if(fromuser.status !="active" || touser.status!="active"){
    return res.status(400).json({
        message:"your fromuser or touser might not be active"
    })
}

// 4. dervive sender balance

const balance=await fromuser.getbalance()

if(balance <amount){
    return res.status(400).json({
        message:`insufficient balance in your account, current balance is ${balance}`
    })
}


//5. create transcation

const session=await mongoose.startSession();

session.startTransaction();

const transaction=new transcationmodel({
    FromAccount,
     ToAccount,
     idempotencyKey,
     amount,
     transcationStatus:"pending"
})


// 6. creaate debit ledger


const debitledgerentry=await ledgerModel.create([{
    account:fromuser,
    amount:amount,
    transaction:transaction._id,
    type:"debit"
}],{session})


// 7. create credit ledger 
const cresditledgerentry=await ledgerModel.create([{
    account:touser,
    amount:amount,
    transaction:transaction._id,
    type:"credit"
}],{session})


transaction.status="completed"
await transaction.save({session})

await session.commitTransaction()
session.endSession()

return res.status(201).json({
    message:"transaction completed sucessfully",
    transaction:transaction
})



}


async function createinitialfunds(req,res) {
    const {ToAccount,idempotencyKey,amount} =req.body;

    if(!ToAccount || !idempotencyKey || !amount){
        return res.status(400).json({
            message:"toaccount,idempotencykey and amount are required"
        })
    }

    const touser=await accountModel.findOne({
        _id:ToAccount
    })

    if(!ToAccount){
        return res.status(400).json({
            message:"invalid account"
        })
    }

    const systemUser=await userModel.findOne({
       
        _id:req.user._id,
        systemUser:true
    });

    if (!systemUser){
        return res.status(400).json({
            message:"system user  doesnot exists"
        })
    }

    const fromuser=await accountModel.findOne({
        user:systemUser._id
    })

    console.log(req.user._id);
    console.log("fromuser",fromuser);

   

    if (!fromuser){
        return res.status(400).json({
            message:"system user account doesnot exists"
        })
    }

    const session=await mongoose.startSession();
    session.startTransaction()

    const transaction=await transcationmodel.create([{
        FromAccount:req.user._id,
        ToAccount,
        amount,
        idempotencyKey,
        status:"pending"
    }],{session})

    const transactionId=transaction[0]._id

    const creditledger=await ledgerModel.create([{
        account:touser,
        amount:amount,
        transaction:transactionId,
        type:"credit"
    }],{session})

    const debitledgerentry=await ledgerModel.create([{
        account:fromuser,
        amount:amount,
        transaction:transactionId,
        type:"debit"

    }],{session})
    transaction[0].status="completed"
    await transaction[0].save({session})

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message:"transaction completed sucessfully",
        transaction:transaction[0]
    })



}

module.exports={createTransaction,createinitialfunds};
