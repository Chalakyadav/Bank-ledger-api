const express=require("express");
const authMiddleware=require("../middleware/aut.middleware")
const accountcontroller=require("../controller/account.controller")
const router=express.Router();

router.post("/",authMiddleware.middlesware,accountcontroller.createAccount)
router.get("/",authMiddleware.middlesware,accountcontroller.getaccount)
router.get("/getbalance/:accountid",authMiddleware.middlesware,accountcontroller.getBalance)
module.exports=router;