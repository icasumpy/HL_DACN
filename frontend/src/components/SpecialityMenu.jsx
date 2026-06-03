import React from 'react'
import { specialityData } from '../assets/assets';
import { Link } from 'react-router-dom';

const SpecialityMenu = () => {
    return (
        <div className='flex flex-col items-center gap-4 py-16 text-gray-800' id='speciality'>
            <h1 className='text-3xl font-medium'>Find by Speciality</h1>
            <p className='sm:w-1/3 text-center text-sm'>Simply browse through our extensive list of trusted doctors, schedule your appointment hassle-free.</p>
            
            {/* Thêm class để ẩn thanh cuộn thô trên các trình duyệt */}
            <div className='flex sm:justify-center gap-4 pt-5 w-full overflow-x-auto scrollbar-none'>
                {specialityData.map((item, index)=>(
                    // Đstyle ĐÃ SỬA: Đổi dấu nháy đơn thành dấu huyền ``, sửa chữ tránlate thành translate chuẩn chính tả
                    <Link 
                        key={index}
                        onClick={() => window.scrollTo(0, 0)} 
                        to={`/doctors/${item.speciality}`}
                        className='flex flex-col items-center text-xs cursor-pointer flex-shrink-0 hover:-translate-y-2.5 transition-all duration-500 group' 
                    >
                        {/* Thêm hiệu ứng phóng to nhẹ ảnh khi hover cho sinh động */}
                        <img className='w-16 sm:w-24 mb-2 group-hover:scale-105 transition-transform duration-300' src={item.image} alt={item.speciality} />
                        <p className='text-gray-600 font-medium group-hover:text-primary transition-colors'>{item.speciality}</p>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default SpecialityMenu