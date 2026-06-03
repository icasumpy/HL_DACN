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
    // ĐÃ SỬA: Thêm mx-auto để căn giữa hệ thống, đổi m-5 thành padding linh hoạt
    <div className='w-full max-w-6xl mx-auto p-4 sm:p-6 animate-fadeIn'>

        <p p className='mb-6 text-2xl sm:text-3xl font-bold text-gray-800 text-center tracking-wide uppercase'>ALL APPOINTMENTS</p>

        <div className='bg-white border border-gray-200 rounded-xl text-sm max-h-[80vh] min-h-[50vh] overflow-y-auto shadow-sm'>
            
            {/* Tiêu đề bảng */}
            <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-2 py-3.5 px-6 border-b bg-gray-50 font-semibold text-gray-600 items-center'>
                <p>#</p>
                <p>Patient</p>
                <p>Payment</p>
                <p>Age</p>
                <p>Date & Time</p>
                <p>Fee</p>
                <p className='text-center'>Action</p>
            </div>

            {
                appointments && appointments.length > 0 ? (
                    // ĐÃ XÓA .reverse() trực tiếp để tránh lỗi bẻ gãy mảng gốc của React State ngoài ý muốn
                    [...appointments].reverse().map((item, index)=>(
                        <div className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-2 items-center text-gray-500 py-3 px-6 border-b hover:bg-slate-50/80 transition-colors' key={index}>
                            
                            <p className='max-sm:hidden font-medium text-gray-400'>{index+1}</p>
                            
                            <div className='flex items-center gap-2.5'>
                                <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200' src={item.userData?.image} alt="" /> 
                                <p className='text-gray-900 font-medium'>{item.userData?.name}</p>
                            </div>
                            
                            <div>
                                <p className='text-xs inline border border-primary px-2.5 py-0.5 rounded-full bg-blue-50 text-primary font-semibold tracking-wide'>
                                    {item.payment ? 'Online' :'CASH'}
                                </p>
                            </div>
                            
                            <p className='font-medium'>{item.userData?.dob ? `${calculateAge(item.userData.dob)} tuổi` : 'N/A'}</p>
                            
                            <p className='font-medium text-gray-600'>{slotDateFormat(item.slotDate)}, <span className='text-primary font-semibold'>{item.slotTime}</span></p>
                            
                            <p className='font-semibold text-gray-900'>{currency}{item.amount}</p>
                            
                            {/* Cột Action */}
                            <div className='flex items-center justify-center'>
                            {
                                item.cancelled
                                ? <p className='text-red-400 text-xs font-semibold bg-red-50 px-2 py-1 rounded'>Cancelled</p>
                                : item.isCompleted
                                    ? <p className='text-green-500 text-xs font-semibold bg-green-50 px-2 py-1 rounded'>Completed</p>
                                    : <div className='flex items-center gap-2'>
                                        <img onClick={()=>cancelAppointment(item._id)} className='w-8 h-8 cursor-pointer hover:scale-110 active:scale-95 transition-all' src={assets.cancel_icon} alt="Cancel" title="Hủy lịch hẹn" />
                                        <img onClick={()=>completeAppointment(item._id)} className='w-8 h-8 cursor-pointer hover:scale-110 active:scale-95 transition-all' src={assets.tick_icon} alt="Complete" title="Xác nhận hoàn thành" />
                                      </div>
                            }
                            </div>
                        </div>
                    ))
                ) : (
                    <div className='text-center py-20 text-gray-400 font-medium'>Không có lịch hẹn nào được tìm thấy.</div>
                )
            }
        </div>
    </div>
  )
}

export default DoctorAppointments