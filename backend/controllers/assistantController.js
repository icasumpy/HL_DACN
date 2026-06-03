import { GoogleGenerativeAI } from "@google/generative-ai";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

// ==================== KHỞI TẠO GEMINI ====================
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ==================== ĐỊNH NGHĨA TOOLS (Function Calling) ====================
const tools = [
    {
        functionDeclarations: [
            {
                name: "get_specialities_for_symptoms",
                description:
                    "Truy van database de lay danh sach cac chuyen khoa y te (speciality) phu hop voi trieu chung cua nguoi dung. Goi ham nay khi nguoi dung mo ta trieu chung, benh ly hoac hoi nen kham o chuyen khoa nao.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        symptoms: {
                            type: "STRING",
                            description:
                                "Mo ta trieu chung hoac benh ly cua nguoi dung",
                        },
                    },
                    required: ["symptoms"],
                },
            },
            {
                name: "get_doctor_schedule",
                description:
                    "Kiem tra lich lam viec va tinh trang lich hen cua bac si trong he thong. Goi ham nay khi nguoi dung hoi ve lich cua mot bac si cu the.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        doctorName: {
                            type: "STRING",
                            description:
                                "Ten hoac mot phan ten cua bac si can tim",
                        },
                        date: {
                            type: "STRING",
                            description:
                                "Ngay can kiem tra lich theo dinh dang D_M_YYYY, vi du: '3_6_2026'. De trong neu hoi ve trang thai chung.",
                        },
                    },
                    required: ["doctorName"],
                },
            },
            {
                name: "get_all_doctors",
                description:
                    "Lay danh sach tat ca bac si trong he thong. Goi ham nay khi nguoi dung hoi co nhung bac si nao, muon xem danh sach bac si theo chuyen khoa.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        speciality: {
                            type: "STRING",
                            description:
                                "Loc theo chuyen khoa neu nguoi dung muon. De trong de lay tat ca.",
                        },
                    },
                    required: [],
                },
            },
        ],
    },
];

// ==================== HÀM THỰC THI TOOL ====================

const getSpecialitiesForSymptoms = async ({ symptoms }) => {
    try {
        const specialities = await doctorModel.distinct("speciality", {
            available: true,
        });

        if (!specialities || specialities.length === 0) {
            return {
                success: false,
                message: "Hien tai khong co du lieu chuyen khoa trong he thong.",
            };
        }

        const doctorsBySpeciality = await doctorModel
            .find({ available: true })
            .select("name speciality experience degree")
            .lean();

        return {
            success: true,
            symptoms: symptoms,
            availableSpecialities: specialities,
            doctors: doctorsBySpeciality.map((d) => ({
                name: d.name,
                speciality: d.speciality,
                experience: d.experience,
                degree: d.degree,
            })),
        };
    } catch (error) {
        console.error("[getSpecialitiesForSymptoms] Error:", error);
        return { success: false, message: error.message };
    }
};

const getDoctorSchedule = async ({ doctorName, date }) => {
    try {
        const doctors = await doctorModel
            .find({ name: { $regex: doctorName, $options: "i" } })
            .select("name speciality available fees slots_booked experience")
            .lean();

        if (!doctors || doctors.length === 0) {
            return {
                success: false,
                message: `Khong tim thay bac si voi ten "${doctorName}" trong he thong.`,
            };
        }

        const results = await Promise.all(
            doctors.map(async (doctor) => {
                let info = {
                    doctorName: doctor.name,
                    speciality: doctor.speciality,
                    available: doctor.available,
                    fees: doctor.fees,
                    experience: doctor.experience,
                };

                if (date) {
                    const slotsBookedOnDate = doctor.slots_booked?.[date] || [];
                    const allSlots = [];
                    for (let h = 9; h < 18; h++) {
                        allSlots.push(`${h}:00`);
                        allSlots.push(`${h}:30`);
                    }
                    const availableSlots = allSlots.filter(
                        (s) => !slotsBookedOnDate.includes(s)
                    );
                    info = {
                        ...info,
                        date,
                        bookedSlots: slotsBookedOnDate,
                        availableSlots,
                        hasAvailability: availableSlots.length > 0,
                    };
                } else {
                    const totalBookedDays = Object.keys(doctor.slots_booked || {}).length;
                    const upcomingCount = await appoitmentModel.countDocuments({
                        docId: doctor._id.toString(),
                        cancelled: { $ne: true },
                        isCompleted: { $ne: true },
                    });
                    info = {
                        ...info,
                        totalBookedDays,
                        upcomingAppointmentsCount: upcomingCount,
                    };
                }
                return info;
            })
        );

        return { success: true, doctors: results };
    } catch (error) {
        console.error("[getDoctorSchedule] Error:", error);
        return { success: false, message: error.message };
    }
};

