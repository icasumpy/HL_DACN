import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { assets } from '../../assets/assets' 
import { AppContext } from '../../context/AppContext'

const AllAppointments = () => {

  const { aToken, appointments, getAllAppointments, cancelAppointment } = useContext(AdminContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)

  useEffect(() => {
    if (aToken) {
      getAllAppointments()
    }
  }, [aToken])

  return (
    // ĐÃ SỬA: Thay m-5 thành mx-auto để căn giữa bảng và p-4 để có padding an toàn
    <div className='w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>

      {/* ĐÃ SỬA: Cho chữ All Appointments ra chính giữa, font chữ to và viết hoa chuyên nghiệp */}
      <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
        All Appointments
      </p>

      <div className='bg-white border border-gray-200 rounded-xl text-sm max-h-[80vh] min-h-[60vh] overflow-y-auto shadow-sm mt-6'>

        {/* ĐÃ SỬA: Xóa thuộc tính grid-flow-col bị lỗi để các cột thẳng hàng tuyệt đối với nội dung */}
        <div className='hidden sm:grid grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] py-3.5 px-6 border-b bg-gray-50 font-semibold text-gray-700 items-center'>
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p className='text-center'>Actions</p>
        </div>

        {
          appointments && appointments.length > 0 ? (
            // Thêm lớp bản sao [...] trước khi render đảo ngược lịch hẹn mới lên đầu nếu cần
            [...appointments].reverse().map((item, index) => (
              <div className='flex flex-wrap justify-between max-sm:gap-2 sm:grid grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] items-center text-gray-500 py-3.5 px-6 border-b hover:bg-slate-50/80 transition-colors' key={index}>
                
                <p className='max-sm:hidden font-medium text-gray-400'>{index + 1}</p>
                
                {/* Khối Patient */}
                <div className='flex items-center gap-2.5'>
                  <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200' src={item.userData?.image} alt="" /> 
                  <p className='text-gray-900 font-medium'>{item.userData?.name}</p>
                </div>
                
                <p className='max-sm:hidden font-medium'>{item.userData?.dob ? `${calculateAge(item.userData.dob)} years old` : 'N/A'}</p>
                
                <p className='font-medium text-gray-600'>{slotDateFormat(item.slotDate)}, <span className='text-primary font-semibold'>{item.slotTime}</span></p>
                
                {/* Khối Doctor */}
                <div className='flex items-center gap-2.5'>
                  <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200' src={item.docData?.image} alt="" /> 
                  <p className='text-gray-900 font-medium'>{item.docData?.name}</p>
                </div>
                
                <p className='font-semibold text-gray-900'>{currency}{item.amount}</p>
                
                {/* Khối Actions */}
                <div className='flex items-center justify-center'>
                  {
                    item.cancelled
                    ? <p className='text-red-500 text-xs font-semibold bg-red-50 px-2.5 py-1 rounded'>Cancelled</p>
                    : item.isCompleted
                      ? <p className='text-green-600 text-xs font-semibold bg-green-50 px-2.5 py-1 rounded'>Completed</p> 
                      : <button 
                          onClick={() => cancelAppointment(item._id)} 
                          className='w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-200'
                          title="Cancel Appointment"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                  }
                </div>
                  
              </div>
            ))
          ) : (
            <div className='text-center py-20 text-gray-400 font-medium'>There are no appointment in system</div>
          )
        }

      </div>

    </div>
  )
}

export default AllAppointments