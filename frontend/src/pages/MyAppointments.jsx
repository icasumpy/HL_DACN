import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const MyAppointments = () => {

    const { backendUrl, token, getDoctorsData } = useContext(AppContext)
    const [appointments, setAppointments] = useState([])
    const navigate = useNavigate()

    const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    const slotDateFormat = (slotDate) => {
        const dateArray = slotDate.split('_')
        return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
    }

    const getUserApointments = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })

            if (data.success) {
                // Đstyle ĐÃ SỬA: Tạo mảng bản sao [...] rồi mới reverse để tránh lỗi mutate state ngầm
                setAppointments([...data.appointments].reverse())
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }

    const cancelAppointment = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/cancel-appointment', { appointmentId }, { headers: { token } })
            if (data.success) {
                toast.success(data.message)
                getUserApointments()
                getDoctorsData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }

    const initPay = (order) => {
        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount: order.amount,
            currency: order.currency,
            name: 'Appointment Payment',
            description: 'Appointment Payment',
            order_id: order.id,
            receipt: order.receipt,
            handler: async (response) => {
                console.log(response)
                try {
                    const { data } = await axios.post(backendUrl + '/api/user/verifyRazorpay', response, { headers: { token } })
                    if (data.success) {
                        getUserApointments()
                        navigate('/my-appointments')
                    }
                } catch (error) {
                    console.log(error)
                    toast.error(error.message)
                }
            }
        }
        const rzp = new window.Razorpay(options)
        rzp.open()
    }

    const appointmentRazorpay = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/payment-razorpay', { appointmentId }, { headers: { token } })
            if (data.success) {
                initPay(data.order)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }

    useEffect(() => {
        if (token) {
            getUserApointments()
        }
    }, [token])

    return (
        // Đstyle ĐÃ SỬA: Căn giữa khối, thêm khoảng đệm an toàn padding linh hoạt
        <div className='w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>
            
            <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>My Appointments</p>            
            <div className='mt-6 space-y-4'>
                {appointments && appointments.length > 0 ? (
                    appointments.map((item, index) => (
                        // Đstyle ĐÃ SỬA: Biến các hàng dọc thô thành khối thẻ Card trắng đổ bóng nhẹ mềm mại
                        <div className='flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 bg-white border border-gray-200/80 rounded-xl shadow-sm hover:shadow-md transition-all items-start sm:items-center' key={index}>
                            
                            {/* Ảnh bác sĩ */}
                            <div className='w-28 h-28 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-indigo-50/60 flex-shrink-0 border border-gray-100 shadow-inner'>
                                <img className='w-full h-full object-cover' src={item.docData.image} alt={item.docData.name} />
                            </div>
                            
                            {/* Thông tin chi tiết lịch hẹn */}
                            <div className='flex-1 text-sm text-gray-500 space-y-1 w-full'>
                                <p className='text-gray-900 font-semibold text-base leading-tight'>{item.docData.name}</p>
                                <p className='text-xs font-medium text-primary bg-blue-50/50 border border-blue-100/50 px-2 py-0.5 rounded w-fit'>{item.docData.speciality}</p>
                                
                                <div className='pt-1.5 text-xs text-gray-400 font-medium'>
                                  <p className='text-gray-700 font-semibold mb-0.5'>Address:</p>
                                  <p>{item.docData.address.line1}</p>
                                  {item.docData.address.line2 && <p>{item.docData.address.line2}</p>}
                                </div>
                                
                                <p className='text-xs pt-1 text-gray-600 font-medium'>
                                    <span className='text-sm text-gray-800 font-semibold'>Date & Time:</span> <span className='text-primary font-semibold bg-blue-50/30 px-1.5 py-0.5 rounded border border-blue-100/30 ml-0.5'>{slotDateFormat(item.slotDate)}</span> | <span className='text-indigo-600 font-bold'>{item.slotTime}</span>
                                </p>
                            </div>
                            
                            {/* Cột nhóm nút hành động góc phải */}
                            <div className='flex flex-col gap-2 w-full sm:w-auto sm:min-w-44 justify-end flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100'>
                                {!item.cancelled && item.payment && !item.isCompleted && (
                                    <button className='w-full py-2 border border-green-200 rounded-lg text-green-600 bg-green-50/50 font-semibold text-xs tracking-wide cursor-default'>Paid</button>
                                )}
                                {!item.cancelled && !item.payment && !item.isCompleted && (
                                    <button onClick={() => appointmentRazorpay(item._id)} className='text-xs text-primary font-semibold text-center w-full py-2 border border-primary rounded-lg bg-white hover:bg-primary hover:text-white transition-all duration-300 shadow-sm'>Pay Online</button>
                                )}
                                {!item.cancelled && !item.isCompleted && (
                                    <button onClick={() => cancelAppointment(item._id)} className='text-xs text-gray-500 font-medium text-center w-full py-2 border border-gray-200 rounded-lg bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-300 shadow-sm'>Cancel Appointment</button>
                                )}
                                {item.cancelled && !item.isCompleted && (
                                    <button className='w-full py-2 border border-red-200 rounded-lg text-red-500 bg-red-50/40 text-xs font-semibold cursor-default'>Appointment Cancelled</button>
                                )}
                                {item.isCompleted && (
                                    <button className='w-full py-2 border border-green-200 rounded-lg text-green-600 bg-green-50/40 text-xs font-semibold cursor-default'>Completed</button>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className='text-center py-16 text-gray-400 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-200'>
                        You have no scheduled appointments yet.
                    </div>
                )}
            </div>
        </div>
    )
}

export default MyAppointments