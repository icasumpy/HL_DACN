import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { assets } from '../../assets/assets'
import { toast } from 'react-toastify'
import axios from 'axios'

// ── Input Field component dùng lại trong Modal ───────────────────────────────
const Field = ({ label, children }) => (
    <div className='flex flex-col gap-1.5'>
        <p className='text-xs font-semibold text-gray-600 uppercase tracking-wide'>{label}</p>
        {children}
    </div>
)

const inputCls = 'h-10 border border-gray-200 rounded-lg px-3 outline-none text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all bg-gray-50 focus:bg-white'
const selectCls = `${inputCls} cursor-pointer font-medium text-gray-700`
// ─────────────────────────────────────────────────────────────────────────────

const DoctorList = () => {

    const { doctors, aToken, getAllDoctors, changeAvailability, backendUrl } = useContext(AdminContext)

    // ── Modal state ───────────────────────────────────────────────────────────
    const [editModal, setEditModal] = useState(null)   // null | doctor object
    const [submitting, setSubmitting] = useState(false)
    const [deleting, setDeleting] = useState(false)

    // ── Form fields ───────────────────────────────────────────────────────────
    const [docImg, setDocImg]         = useState(null)
    const [name, setName]             = useState('')
    const [email, setEmail]           = useState('')
    const [newPassword, setNewPassword] = useState('') // để trống = giữ nguyên pass cũ
    const [experience, setExperience] = useState('1 Year')
    const [fees, setFees]             = useState('')
    const [about, setAbout]           = useState('')
    const [speciality, setSpeciality] = useState('General physician')
    const [degree, setDegree]         = useState('')
    const [address1, setAddress1]     = useState('')
    const [address2, setAddress2]     = useState('')

    useEffect(() => {
        if (aToken) getAllDoctors()
    }, [aToken])

    // Lock scroll khi modal mở
    useEffect(() => {
        document.body.style.overflow = editModal ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [editModal])

    // ── Mở modal và pre-fill dữ liệu ─────────────────────────────────────────
    const openEdit = (doc) => {
        setEditModal(doc)
        setDocImg(null)
        setName(doc.name || '')
        setEmail(doc.email || '')
        setNewPassword('')                          // luôn để trống khi mở
        setExperience(doc.experience || '1 Year')
        setFees(doc.fees || '')
        setAbout(doc.about || '')
        setSpeciality(doc.speciality || 'General physician')
        setDegree(doc.degree || '')
        setAddress1(doc.address?.line1 || '')
        setAddress2(doc.address?.line2 || '')
    }

    const closeEdit = () => { if (!submitting && !deleting) setEditModal(null) }

    // ── Cập nhật bác sĩ ──────────────────────────────────────────────────────
    const handleUpdate = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const formData = new FormData()
            formData.append('docId',       editModal._id)
            formData.append('name',        name)
            formData.append('email',       email)
            formData.append('password',    newPassword)   // rỗng = backend giữ nguyên
            formData.append('experience',  experience)
            formData.append('fees',        fees)
            formData.append('about',       about)
            formData.append('speciality',  speciality)
            formData.append('degree',      degree)
            formData.append('address1',    address1)
            formData.append('address2',    address2)
            if (docImg) formData.append('image', docImg)

            const { data } = await axios.post(
                backendUrl + '/api/admin/update-doctor',
                formData,
                { headers: { aToken } }
            )

            if (data.success) {
                toast.success('✅ Cập nhật bác sĩ thành công!')
                setEditModal(null)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }
        } catch (err) {
            toast.error(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    // ── Xóa bác sĩ ───────────────────────────────────────────────────────────
    const handleDelete = async () => {
        if (!window.confirm(`Are you sure to delete Dr. ${editModal.name}?\nThis action cannot be undone.`)) return
        setDeleting(true)
        try {
            const { data } = await axios.post(
                backendUrl + '/api/admin/delete-doctor',
                { docId: editModal._id },
                { headers: { aToken } }
            )
            if (data.success) {
                toast.success('🗑️ Đã xóa bác sĩ thành công!')
                setEditModal(null)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }
        } catch (err) {
            toast.error(err.message)
        } finally {
            setDeleting(false)
        }
    }

    return (
        <div className='w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 text-gray-600'>

            <h1 className='pb-3 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
                All Doctors
            </h1>

            <div className='w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-6'>
                {doctors && doctors.length > 0 ? (
                    doctors.map((item, index) => (
                        <div
                            key={index}
                            className='bg-white border border-indigo-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:translate-y-[-4px] transition-all duration-300 group flex flex-col justify-between'
                        >
                            {/* Ảnh */}
                            <div className='w-full aspect-square bg-indigo-50/50 overflow-hidden relative'>
                                <img
                                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                                    src={item.image}
                                    alt={item.name}
                                />
                                {/* Nút Edit overlay */}
                                <button
                                    onClick={() => openEdit(item)}
                                    className='absolute top-2 right-2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-500 hover:text-primary hover:bg-white hover:scale-110 transition-all duration-200 opacity-0 group-hover:opacity-100'
                                    title='Edit Doctor'
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </button>
                            </div>

                            <div className='p-4 flex-1 flex flex-col justify-between'>
                                <div>
                                    <p className='text-gray-900 text-base font-semibold leading-snug group-hover:text-primary transition-colors'>{item.name}</p>
                                    <p className='text-zinc-500 text-xs font-medium mt-1 bg-zinc-50 border border-zinc-100 px-2 py-0.5 rounded w-fit'>{item.speciality}</p>
                                </div>

                                {/* Availability + nút Edit dưới card */}
                                <div className='mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 select-none'>
                                    <div className='flex items-center gap-2'>
                                        <input
                                            id={`avail-${item._id || index}`}
                                            onChange={() => changeAvailability(item._id)}
                                            type="checkbox"
                                            checked={!!item.available}
                                            className='w-4 h-4 accent-primary cursor-pointer'
                                        />
                                        <label
                                            htmlFor={`avail-${item._id || index}`}
                                            className={`text-xs font-semibold cursor-pointer transition-colors ${item.available ? 'text-green-600' : 'text-red-400'}`}
                                        >
                                            {item.available ? 'Available' : 'Unavailable'}
                                        </label>
                                    </div>

                                    {/* Nút Edit luôn hiện ở đây */}
                                    <button
                                        onClick={() => openEdit(item)}
                                        className='flex items-center gap-1 text-xs font-semibold text-primary border border-primary/30 bg-primary/5 hover:bg-primary hover:text-white px-2.5 py-1 rounded-lg transition-all duration-200 active:scale-95'
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className='col-span-full text-center py-16 text-gray-400 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-200'>
                        There are no doctors in the system.
                    </div>
                )}
            </div>

            {/* ══════════════════════════════════════════════════════════════
                EDIT DOCTOR MODAL
            ══════════════════════════════════════════════════════════════ */}
            {editModal && (
                <div
                    className='fixed inset-0 z-50 flex items-center justify-center p-4'
                    style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(5px)' }}
                    onClick={closeEdit}
                >
                    <div
                        className='relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden'
                        style={{ animation: 'fadeInScale .22s ease-out' }}
                        onClick={e => e.stopPropagation()}
                    >
                        {/* ── Modal Header ── */}
                        <div className='bg-gradient-to-r from-primary to-indigo-600 px-6 py-4 flex items-center justify-between flex-shrink-0'>
                            <div className='flex items-center gap-3'>
                                <div className='w-9 h-9 rounded-full bg-white/20 flex items-center justify-center'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className='text-white font-bold text-base'>Edit Doctor</h2>
                                    <p className='text-blue-100 text-xs mt-0.5 truncate max-w-xs'>{editModal.name}</p>
                                </div>
                            </div>
                            <button
                                onClick={closeEdit}
                                className='w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors'
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>

                        {/* ── Modal Body (scrollable) ── */}
                        <form onSubmit={handleUpdate} className='overflow-y-auto flex-1 px-6 py-5 space-y-5'>

                            {/* Upload ảnh */}
                            <div className='flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100'>
                                <label htmlFor='edit-doc-img' className='relative block cursor-pointer group rounded-full overflow-hidden w-16 h-16 bg-white border-2 border-dashed border-gray-300 hover:border-primary transition-colors shadow-inner flex-shrink-0'>
                                    <img
                                        className='w-full h-full object-cover'
                                        src={docImg ? URL.createObjectURL(docImg) : editModal.image}
                                        alt=""
                                    />
                                    <div className='absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-full'>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                </label>
                                <input onChange={e => setDocImg(e.target.files[0])} type="file" id='edit-doc-img' accept="image/*" hidden />
                                <div>
                                    <p className='text-sm font-semibold text-gray-700'>Profile Photo</p>
                                    <p className='text-xs text-gray-400 mt-0.5'>Click ảnh để thay đổi (tuỳ chọn)</p>
                                </div>
                            </div>

                            {/* 2 cột thông tin */}
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                <Field label="Doctor Name">
                                    <input className={inputCls} type="text" value={name} onChange={e => setName(e.target.value)} placeholder='Full name' required />
                                </Field>
                                <Field label="Email">
                                    <input className={inputCls} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder='Email address' required />
                                </Field>
                                <Field label="New Password">
                                    <div className='relative'>
                                        <input
                                            className={inputCls + ' w-full pr-10'}
                                            type="password"
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            placeholder='(Leave blank to keep current password)'
                                            autoComplete='new-password'
                                        />
                                        {newPassword && (
                                            <button
                                                type='button'
                                                onClick={() => setNewPassword('')}
                                                className='absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors'
                                                title='Clear password'
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                    {newPassword && (
                                        <p className='text-xs text-amber-600 flex items-center gap-1 mt-1'>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                                            </svg>
                                            Mật khẩu mới sẽ được ghi đè sau khi lưu
                                        </p>
                                    )}
                                </Field>
                                <Field label="Experience">
                                    <select className={selectCls} value={experience} onChange={e => setExperience(e.target.value)}>
                                        {['1 Year','2 Years','3 Years','4 Years','5 Years','6 Years','7 Years','8 Years','9 Years','10 Years'].map(y => (
                                            <option key={y} value={y}>{y}</option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Consultation Fees">
                                    <input className={inputCls} type="number" value={fees} onChange={e => setFees(e.target.value)} placeholder='Amount' required />
                                </Field>
                                <Field label="Speciality">
                                    <select className={selectCls} value={speciality} onChange={e => setSpeciality(e.target.value)}>
                                        {['General physician','Gynecologist','Dermatologist','Pediatricians','Neurologist','Gastroenterologist'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Education / Degree">
                                    <input className={inputCls} type="text" value={degree} onChange={e => setDegree(e.target.value)} placeholder='e.g. MBBS, MD' required />
                                </Field>
                                <Field label="Address Line 1">
                                    <input className={inputCls} type="text" value={address1} onChange={e => setAddress1(e.target.value)} placeholder='Street / Clinic address' required />
                                </Field>
                                <Field label="Address Line 2">
                                    <input className={inputCls} type="text" value={address2} onChange={e => setAddress2(e.target.value)} placeholder='City / District' />
                                </Field>
                            </div>

                            <Field label="About Doctor">
                                <textarea
                                    className='border border-gray-200 rounded-lg px-3 py-2.5 outline-none text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all bg-gray-50 focus:bg-white resize-none'
                                    rows={3}
                                    value={about}
                                    onChange={e => setAbout(e.target.value)}
                                    placeholder='Brief introduction about the doctor...'
                                    required
                                />
                            </Field>

                            {/* ── Action Buttons ── */}
                            <div className='flex gap-3 pt-2 border-t border-gray-100'>
                                {/* Delete */}
                                <button
                                    type='button'
                                    onClick={handleDelete}
                                    disabled={deleting || submitting}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 border
                                        ${deleting
                                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                            : 'border-red-200 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white hover:border-red-600 active:scale-95 shadow-sm'
                                        }`}
                                >
                                    {deleting ? (
                                        <><div className='w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin'></div>Deleting…</>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Delete Doctor
                                        </>
                                    )}
                                </button>

                                {/* Update */}
                                <button
                                    type='submit'
                                    disabled={submitting || deleting}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-md
                                        ${submitting
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                                            : 'bg-gradient-to-r from-primary to-indigo-600 text-white hover:from-primary/90 hover:to-indigo-700 active:scale-95 shadow-primary/30'
                                        }`}
                                >
                                    {submitting ? (
                                        <><div className='w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin'></div>Updating…</>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                            </svg>
                                            Update Doctor
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>
                    </div>

                    <style>{`
                        @keyframes fadeInScale {
                            from { opacity:0; transform:scale(.93) translateY(14px); }
                            to   { opacity:1; transform:scale(1)   translateY(0);    }
                        }
                    `}</style>
                </div>
            )}
        </div>
    )
}

export default DoctorList