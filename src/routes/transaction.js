const express=require("express");
const authMiddleware=require("../middleware/aut.middleware")
const router=express.Router();
const transactioncontroller=require("../controller/transaction.controller")


router.post("/",authMiddleware.middlesware,transactioncontroller.createTransaction)


router.post("/system",authMiddleware.authsystemuser,transactioncontroller.createinitialfunds)

module.exports=router;