import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { assets } from '../../assets/assets' 
import { AppContext } from '../../context/AppContext'

const Dashboard = () => {

  const {aToken, getDashData, cancelAppointment, dashData} = useContext(AdminContext)
  const {slotDateFormat} = useContext(AppContext)

  useEffect(()=>{
    if (aToken) {
      getDashData()
    }
  },[aToken])

  return dashData && (
    <div className='w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
      
        {/* Ô 1: Doctors */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-blue-100 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300'>
          <div className='w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100/50 flex-shrink-0 shadow-inner'>
            <img className='w-8' src={assets.doctor_icon} alt="Doctors" />
          </div>
          <div>
            <p className='text-2xl font-bold text-gray-800 leading-none'>{dashData.doctors}</p>
            <p className='text-xs font-semibold text-blue-500/80 uppercase tracking-wider mt-1.5'>Doctors</p>
          </div>
        </div>

        {/* Ô 2: Appointments */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-indigo-100 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300'>
          <div className='w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100/50 flex-shrink-0 shadow-inner'>
            <img className='w-8' src={assets.appointments_icon} alt="Appointments" />
          </div>
          <div>
            <p className='text-2xl font-bold text-gray-800 leading-none'>{dashData.appointments}</p>
            <p className='text-xs font-semibold text-indigo-500/80 uppercase tracking-wider mt-1.5'>Appointments</p>
          </div>
        </div>

        {/* Ô 3: Patients */}
        <div className='flex items-center gap-4 bg-white p-5 rounded-xl border border-emerald-100 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300'>
          <div className='w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100/50 flex-shrink-0 shadow-inner'>
            <img className='w-8' src={assets.patients_icon} alt="Patients" />
          </div>
          <div>
            <p className='text-2xl font-bold text-gray-800 leading-none'>{dashData.patients}</p>
            <p className='text-xs font-semibold text-emerald-600/80 uppercase tracking-wider mt-1.5'>Patients</p>
          </div>
        </div>

      </div>

      {/* KHỐI DANH SÁCH LATEST BOOKINGS */}
      <div className='bg-white border border-gray-200 rounded-xl shadow-sm mt-8 overflow-hidden'>

        {/* Tiêu đề danh sách */}
        <div className='flex items-center gap-2.5 px-5 py-4 bg-gray-50 border-b border-gray-200/80'>
          <img className='w-4' src={assets.list_icon} alt="" />
          <p className='font-semibold text-gray-800 text-sm sm:text-base tracking-wide'>Latest Bookings</p>
        </div>

        {/* Thân danh sách */}
        <div className='divide-y divide-gray-100'>
          {
            dashData.latestAppointments && dashData.latestAppointments.length > 0 ? (
              dashData.latestAppointments.map((item, index)=>(
                <div className='flex items-center px-6 py-3.5 gap-4 hover:bg-slate-50/70 transition-colors' key={index}>
                  
                  {/* Ảnh đại diện bác sĩ */}
                  <img className='rounded-full w-10 h-10 object-cover border border-gray-200 bg-gray-50 shadow-sm flex-shrink-0' src={item.docData.image} alt={item.docData.name} />
                  
                  {/* Thông tin đặt lịch */}
                  <div className='flex-1 text-sm space-y-0.5'>
                    <p className='text-gray-900 font-semibold'>{item.docData.name}</p>
                    <p className='text-xs text-gray-400 font-medium flex items-center gap-1'>
                      📅 Booking for: <span className='text-primary font-semibold'>{slotDateFormat(item.slotDate)}</span>
                    </p>
                  </div>
                  
                  {/* Trạng thái / Nút hành động */}
                  <div className='flex items-center flex-shrink-0'>
                    {
                      item.cancelled
                        ? <p className='text-red-500 text-xs font-semibold bg-red-50 px-2.5 py-1 rounded-md border border-red-100/50'>Cancelled</p>
                        : item.isCompleted
                          ? <p className='text-green-600 text-xs font-semibold bg-green-50 px-2.5 py-1 rounded-md border border-green-100/50'>Completed</p> 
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
              <div className='text-center py-12 text-gray-400 font-medium'>
                No recent appointments found.
              </div>
            )
          }
        </div>

      </div>
    
    </div>
  )
}

export default Dashboard