import mongoose from "mongoose";

const appoitmentSchema = new mongoose.Schema({
    userId: {type: String, required: true },
    docId: {type: String, required: true },
    slotDate: {type: String, required: true },
    slotTime: {type: String, required: true },
    userData: {type: Object, required: true },
    docData: {type: Object, required: true },
    amount: {type: Number, required: true },
    date: {type: Number, required: true },
    cancelled: {type: Boolean, required: false },
    payment: {type: Boolean, required: false },
    pendingPayment: {type: Boolean, required: false, default: false },  // VietQR: chờ admin duyệt
    isCompleted: {type: Boolean, required: false },
})

const appoitmentModel = mongoose.models.appoitment || mongoose.model('appoitment',appoitmentSchema)
export default appoitmentModel