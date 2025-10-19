const mongoose=require('mongoose');


const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    gender: { type: String, required: true },
    dob: { type: Date, required: true },
    whatsapp: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    district: { type: String, required: true },
    taluk: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    weight: { type: Number, required: true },
    lastDonation: Date,
    availability: { type: String, required: true },
    nextAvailableDate: Date
}, { 
    timestamps: true, 
    collection: 'collectiondonor' // Merge options here
});



const CentreSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    district: { type: String},
    taluk: { type: String}
},{collection: 'collectionblood'});

const BloodStockSchema = new mongoose.Schema({
    bloodgroup: { type: String, required: true },
    available_units: { type: Number, required: true },
    status: { type: String, default: 'Available' },
    last_update: { type: Date, default: Date.now },
    centreId: { type: mongoose.Schema.Types.ObjectId, ref: 'collectionblood', required: true }
},{collection: 'bloodstock'});


const DonorRequestSchema = new mongoose.Schema({
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'collectiondonor', required: true },
    bloodCenterId: { type: mongoose.Schema.Types.ObjectId, ref: 'collectionblood', required: true },
    bloodGroup: { type: String, required: true },
    requestDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' }
}, { timestamps: true, collection: 'donorRequest' });


const CentreModel= mongoose.model("collectionblood",CentreSchema)
const UserModel = mongoose.model("collectiondonor",UserSchema)
const BloodStockModel = mongoose.model("bloodstock", BloodStockSchema);
const DonorRequestModel = mongoose.model("donorRequest", DonorRequestSchema);

module.exports = { UserModel, CentreModel, BloodStockModel,DonorRequestModel}; // Export both models as an object

