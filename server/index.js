const express=require('express');
const mongoose=require('mongoose');
const cors = require('cors');
const { UserModel, CentreModel ,BloodStockModel,DonorRequestModel} = require('./models/users');
console.log("CentreModel:", CentreModel);
console.log("UserModel:", UserModel);


const app=express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://localhost:27017/sewan")
.then(()=>console.log("connected to mongodb"))
.catch(err => console.error('MongoDB connection error:', err));




app.post('/register', async (req, res) => {
    try {
        console.log("Received Data:", req.body); // Debugging log
        const user = await UserModel.create(req.body);
        res.status(201).json(user);
    } catch (err) {
        console.error("Error saving user:", err);
        res.status(400).json({ error: err.message });
    }
});


app.post('/register', async (req, res) => {
    try {
        const user = await UserModel.create(req.body);
        res.status(201).json(user);
    } catch (err) {
        console.error("Error saving user:", err);
        res.status(400).json({ error: err.message });
    }
});


app.post("/login",(req,res)=>{
    const{email,password}=req.body;
    UserModel.findOne({email:email})
    .then(user=>{
      console.log("User from DB:", user); 
      console.log("Password from request:", password);
        if(user){
            if(user.password===password){
                res.json({message:"Success",user});
            } else{
                res.json("wrong password")
            }
        } else{
            res.json("user not found")
        }
    })
})

app.post("/bloodcentrelogin",(req,res)=>{
    const{email,password}=req.body;
    CentreModel.findOne({email:email})
    .then(user=>{
      console.log("User from DB:", user); // Logs the user object from the database
      console.log("Password from request:", password); // Logs the password from the request


      if(user){
          if(user.password===password){
              res.json({message:"Success",user});
          } else{
              res.json("wrong password")
          }
      } else{
          res.json("user not found")
      }
  })
})

app.get('/bhome/:id',(req, res) => {
    const {id}  = req.params;
    BloodStockModel.find({centreId:id})
        .then(data => {
            console.log("Fetched data:", data); // Debugging log
            res.json(data);
        })
        .catch(err => {
            console.error("Error fetching blood stock:", err);
            res.status(500).json({ error: err.message });
        });
    })


app.post('/bloodupdate',(req,res) =>{ 
    const { centreId,group,units } = req.body;
    console.log("Received data for update:", req.body); // Debugging log

    BloodStockModel.findOneAndUpdate(
        { bloodgroup: group,centreId},
        { $set: { available_units: units, last_update: new Date() } }, // Explicitly use $set
        { new: true, runValidators: true } // Ensures the updated document is returned and validated
    )
    .then(updatedData => {
        if (!updatedData) {
            console.log("No matching document found.");
            return res.status(404).json({ message: "Blood group not found" });
        }
        console.log("Updated data:", updatedData);
        res.json(updatedData);
    })
    .catch(err => {
        console.error("Error updating blood stock:", err);
        res.status(500).json({ error: err.message });
    });
    
});


app.get("/donor-requests/:donorId", async (req, res) => {
    try {
      const requests = await DonorRequestModel.find({ donorId: req.params.donorId }).populate("bloodCenterId");
      res.json(requests);
    } catch (err) {
      res.status(500).json({ error: "Error fetching donation requests" });
    }
  });
  
  // API to get donation history for a donor
  app.get("/donations/:donorId", async (req, res) => {
    try {
      const history = await DonationHistory.find({ donorId: req.params.donorId });
      res.json(history);
    } catch (err) {
      res.status(500).json({ error: "Error fetching donation history" });
    }
  });
  
  // API to update request status (Accept/Decline)
  app.put("/donor-requests/:requestId", async (req, res) => {
    try {
      const updatedRequest = await DonorRequestModel.findByIdAndUpdate(
        req.params.requestId,
        { status: req.body.status },
        { new: true }
      );
      res.json(updatedRequest);
    } catch (err) {
      res.status(500).json({ error: "Error updating request status" });
    }
  });


  app.get('/fetchcenter',async(req,res)=>{
    try{
        const bloodCenters = await CentreModel.find();
        return res.status(200).json(bloodCenters);
    }catch(err){
        return res.status(500).json({error:"Error fetching blood center data"});
    }
  })

  app.post('/sendnotification',async(req,res)=>{
    const { bloodgroup,centreId } = req.body;
    try{
        const center = await CentreModel.findById(centreId);
        const donors = await UserModel.find({ bloodGroup: bloodgroup+"ve" ,district:center.district});
        let message_string="";
        for (const donor of donors) {
            message_string+=donor.email+",";
        }

        console.log(sendMail(center,bloodgroup,message_string));
        return res.status(200).json({message:"Notification sent successfully",center,donors});
        
    }catch(err){
        return res.status(500).json({error:"Error sending notification"});
    }
  })


async function sendMail(center,bloodgroup,message_string){
    var nodemailer = require('nodemailer');

var transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'abhis3r@gmail.com',
    pass: 'irofezbqdokwjnpb'
  }
});
 

var mailOptions = {
  from: 'abhis3r@gmail.com',
  to: message_string,
  subject: 'Blood donation request',
  text: `
        Dear,

        We urgently need blood donations for a patient in need.
  
        Blood Group: ${bloodgroup}
        Blood Centre District:${center.district}
        Blood Centre Taluk:${center.taluk}
        Date: ${new Date().toISOString().split("T")[0]}


        Please let us know if you are available to donate. Your contribution can save a life!

        Best regards,  
        Blood Bank Team

  `,
};

transporter.sendMail(mailOptions, function(error, info){
  if (error) {
    console.log(error);
  } else {
    console.log('Email sent: ' + info.response);
  }
});

}


app.listen(3001,()=>{
    console.log("server is running");
})

