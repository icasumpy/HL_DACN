import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'

// ── Badge helper ─────────────────────────────────────────────────────────────
const PaymentBadge = ({ item, onApprove }) => {
  // Đã huỷ hoặc hoàn thành → không hiện payment detail
  if (item.cancelled || item.isCompleted) return <span className='text-gray-300 text-xs'>—</span>

  // VietQR đã được admin duyệt (payment: true + có pendingPayment từng tồn tại HOẶC payment online)
  if (item.payment && !item.pendingPayment) {
    // Phân biệt: nếu từng qua VietQR (pendingPayment đã reset về false sau khi duyệt)
    // Dùng field `paymentMethod` nếu có; nếu không, mặc định hiển thị Paid
    return (
      <span className='inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full'>
        <span className='w-1.5 h-1.5 bg-emerald-500 rounded-full'></span>
        Paid (VietQR)
      </span>
    )
  }

  // VietQR đang chờ duyệt
  if (item.pendingPayment && !item.payment) {
    return (
      <div className='flex flex-col gap-1.5 items-start'>
        <span className='inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full'>
          <span className='w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse'></span>
          VietQR (Pending)
        </span>
        <button
          onClick={() => onApprove(item._id)}
          className='text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 px-3 py-1 rounded-full shadow-sm shadow-green-200 transition-all hover:scale-105 active:scale-95'
        >
          ✓ Duyệt thu
        </button>
      </div>
    )
  }

  // Chưa thanh toán → sẽ thu tiền mặt tại phòng khám
  return (
    <span className='inline-flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full'>
      <span className='w-1.5 h-1.5 bg-blue-400 rounded-full'></span>
      Cash at Clinic
    </span>
  )
}
// ─────────────────────────────────────────────────────────────────────────────

const AllAppointments = () => {

  const { aToken, appointments, getAllAppointments, cancelAppointment, approveVietQR } = useContext(AdminContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)

  useEffect(() => {
    if (aToken) getAllAppointments()
  }, [aToken])

  return (
    <div className='w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 text-gray-600'>

      {/* Tiêu đề – căn giữa */}
      <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
        All Appointments
      </p>

      <div className='bg-white border border-gray-200 rounded-xl text-sm max-h-[80vh] min-h-[60vh] overflow-y-auto shadow-sm mt-6'>

        {/* Header – 8 cột */}
        <div className='hidden sm:grid grid-cols-[0.5fr_2.5fr_1fr_2.5fr_2.5fr_1fr_2fr_1fr] py-3.5 px-6 border-b bg-gray-50 font-semibold text-gray-700 items-center gap-2'>
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p>Payment Details</p>
          <p className='text-center'>Actions</p>
        </div>

        {appointments && appointments.length > 0 ? (
          [...appointments].reverse().map((item, index) => (
            <div
              key={index}
              className='flex flex-wrap justify-between max-sm:gap-2 sm:grid grid-cols-[0.5fr_2.5fr_1fr_2.5fr_2.5fr_1fr_2fr_1fr] gap-2 items-center text-gray-500 py-3.5 px-6 border-b hover:bg-slate-50/80 transition-colors'
            >
              {/* # */}
              <p className='max-sm:hidden font-medium text-gray-400'>{index + 1}</p>

              {/* Patient */}
              <div className='flex items-center gap-2.5'>
                <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200 flex-shrink-0' src={item.userData?.image} alt="" />
                <p className='text-gray-900 font-medium truncate'>{item.userData?.name}</p>
              </div>

              {/* Age */}
              <p className='max-sm:hidden font-medium'>
                {item.userData?.dob ? `${calculateAge(item.userData.dob)} yr` : 'N/A'}
              </p>

              {/* Date & Time */}
              <p className='font-medium text-gray-600'>
                {slotDateFormat(item.slotDate)},&nbsp;
                <span className='text-primary font-semibold'>{item.slotTime}</span>
              </p>

              {/* Doctor */}
              <div className='flex items-center gap-2.5'>
                <img className='w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200 flex-shrink-0' src={item.docData?.image} alt="" />
                <p className='text-gray-900 font-medium truncate'>{item.docData?.name}</p>
              </div>

              {/* Fees */}
              <p className='font-semibold text-gray-900'>{currency}{item.amount}</p>

              {/* Payment Details */}
              <div>
                <PaymentBadge item={item} onApprove={approveVietQR} />
              </div>

              {/* Actions */}
              <div className='flex items-center justify-center'>
                {item.cancelled ? (
                  <span className='text-red-500 text-xs font-semibold bg-red-50 border border-red-100 px-2.5 py-1 rounded-full'>Cancelled</span>
                ) : item.isCompleted ? (
                  <span className='text-green-600 text-xs font-semibold bg-green-50 border border-green-100 px-2.5 py-1 rounded-full'>Completed</span>
                ) : (
                  <button
                    onClick={() => cancelAppointment(item._id)}
                    className='w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-200'
                    title="Cancel Appointment"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className='text-center py-20 text-gray-400 font-medium'>
            There are no appointments in the system
          </div>
        )}

      </div>
    </div>
  )
}

export default AllAppointments