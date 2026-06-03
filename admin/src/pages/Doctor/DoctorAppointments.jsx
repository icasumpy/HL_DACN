import React, { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'

const DoctorAppointments = () => {

    const { dToken, appointments, getAppointments, completeAppointment, cancelAppointment} = useContext(DoctorContext)
    const { calculateAge, slotDateFormat, currency} = useContext(AppContext)

    useEffect(()=> {
        if (dToken) {
            getAppointments()
        }
    },[dToken])

  return (
    <div className='w-full max-w-6xl m-5'>

        <p className='mb-3 text-lg font-medium'>All Appointments</p>

        <div className='bg-white border rounded text-sm max-h-[80vh] min-h-[50vh] overflow-y-scroll'>
            
            {/* ĐÃ SỬA: Đổi border-bottom thành border-b */}
            <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 py-3 px-6 border-b bg-gray-50 font-semibold text-gray-600'>
                <p>#</p>
                <p>Patient</p>
                <p>Payment</p>
                <p>Age</p>
                <p>Date & Time</p>
                <p>Fee</p>
                <p>Action</p>
            </div>

            {
                appointments && appointments.length > 0 ? (
                    appointments.reverse().map((item, index)=>(
                        /* ĐÃ SỬA: Thêm _1fr vào cuối grid-cols để đủ 7 cột giống tiêu đề */
                        <div className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50' key={index}>
                            
                            {/* ĐÃ SỬA: Đổi max-sm-hidden thành max-sm:hidden */}
                            <p className='max-sm:hidden'>{index+1}</p>
                            
                            {/* Dữ liệu người dùng có thêm dấu ?. để chống sập */}
                            <div className='flex items-center gap-2'>
                                <img className='w-8 h-8 rounded-full bg-gray-100 object-cover' src={item.userData?.image} alt="" /> 
                                <p className='text-black font-medium'>{item.userData?.name}</p>
                            </div>
                            
                            <div>
                                <p className='text-xs inline border border-primary px-2 py-0.5 rounded-full bg-blue-50 text-primary font-medium'>
                                    {item.payment ? 'Online' :'CASH'}
                                </p>
                            </div>
                            
                            <p>{item.userData?.dob ? calculateAge(item.userData.dob) : 'N/A'}</p>
                            
                            <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>
                            
                            <p className='font-medium text-black'>{currency}{item.amount}</p>
                            
                            {
                                item.cancelled
                                ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
                                : item.isCompleted
                                    ?<p className='text-green-500 text-xs font-medium'>Completed</p>
                                    : <div className='flex'>
                                        <img onClick={()=>cancelAppointment(item._id)} className='w-10 cursor-pointer hover:scale-105 transition-all' src={assets.cancel_icon} alt="Cancel" />
                                        <img onClick={()=>completeAppointment(item._id)} className='w-10 cursor-pointer hover:scale-105 transition-all' src={assets.tick_icon} alt="Complete" />
                                    </div>
                            }
                        </div>
                    ))
                ) : (
                    <div className='text-center py-10 text-gray-400'>Không có lịch hẹn nào được tìm thấy.</div>
                )
            }
        </div>

    </div>
  )
}

export default DoctorAppointments