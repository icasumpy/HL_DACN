import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'HL_DACN' // Bạn thích đặt tên Database là gì thì điền vào đây nhé (ví dụ: prescripto)
        })
        console.log("✅ Database Connected")
    } catch (error) {
        console.log("❌ Database Connection Failed")
        console.log(error.message)
    }
}

export default connectDB