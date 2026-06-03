import React, { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext'

const DoctorDashboard = () => {

  const { dToken, dashData, setDashData, getDashData, completeAppointment, cancelAppointment } = useContext(DoctorContext)
  const { currency, slotDateFormat } = useContext(AppContext)

  useEffect(() => {
    if (dToken) {
      getDashData()
    }
  }, [dToken])

  return dashData && (
    // ĐÃ SỬA: Giới hạn max-w-6xl, căn giữa bằng mx-auto và thêm padding padding để giao diện thoáng hơn
    <div className='max-w-6xl mx-auto p-4 md:p-6 text-stone-700 animate-fadeIn'>
      
      {/* Khối 3 thẻ thống kê (Earnings, Appointments, Patients) */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
      
        {/* Thẻ Doanh thu */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:scale-[1.02] transition-all duration-300'>
          <div className='p-3 bg-stone-50 rounded-lg'>
            <img className='w-12' src={assets.earning_icon} alt="Earnings" />
          </div>
          <div>
            <p className='text-2xl font-bold text-stone-800'>{currency} {dashData.earnings}</p>
            <p className='text-sm text-stone-400 font-medium mt-0.5'>Earnings</p>
          </div>
        </div>

        {/* Thẻ Lịch hẹn */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:scale-[1.02] transition-all duration-300'>
          <div className='p-3 bg-stone-50 rounded-lg'>
            <img className='w-12' src={assets.appointments_icon} alt="Appointments" />
          </div>
          <div>
            <p className='text-2xl font-bold text-stone-800'>{dashData.appointments}</p>
            <p className='text-sm text-stone-400 font-medium mt-0.5'>Appointments</p>
          </div>
        </div>

        {/* Thẻ Bệnh nhân */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:scale-[1.02] transition-all duration-300'>
          <div className='p-3 bg-stone-50 rounded-lg'>
            <img className='w-12' src={assets.patients_icon} alt="Patients" />
          </div>
          <div>
            <p className='text-2xl font-bold text-stone-800'>{dashData.patients}</p>
            <p className='text-sm text-stone-400 font-medium mt-0.5'>Patients</p>
          </div>
        </div>

      </div>

      {/* Danh sách các lịch hẹn mới nhất */}
      <div className='bg-white mt-8 rounded-xl border border-stone-200 shadow-sm overflow-hidden'>

        {/* Tiêu đề bảng */}
        <div className='flex items-center gap-2.5 px-5 py-4 bg-stone-50/50 border-b border-stone-200'>
          <img className='w-5' src={assets.list_icon} alt="" />
          <p className='font-semibold text-stone-800'>Latest Bookings</p>
        </div>

        {/* Nội dung danh sách */}
        <div className='divide-y divide-stone-100'>
          {
            dashData.latestAppointments && dashData.latestAppointments.map((item, index) => (
              <div className='flex items-center px-5 py-3.5 gap-4 hover:bg-stone-50/80 transition-colors' key={index}>
                {/* Ảnh bệnh nhân - Thêm dấu ?. để đề phòng dữ liệu rỗng */}
                <img className='rounded-full w-11 h-11 object-cover border border-stone-100 bg-stone-50' src={item.userData?.image || assets.profile_pic} alt="Patient" />
                
                {/* Tên & Ngày hẹn */}
                <div className='flex-1 text-sm'>
                  <p className='text-stone-800 font-semibold'>{item.userData?.name || 'Unknown Patient'}</p>
                  <p className='text-stone-400 font-medium mt-0.5'>{slotDateFormat(item.slotDate)}</p>
                </div>
                
                {/* Trạng thái / Hành động */}
                <div className='flex items-center'>
                  {
                    item.cancelled
                    ? <span className='text-red-500 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold border border-red-100'>Cancelled</span>
                    : item.isCompleted
                        ? <span className='text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-semibold border border-green-100'>Completed</span>
                        : <div className='flex items-center gap-1.5'>
                            <img onClick={() => cancelAppointment(item._id)} className='w-9 h-9 p-1.5 bg-red-50 hover:bg-red-100 rounded-full cursor-pointer hover:scale-105 transition-all border border-red-100' src={assets.cancel_icon} alt="Cancel" title="Cancel Appointment" />
                            <img onClick={() => completeAppointment(item._id)} className='w-9 h-9 p-1.5 bg-green-50 hover:bg-green-100 rounded-full cursor-pointer hover:scale-105 transition-all border border-green-100' src={assets.tick_icon} alt="Complete" title="Complete Appointment" />
                          </div>
                  }           
                </div>
              </div>
            ))
          }
        </div>

      </div>

    </div>
  )
}

export default DoctorDashboard