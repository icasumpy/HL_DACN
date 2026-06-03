import React, { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify'

const MyProfile = () => {

    /* Lấy đúng các biến hệ thống từ AppContext ra */
    const { backendUrl, token, userData, setUserData, loadUserProfileData } = useContext(AppContext)

    const [isEdit, setIsEdit] = useState(false)
    const [image, setImage] = useState(false)

    const updateUserProfileData = async () => {
        try {
            const formData = new FormData()

            formData.append('name', userData.name)
            formData.append('phone', userData.phone)
            formData.append('address', JSON.stringify(userData.address))
            formData.append('gender', userData.gender)
            formData.append('dob', userData.dob)

            image && formData.append('image', image)

            const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, { headers: { token } })

            if (data.success) {
                toast.success(data.message)
                await loadUserProfileData()
                setIsEdit(false)
                setImage(false)
            } else {
                toast.error(data.message)
            }
            
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }
    
    return userData && (
        <div className='w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>
            
            {/* HEADER TRANG HỒ SƠ */}
            <div className='flex items-center justify-between mb-6 pb-4 border-b border-gray-200/80'>
                <div>
                    <h1 className='text-2xl sm:text-3xl font-semibold text-gray-800 tracking-tight'>My Profile</h1>
                    <p className='text-xs sm:text-sm text-gray-400 mt-0.5'>Manage your personal information and account security</p>
                </div>
                
                {/* Cụm nút hành động góc phải trên */}
                <div className='flex items-center gap-2'>
                    {isEdit ? (
                        <>
                            <button 
                                onClick={() => { setIsEdit(false); setImage(false); loadUserProfileData(); }} 
                                className='px-4 py-1.5 border border-gray-300 text-gray-600 font-medium text-xs sm:text-sm rounded-lg hover:bg-gray-50 active:scale-95 transition-all shadow-sm'
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={updateUserProfileData} 
                                className='px-4 py-1.5 bg-primary text-white font-medium text-xs sm:text-sm rounded-lg hover:bg-primary/90 active:scale-95 transition-all shadow-sm'
                            >
                                Save Information
                            </button>
                        </>
                    ) : (
                        <button 
                            onClick={() => setIsEdit(true)} 
                            className='px-5 py-1.5 border border-primary text-primary hover:bg-primary hover:text-white font-medium text-xs sm:text-sm rounded-lg active:scale-95 transition-all shadow-sm'
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {/* KHỐI BỐ CỤC CHÍNH */}
            <div className='flex flex-col md:flex-row gap-8 items-start'>
                
                {/* CARD BÊN TRÁI: ẢNH ĐẠI DIỆN HỒ SƠ */}
                <div className='w-full md:w-64 bg-white p-6 rounded-xl border border-gray-200/80 shadow-sm flex flex-col items-center flex-shrink-0'>
                    <div className='relative w-36 h-36 rounded-full overflow-hidden border border-gray-200 bg-gray-50 shadow-inner group'>
                        {isEdit ? (
                            <label htmlFor="image" className='w-full h-full block cursor-pointer'>
                                <img className='w-full h-full object-cover opacity-70 group-hover:opacity-50 transition-all' src={image ? URL.createObjectURL(image) : userData.image} alt="Avatar" />
                                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-all'>
                                    <img className='w-7 invert drop-shadow' src={assets.upload_icon} alt="Upload" />
                                    <span className='text-[10px] text-white font-semibold mt-1'>Change Photo</span>
                                </div>
                                <input onChange={(e) => setImage(e.target.files[0])} type="file" id="image" hidden />
                            </label>
                        ) : (
                            <img className='w-full h-full object-cover' src={userData.image} alt="Avatar" />
                        )}
                    </div>
                    
                    {/* Tên người dùng hiển thị dưới ảnh */}
                    <div className='w-full text-center mt-4'>
                        {isEdit ? (
                            <input 
                                className='w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-1 text-center text-lg font-medium text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all' 
                                type="text" 
                                value={userData.name} 
                                onChange={e => setUserData(prev => ({ ...prev, name: e.target.value }))} 
                                placeholder="Your Name"
                            />
                        ) : (
                            <h2 className='text-xl font-semibold text-gray-800 truncate px-2'>{userData.name}</h2>
                        )}
                        <p className='text-xs text-gray-400 mt-1'>Patient Account</p>
                    </div>
                </div>

                {/* CARD BÊN PHẢI: CHI TIẾT THÔNG TIN LIÊN HỆ & CƠ BẢN */}
                <div className='flex-1 w-full space-y-6'>
                    
                    {/* KHỐI 1: CONTACT INFORMATION */}
                    <div className='bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm'>
                        <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 flex items-center gap-1.5'>
                            📍 Contact Information
                        </h3>
                        
                        <div className='grid grid-cols-1 sm:grid-cols-[1fr_2.5fr] gap-x-4 gap-y-3.5 text-sm items-center'>
                            <span className='font-medium text-gray-500sm:text-left'>Email Address:</span>
                            <span className='text-primary font-medium bg-blue-50/50 px-3 py-1 rounded-lg border border-blue-100/50 w-fit'>{userData.email}</span>
                            
                            <span className='font-medium text-gray-500'>Phone Number:</span>
                            {isEdit ? (
                                <input 
                                    className='w-full max-w-xs h-9 border border-gray-300 bg-white rounded-lg px-3 text-sm font-medium text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all' 
                                    type="text" 
                                    value={userData.phone} 
                                    onChange={e => setUserData(prev => ({ ...prev, phone: e.target.value }))} 
                                    placeholder="Phone Number"
                                />
                            ) : (
                                <span className='text-gray-800 font-medium pl-1'>{userData.phone || 'Not updated'}</span>
                            )}
                            
                            <span className='font-medium text-gray-500 items-start self-start pt-1.5'>Residential Address:</span>
                            {isEdit ? (
                                <div className='space-y-2 w-full max-w-md'>
                                    <input 
                                        className='h-9 border border-gray-300 bg-white rounded-lg px-3 w-full text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' 
                                        onChange={(e) => setUserData(prev => ({ ...prev, address: { ...prev.address, line1: e.target.value } }))} 
                                        value={userData.address.line1} 
                                        type="text" 
                                        placeholder="Address Line 1"
                                    />
                                    <input 
                                        className='h-9 border border-gray-300 bg-white rounded-lg px-3 w-full text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' 
                                        onChange={(e) => setUserData(prev => ({ ...prev, address: { ...prev.address, line2: e.target.value } }))} 
                                        value={userData.address.line2} 
                                        type="text" 
                                        placeholder="Address Line 2 (Optional)"
                                    />
                                </div>
                            ) : (
                                <div className='text-gray-700 bg-gray-50/80 p-3 rounded-lg border border-gray-100 flex flex-col gap-1 font-medium max-w-md w-full'>
                                    <span>{userData.address.line1 || 'No address line 1'}</span>
                                    {userData.address.line2 && <span className='text-xs text-gray-400 border-t border-gray-200/50 pt-1 mt-1'>{userData.address.line2}</span>}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* KHỐI 2: BASIC INFORMATION */}
                    <div className='bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm'>
                        <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 flex items-center gap-1.5'>
                            👤 Basic Information
                        </h3>
                        
                        <div className='grid grid-cols-1 sm:grid-cols-[1fr_2.5fr] gap-x-4 gap-y-3.5 text-sm items-center'>
                            <span className='font-medium text-gray-500'>Gender:</span>
                            {isEdit ? (
                                <select 
                                    className='w-32 h-9 bg-white border border-gray-300 px-2 rounded-lg text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all' 
                                    onChange={(e) => setUserData(prev => ({ ...prev, gender: e.target.value }))} 
                                    value={userData.gender}
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            ) : (
                                <span className='text-gray-800 font-medium pl-1'>{userData.gender}</span>
                            )}
                            
                            <span className='font-medium text-gray-500'>Birthday:</span>
                            {isEdit ? (
                                <input 
                                    className='w-40 h-9 bg-white border border-gray-300 px-3 rounded-lg text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all' 
                                    type="date" 
                                    onChange={(e) => setUserData(prev => ({ ...prev, dob: e.target.value }))} 
                                    value={userData.dob} 
                                />
                            ) : (
                                <span className='text-gray-800 font-medium pl-1'>{userData.dob}</span>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    ) 
}

export default MyProfile