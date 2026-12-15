const mongoose=require("mongoose");
const ledgerModel=require("./ledger.model")
const accountSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"Account must be associated with a user"]
    },
    status:{
        type:String,
        enum:{
            values :["active" ,"frozen","closed"],
            message:"status can be either active,frozen,closed",
            
        },
        default:"active"
    },
    currency:{
        type:String,
        required:[true,"currency is required "],
        default:"INR"

    },
   
},{
    timestamps:true
})
accountSchema.index({user:1,status:1});

accountSchema.methods.getbalance=async function () {
    const balancedata=await ledgerModel.aggregate([
        {$match :{account:this._id}

        },
        {
            $group:{
                _id:null,
                totaldebit:{
                    $sum:{
                        $cond:[
                            {
                                $eq:["$type","debit"]
                            },
                            "$amount",
                            0
                        ]
                    }
                },
                totalcredit:{
                    $sum:{
                        $cond:[
                            {
                                $eq:["$type","credit"]
                            },
                            "$amount",
                            0
                        ]
                    }
                }
            }
        }
    ])

    if (balancedata.length == 0){
        return 0;
    }

    return balancedata [0].balance;
}

const accountModel=mongoose.model("account",accountSchema);

module.exports=accountModel;