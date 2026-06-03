import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets' // ĐÃ SỬA: Import assets để có icon hủy lịch

const AllAppointments = () => {

  const { aToken, appointments, getAllAppointments, cancelAppointment } = useContext(AdminContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)

  useEffect(() => {
    if (aToken) {
      getAllAppointments()
    }
  }, [aToken])

  return (
    /* ĐÃ SỬA: max-w-5x1 thành max-w-5xl */
    <div className='w-full max-w-5xl m-5'>

      <p className='mb-3 text-lg font-medium'>All Appointments</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] min-h-[60vh] overflow-y-scroll shadow-sm'>

        {/* ĐÃ SỬA: Thêm class 'sm:grid' bị thiếu để hiện thanh tiêu đề trên PC */}
        <div className='hidden sm:grid sm:grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] grid-flow-col py-3 px-6 border-b bg-gray-50 font-medium text-gray-700'>
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p>Actions</p>
        </div>

        {appointments && appointments.map((item, index) => (
          /* ĐÃ SỬA: Sửa 'items-centter tẽt-gray-500' thành 'items-center text-gray-500' */
          <div className='flex flex-wrap justify-between max-sm:gap-2 sm:grid sm:grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50 transition-all' key={index}>
            
            <p className='max-sm:hidden'>{index + 1}</p>
            
            <div className='flex items-center gap-2'>
              <img className='w-8 rounded-full bg-gray-100' src={item.userData.image} alt="" /> 
              {/* ĐÃ SỬA: Dấu phẩy thành dấu chấm -> item.userData.name */}
              <p className='text-gray-800 font-medium'>{item.userData.name}</p>
            </div>
            
            <p className='max-sm:hidden'>{calculateAge(item.userData.dob)}</p>
            
            <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>
            
            <div className='flex items-center gap-2'>
              <img className='w-8 rounded-full bg-gray-200' src={item.docData.image} alt="" /> 
              {/* ĐÃ SỬA: Dấu phẩy thành dấu chấm -> item.docData.name */}
              <p className='text-gray-800 font-medium'>{item.docData.name}</p>
            </div>
            
            <p>{currency}{item.amount}</p>
            
            <div className='flex items-center justify-start'>
              {
              item.cancelled
                ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
                : item.isCompleted
                  ? <p className='text-green-500 text-xs font-medium'>Completed</p> 
                  : <img onClick={() => cancelAppointment(item._id)} className='w-10 cursor-pointer p-2 hover:bg-red-50 rounded-full transition-all' src={assets.cancel_icon} alt="Cancel" />
              }
            </div>
              
          </div>
        ))}

      </div>

    </div>
  )
}

export default AllAppointments