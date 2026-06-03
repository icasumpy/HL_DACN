import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'

const DoctorList = () => {

    const { doctors, aToken, getAllDoctors, changeAvailability } = useContext(AdminContext)

    useEffect(() => {
        if (aToken) {
            getAllDoctors()
        }
    }, [aToken])

    return (
        // Đstyle ĐÃ SỬA: Căn giữa khối, thay m-5 thành max-w và padding linh hoạt cho thoáng
        <div className='w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>
            
            {/* Đstyle ĐÃ SỬA: Đẩy tiêu đề ra chính giữa, font to và viết hoa chuẩn Admin */}
            <h1 className='pb-3 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
                All Doctors
            </h1>
            
            {/* Đstyle ĐÃ SỬA: Thay flex flex-wrap thành Grid responsive để các card bác sĩ đều nhau tăm tắp */}
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-6'>
                {
                    doctors && doctors.length > 0 ? (
                        doctors.map((item, index) => (
                            <div 
                                className='bg-white border border-indigo-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:translate-y-[-4px] transition-all duration-300 cursor-pointer group flex flex-col justify-between' 
                                key={index}
                            >
                                {/* Thêm aspect-square để ép ảnh bác sĩ về khung vuông đều tăm tắp */}
                                <div className='w-full aspect-square bg-indigo-50/50 overflow-hidden shadow-inner relative'>
                                    <img className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500' src={item.image} alt={item.name} />
                                </div>

                                <div className='p-4 flex-1 flex flex-col justify-between'>
                                    <div>
                                        <p className='text-gray-900 text-base font-semibold leading-snug group-hover:text-primary transition-colors'>{item.name}</p>
                                        <p className='text-zinc-500 text-xs font-medium mt-1 bg-zinc-50 border border-zinc-100 px-2 py-0.5 rounded w-fit'>{item.speciality}</p>
                                    </div>
                                    
                                    {/* Khu vực nút checkbox gạt trạng thái */}
                                    <div className='mt-4 pt-3 border-t border-gray-100 flex items-center gap-2 select-none'>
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
                                            {item.available ? 'Available (Đang khám)' : 'Unavailable (Tạm nghỉ)'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className='col-span-full text-center py-16 text-gray-400 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-200'>
                            There are no doctor in the system.
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default DoctorList