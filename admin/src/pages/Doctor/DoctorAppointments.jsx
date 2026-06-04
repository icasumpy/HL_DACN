import React, { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'

// ── Payment Status Badge cho bác sĩ ──────────────────────────────────────────
const PaymentStatusBadge = ({ item }) => {
  // Đã thanh toán online (VietQR đã được admin duyệt)
  if (item.payment && !item.pendingPayment) {
    return (
      <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full whitespace-nowrap'>
        <span className='w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0'></span>
        Paid (VietQR)
      </span>
    )
  }

  // VietQR đang chờ admin duyệt
  if (item.pendingPayment && !item.payment) {
    return (
      <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full whitespace-nowrap'>
        <span className='w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse flex-shrink-0'></span>
        VietQR (Pending)
      </span>
    )
  }

  // Đã hoàn thành (thường thu tiền mặt tại quầy)
  if (item.isCompleted && !item.payment) {
    return (
      <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full whitespace-nowrap'>
        <span className='w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0'></span>
        Paid (Cash)
      </span>
    )
  }

  // Chưa thanh toán – sẽ đóng tiền mặt khi đến khám
  return (
    <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full whitespace-nowrap'>
      <span className='w-1.5 h-1.5 bg-orange-400 rounded-full flex-shrink-0'></span>
      Unpaid (Pay at Clinic)
    </span>
  )
}
// ─────────────────────────────────────────────────────────────────────────────

const DoctorAppointments = () => {

    const { dToken, appointments, getAppointments, completeAppointment, cancelAppointment } = useContext(DoctorContext)
    const { calculateAge, slotDateFormat, currency } = useContext(AppContext)

    useEffect(() => {
        if (dToken) getAppointments()
    }, [dToken])

  return (
    <div className='w-full max-w-6xl mx-auto p-4 sm:p-6 text-gray-600'>

        <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
            All Appointments
        </p>

        <div className='bg-white border border-gray-200 rounded-xl text-sm max-h-[80vh] min-h-[50vh] overflow-y-auto shadow-sm mt-6'>

            {/* Tiêu đề bảng – 7 cột (thêm Payment Status) */}
            <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_2.5fr_1.8fr_1fr] gap-2 py-3.5 px-6 border-b bg-gray-50 font-semibold text-gray-600 items-center'>
                <p>#</p>
                <p>Patient</p>
                <p>Age</p>
                <p>Fee</p>
                <p>Date & Time</p>
                <p>Payment Status</p>
                <p className='text-center'>Action</p>
            </div>

            {appointments && appointments.length > 0 ? (
                [...appointments].reverse().map((item, index) => (
                    <div
                        key={index}
                        className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_2.5fr_1.8fr_1fr] gap-2 items-center text-gray-500 py-3.5 px-6 border-b hover:bg-slate-50/80 transition-colors'
                    >
                        {/* # */}
                        <p className='max-sm:hidden font-medium text-gray-400'>{index + 1}</p>

                        {/* Patient */}
                        <div className='flex items-center gap-2.5'>
                            <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200 flex-shrink-0' src={item.userData?.image} alt="" />
                            <p className='text-gray-900 font-medium truncate'>{item.userData?.name}</p>
                        </div>

                        {/* Age */}
                        <p className='font-medium'>
                            {item.userData?.dob ? `${calculateAge(item.userData.dob)} tuổi` : 'N/A'}
                        </p>

                        {/* Fee */}
                        <p className='font-semibold text-gray-900'>{currency}{item.amount}</p>

                        {/* Date & Time */}
                        <p className='font-medium text-gray-600'>
                            {slotDateFormat(item.slotDate)},&nbsp;
                            <span className='text-primary font-semibold'>{item.slotTime}</span>
                        </p>

                        {/* Payment Status – badge mới */}
                        <div>
                            {item.cancelled
                                ? <span className='text-xs text-gray-400 italic'>—</span>
                                : <PaymentStatusBadge item={item} />
                            }
                        </div>

                        {/* Action */}
                        <div className='flex items-center justify-center'>
                            {item.cancelled ? (
                                <span className='text-red-400 text-xs font-semibold bg-red-50 border border-red-100 px-2 py-1 rounded-full'>Cancelled</span>
                            ) : item.isCompleted ? (
                                <span className='text-green-500 text-xs font-semibold bg-green-50 border border-green-100 px-2 py-1 rounded-full'>Completed</span>
                            ) : (
                                <div className='flex items-center gap-2'>
                                    <img
                                        onClick={() => cancelAppointment(item._id)}
                                        className='w-8 h-8 cursor-pointer hover:scale-110 active:scale-95 transition-all'
                                        src={assets.cancel_icon}
                                        alt="Cancel"
                                        title="Hủy lịch hẹn"
                                    />
                                    <img
                                        onClick={() => completeAppointment(item._id)}
                                        className='w-8 h-8 cursor-pointer hover:scale-110 active:scale-95 transition-all'
                                        src={assets.tick_icon}
                                        alt="Complete"
                                        title="Xác nhận hoàn thành"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))
            ) : (
                <div className='text-center py-20 text-gray-400 font-medium'>
                    Không có lịch hẹn nào được tìm thấy.
                </div>
            )}
        </div>
    </div>
  )
}

export default DoctorAppointments