const getAllDoctors = async ({ speciality } = {}) => {
    try {
        const query = { available: true };
        if (speciality) {
            query.speciality = { $regex: speciality, $options: "i" };
        }

        const doctors = await doctorModel
            .find(query)
            .select("name speciality experience degree fees")
            .lean();

        if (!doctors || doctors.length === 0) {
            return { success: false, message: "Khong co bac si nao trong he thong." };
        }

        return {
            success: true,
            total: doctors.length,
            doctors: doctors.map((d) => ({
                name: d.name,
                speciality: d.speciality,
                experience: d.experience,
                degree: d.degree,
                fees: d.fees,
            })),
        };
    } catch (error) {
        console.error("[getAllDoctors] Error:", error);
        return { success: false, message: error.message };
    }
};

const TOOL_HANDLERS = {
    get_specialities_for_symptoms: getSpecialitiesForSymptoms,
    get_doctor_schedule: getDoctorSchedule,
    get_all_doctors: getAllDoctors,
};

// ==================== SYSTEM INSTRUCTION ====================
const SYSTEM_INSTRUCTION = `Ban la Tro ly Y te Ao cua he thong dat lich kham benh HealthLine. Nhiem vu:
1. Tu van chuyen khoa: Khi nguoi dung mo ta trieu chung, dung tool lay du lieu tu database roi goi y chuyen khoa phu hop.
2. Thong tin bac si va lich kham: Dung tool truy van thong tin chinh xac tu he thong.
3. Ho tro dat lich: Huong dan nguoi dung cach dat lich qua trang web.

Quy tac:
- Luon tra loi bang tieng Viet than thien, lich su
- Dung emoji phu hop
- Khong tu bia thong tin, luon dung tool de lay du lieu thuc
- Day chi la tu van so bo, khong thay the chan doan cua bac si`;

// ==================== CONTROLLER CHÍNH ====================
const chat = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== "string" || message.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Vui long cung cap noi dung tin nhan.",
            });
        }

        console.log("[Assistant] Received message:", message.substring(0, 50));

        // Khởi tạo model Gemini
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: tools,
            toolConfig: { functionCallingConfig: { mode: "AUTO" } },
        });

        // Chuẩn hóa history - chỉ lấy các turn hợp lệ
        const formattedHistory = [];
        for (const h of history) {
            if (h.role && h.text) {
                formattedHistory.push({
                    role: h.role === "model" ? "model" : "user",
                    parts: [{ text: h.text }],
                });
            }
        }

        const chatSession = model.startChat({
            history: formattedHistory,
        });

        // Gửi tin nhắn
        let response = await chatSession.sendMessage(message);
        let candidate = response.response;

        // Vòng lặp xử lý Function Calling
        let maxIterations = 5;
        while (maxIterations-- > 0) {
            let functionCalls;
            try {
                functionCalls = candidate.functionCalls();
            } catch (e) {
                functionCalls = null;
            }

            if (!functionCalls || functionCalls.length === 0) break;

            console.log("[Assistant] Function calls:", functionCalls.map(f => f.name));

            const functionResults = await Promise.all(
                functionCalls.map(async (call) => {
                    const handler = TOOL_HANDLERS[call.name];
                    let result;
                    if (handler) {
                        result = await handler(call.args || {});
                    } else {
                        result = { success: false, message: `Tool "${call.name}" khong ton tai.` };
                    }
                    return {
                        functionResponse: {
                            name: call.name,
                            response: result,
                        },
                    };
                })
            );

            response = await chatSession.sendMessage(functionResults);
            candidate = response.response;
        }

        const replyText = candidate.text();
        console.log("[Assistant] Reply length:", replyText.length);

        return res.json({ success: true, reply: replyText });

    } catch (error) {
        console.error("[AssistantController] ERROR:", error.message);

        // Xử lý lỗi quota/rate limit
        if (error.status === 429 || error.message?.includes("429") || error.message?.includes("quota")) {
            return res.status(429).json({
                success: false,
                message: "Hệ thống đang bận, vui lòng thử lại sau ít phút.",
                errorDetail: "RATE_LIMIT_EXCEEDED",
            });
        }

        // Xử lý lỗi model không tìm thấy
        if (error.status === 404 || error.message?.includes("404")) {
            return res.status(500).json({
                success: false,
                message: "Cấu hình AI không hợp lệ.",
                errorDetail: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Trợ lý AI tạm thời gặp sự cố. Vui lòng thử lại sau.",
            errorDetail: error.message,
        });
    }
};

export default { chat };
