import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

// ─── Cấu hình VietQR ─────────────────────────────────────────
const VIETQR_BANK_ID   = 'VCB'           // Mã ngân hàng (MB Bank)
const VIETQR_ACCOUNT   = '1036858650'  // Số tài khoản của bạn
const VIETQR_ACCOUNT_NAME = 'NGUYEN THI MINH HAU' // Tên chủ tài khoản
// ──────────────────────────────────────────────────────────────

const MyAppointments = () => {

    const { backendUrl, token, getDoctorsData } = useContext(AppContext)
    const [appointments, setAppointments] = useState([])

    // State cho QR Modal
    const [qrModal, setQrModal]           = useState(null)  // { appointmentId, amount, docName }
    const [qrConfirming, setQrConfirming] = useState(false) // loading khi bấm "Đã chuyển khoản"
    const [qrImgLoaded, setQrImgLoaded]   = useState(false) // ảnh QR đã load xong chưa

    const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    const slotDateFormat = (slotDate) => {
        const dateArray = slotDate.split('_')
        return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
    }

    // ─── Format tiền VND ────────────────────────────────────
    const formatVND = (amount) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)

    // ─── Lấy danh sách lịch hẹn ─────────────────────────────
    const getUserApointments = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })
            if (data.success) {
                setAppointments([...data.appointments].reverse())
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // ─── Hủy lịch hẹn ───────────────────────────────────────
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
            console.log(error)
            toast.error(error.message)
        }
    }

    // ─── Mở Modal VietQR ────────────────────────────────────
    const openQrModal = (item) => {
        setQrImgLoaded(false)
        setQrModal({
            appointmentId: item._id,
            amount: item.amount,
            docName: item.docData.name,
            slotDate: item.slotDate,
            slotTime: item.slotTime,
        })
    }

    // ─── Đóng Modal ─────────────────────────────────────────
    const closeQrModal = () => {
        if (qrConfirming) return // chặn đóng khi đang xử lý
        setQrModal(null)
    }

    // ─── Xác nhận đã chuyển khoản ───────────────────────────
    const confirmPayment = async () => {
        if (!qrModal) return
        setQrConfirming(true)
        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/confirm-vietqr',
                { appointmentId: qrModal.appointmentId },
                { headers: { token } }
            )
            if (data.success) {
                toast.success('✅ Xác nhận thành công! Lịch hẹn đang chờ duyệt.')
                setQrModal(null)
                getUserApointments()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        } finally {
            setQrConfirming(false)
        }
    }

    // ─── Tạo URL ảnh QR VietQR ──────────────────────────────
    const getQrUrl = () => {
        if (!qrModal) return ''
        const addInfo = encodeURIComponent(`Thanh toan LH ${qrModal.appointmentId.slice(-8).toUpperCase()}`)
        const accName  = encodeURIComponent(VIETQR_ACCOUNT_NAME)
        return `https://img.vietqr.io/image/${VIETQR_BANK_ID}-${VIETQR_ACCOUNT}-qr_only.png?amount=${qrModal.amount}&addInfo=${addInfo}&accountName=${accName}`
    }

    useEffect(() => {
        if (token) getUserApointments()
    }, [token])

    // ─── Khóa scroll body khi modal mở ──────────────────────
    useEffect(() => {
        document.body.style.overflow = qrModal ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [qrModal])

    return (
        <div className='w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 text-gray-600'>

            <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
                My Appointments
            </p>

            <div className='mt-6 space-y-4'>
                {appointments && appointments.length > 0 ? (
                    appointments.map((item, index) => (
                        <div
                            key={index}
                            className='flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 bg-white border border-gray-200/80 rounded-xl shadow-sm hover:shadow-md transition-all items-start sm:items-center'
                        >
                            {/* Ảnh bác sĩ */}
                            <div className='w-28 h-28 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-indigo-50/60 flex-shrink-0 border border-gray-100 shadow-inner'>
                                <img className='w-full h-full object-cover' src={item.docData.image} alt={item.docData.name} />
                            </div>

                            {/* Thông tin chi tiết lịch hẹn */}
                            <div className='flex-1 text-sm text-gray-500 space-y-1 w-full'>
                                <p className='text-gray-900 font-semibold text-base leading-tight'>{item.docData.name}</p>
                                <p className='text-xs font-medium text-primary bg-blue-50/50 border border-blue-100/50 px-2 py-0.5 rounded w-fit'>
                                    {item.docData.speciality}
                                </p>
                                <div className='pt-1.5 text-xs text-gray-400 font-medium'>
                                    <p className='text-gray-700 font-semibold mb-0.5'>Address:</p>
                                    <p>{item.docData.address.line1}</p>
                                    {item.docData.address.line2 && <p>{item.docData.address.line2}</p>}
                                </div>
                                <p className='text-xs pt-1 text-gray-600 font-medium'>
                                    <span className='text-sm text-gray-800 font-semibold'>Date & Time:</span>{' '}
                                    <span className='text-primary font-semibold bg-blue-50/30 px-1.5 py-0.5 rounded border border-blue-100/30 ml-0.5'>
                                        {slotDateFormat(item.slotDate)}
                                    </span>{' '}
                                    | <span className='text-indigo-600 font-bold'>{item.slotTime}</span>
                                </p>
                            </div>

                            {/* Cột nhóm nút hành động */}
                            <div className='flex flex-col gap-2 w-full sm:w-auto sm:min-w-44 justify-end flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100'>

                                {/* ── Trạng thái thanh toán ── */}

                                {/* VietQR đã được admin duyệt */}
                                {!item.cancelled && item.payment && !item.isCompleted && (
                                    <button className='w-full py-2 border border-emerald-200 rounded-lg text-emerald-700 bg-emerald-50 font-semibold text-xs tracking-wide cursor-default flex items-center justify-center gap-1.5'>
                                        <span className='w-1.5 h-1.5 bg-emerald-500 rounded-full'></span>
                                        Paid (VietQR)
                                    </button>
                                )}

                                {/* VietQR đang chờ admin duyệt */}
                                {!item.cancelled && item.pendingPayment && !item.payment && !item.isCompleted && (
                                    <button className='w-full py-2 border border-amber-200 rounded-lg text-amber-700 bg-amber-50 font-semibold text-xs tracking-wide cursor-default flex items-center justify-center gap-1.5'>
                                        <span className='w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse'></span>
                                        Pending Approval (VietQR)
                                    </button>
                                )}

                                {/* Chưa thanh toán → sẽ đóng tiền mặt tại phòng khám */}
                                {!item.cancelled && !item.payment && !item.pendingPayment && !item.isCompleted && (
                                    <button
                                        onClick={() => openQrModal(item)}
                                        className='text-xs text-white font-semibold text-center w-full py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-sm shadow-blue-200 flex items-center justify-center gap-1.5'
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                        </svg>
                                        Pay Online (VietQR)
                                    </button>
                                )}

                                {/* Hoàn thành và đã thu tiền mặt */}
                                {item.isCompleted && item.payment && (
                                    <button className='w-full py-2 border border-blue-200 rounded-lg text-blue-700 bg-blue-50 font-semibold text-xs tracking-wide cursor-default flex items-center justify-center gap-1.5'>
                                        <span className='w-1.5 h-1.5 bg-blue-500 rounded-full'></span>
                                        Paid (Cash)
                                    </button>
                                )}

                                {/* Nút Hủy lịch */}
                                {!item.cancelled && !item.isCompleted && (
                                    <button
                                        onClick={() => cancelAppointment(item._id)}
                                        className='text-xs text-gray-500 font-medium text-center w-full py-2 border border-gray-200 rounded-lg bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-300 shadow-sm'
                                    >
                                        Cancel Appointment
                                    </button>
                                )}

                                {/* Đã hủy */}
                                {item.cancelled && !item.isCompleted && (
                                    <button className='w-full py-2 border border-red-200 rounded-lg text-red-500 bg-red-50/40 text-xs font-semibold cursor-default'>
                                        Appointment Cancelled
                                    </button>
                                )}

                                {/* Hoàn thành */}
                                {item.isCompleted && (
                                    <button className='w-full py-2 border border-green-200 rounded-lg text-green-600 bg-green-50/40 text-xs font-semibold cursor-default'>
                                        Completed
                                    </button>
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

            {/* ══════════════════════════════════════════
                QR PAYMENT MODAL
            ══════════════════════════════════════════ */}
            {qrModal && (
                <div
                    className='fixed inset-0 z-50 flex items-center justify-center p-4'
                    style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)' }}
                    onClick={closeQrModal}
                >
                    <div
                        className='relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-[fadeInScale_0.25s_ease-out]'
                        onClick={(e) => e.stopPropagation()}
                        style={{ animation: 'fadeInScale 0.22s ease-out' }}
                    >
                        {/* Header gradient */}
                        <div className='bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 flex items-center justify-between'>
                            <div>
                                <h2 className='text-white font-bold text-base'>Thanh toán VietQR</h2>
                                <p className='text-blue-100 text-xs mt-0.5'>Quét mã QR để thanh toán nhanh</p>
                            </div>
                            <button
                                onClick={closeQrModal}
                                className='text-white/70 hover:text-white transition-colors w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20'
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>

                        {/* Body */}
                        <div className='px-5 pt-4 pb-5'>

                            {/* Thông tin lịch hẹn */}
                            <div className='bg-slate-50 rounded-xl p-3 mb-4 border border-slate-100 space-y-1.5 text-xs'>
                                <div className='flex justify-between items-center'>
                                    <span className='text-gray-500'>Bác sĩ</span>
                                    <span className='font-semibold text-gray-800 text-right max-w-[60%] truncate'>{qrModal.docName}</span>
                                </div>
                                <div className='flex justify-between items-center'>
                                    <span className='text-gray-500'>Lịch hẹn</span>
                                    <span className='font-semibold text-gray-800'>
                                        {slotDateFormat(qrModal.slotDate)} – {qrModal.slotTime}
                                    </span>
                                </div>
                                <div className='flex justify-between items-center pt-1 border-t border-slate-200'>
                                    <span className='text-gray-500 font-medium'>Số tiền</span>
                                    <span className='font-bold text-indigo-600 text-sm'>{formatVND(qrModal.amount)}</span>
                                </div>
                            </div>

                            {/* QR Code */}
                            <div className='flex flex-col items-center'>
                                <div className='relative w-52 h-52 bg-gray-50 rounded-xl border-2 border-dashed border-blue-200 flex items-center justify-center overflow-hidden shadow-inner'>
                                    {/* Skeleton loading */}
                                    {!qrImgLoaded && (
                                        <div className='absolute inset-0 flex flex-col items-center justify-center gap-2'>
                                            <div className='w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin' style={{ borderWidth: 3 }}></div>
                                            <span className='text-xs text-gray-400'>Đang tải mã QR…</span>
                                        </div>
                                    )}
                                    <img
                                        src={getQrUrl()}
                                        alt='VietQR Code'
                                        className={`w-48 h-48 object-contain transition-opacity duration-300 ${qrImgLoaded ? 'opacity-100' : 'opacity-0'}`}
                                        onLoad={() => setQrImgLoaded(true)}
                                        onError={() => {
                                            setQrImgLoaded(true)
                                            toast.error('Không tải được mã QR. Vui lòng thử lại.')
                                        }}
                                    />
                                </div>

                                {/* Thông tin tài khoản */}
                                <div className='mt-3 text-center'>
                                    <p className='text-xs text-gray-500'>
                                        <span className='font-semibold text-gray-700'>{VIETQR_BANK_ID} Bank</span>
                                        {' · '}
                                        <span className='font-mono font-semibold text-gray-700'>{VIETQR_ACCOUNT}</span>
                                    </p>
                                    <p className='text-xs text-gray-400 mt-0.5'>{VIETQR_ACCOUNT_NAME}</p>
                                </div>

                                {/* Hướng dẫn */}
                                <div className='mt-3 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 w-full'>
                                    <p className='text-xs text-amber-700 text-center leading-relaxed'>
                                        📱 Mở app ngân hàng → Quét mã QR → Kiểm tra nội dung và số tiền → Xác nhận chuyển khoản
                                    </p>
                                </div>
                            </div>

                            {/* Nút xác nhận */}
                            <button
                                onClick={confirmPayment}
                                disabled={qrConfirming}
                                className={`mt-4 w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md
                                    ${qrConfirming
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                                        : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-green-200 hover:scale-[1.02]'
                                    }`}
                            >
                                {qrConfirming ? (
                                    <>
                                        <div className='w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin'></div>
                                        Đang xác nhận…
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                        </svg>
                                        Tôi đã chuyển khoản
                                    </>
                                )}
                            </button>

                            <p className='text-center text-xs text-gray-400 mt-2'>
                                Lịch hẹn sẽ được xác nhận sau khi admin duyệt
                            </p>
                        </div>
                    </div>

                    {/* CSS animation inline */}
                    <style>{`
                        @keyframes fadeInScale {
                            from { opacity: 0; transform: scale(0.92) translateY(12px); }
                            to   { opacity: 1; transform: scale(1)    translateY(0);    }
                        }
                    `}</style>
                </div>
            )}
        </div>
    )
}

export default MyAppointments