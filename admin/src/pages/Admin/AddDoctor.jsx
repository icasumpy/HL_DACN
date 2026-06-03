import React, { useContext, useState } from 'react'
import { assets } from '../../assets/assets'
import { AdminContext } from '../../context/AdminContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const AddDoctor = () => {

        const [docImg, setDocImg] = useState(false)
        const [name, setName] = useState('')
        const [email, setEmail] = useState('')
        const [password, setPassword] = useState('')
        const [experience, setExperience] = useState('1 Year')
        const [fees, setFees] = useState('')
        const [about, setAbout] = useState('')
        const [speciality, setSpeciality] = useState('General physician')
        const [degree, setDegree] = useState('')
        const [address1, setAddress1] = useState('')
        const [address2, setAddress2] = useState('')

        const { backendUrl, aToken } = useContext(AdminContext)

        const onSubmitHandler = async (event) => {
            event.preventDefault()

            try {
                if (!docImg) {
                    return toast.error('Image Not Selected')
                }

                const formData = new FormData()

                formData.append('image', docImg)
                formData.append('name', name)
                formData.append('email', email)
                formData.append('password', password)
                formData.append('experience', experience)
                formData.append('fees', Number(fees))
                formData.append('about', about)
                formData.append('speciality', speciality)
                formData.append('degree', degree)
                formData.append('address', JSON.stringify({ line1: address1, line2: address2 }))

                // Log FormData kiểm tra dữ liệu
                formData.forEach((value, key) => {
                    console.log(`${key} : ${value}`);
                })

                const { data } = await axios.post(backendUrl + '/api/admin/add-doctor', formData, { headers: { aToken } })

                if (data.success) {
                    toast.success(data.message)
                    setDocImg(false)
                    setName('')
                    setPassword('')
                    setEmail('')
                    setAddress1('')
                    setAddress2('')
                    setDegree('')
                    setAbout('')
                    setFees('')
                } else {
                    toast.error(data.message)
                }

            } catch (error) {
                toast.error(error.message)
                console.error(error)
            }
        }

    return (
        // ĐẢ SỬA: Thay m-5 thành mx-auto để căn giữa layout, giới hạn max-w-5xl cho cân đối
        <form onSubmit={onSubmitHandler} className='w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn text-gray-600'>

            {/* ĐOẠN ĐÃ SỬA: Đưa tiêu đề ra chính giữa trang, viết hoa rành mạch */}
            <p className='pb-3 mt-4 text-xl sm:text-2xl font-semibold text-gray-800 border-b border-gray-200 text-center tracking-wide uppercase'>
                Add Doctor
            </p>

            <div className='bg-white p-6 sm:p-8 border border-gray-200 rounded-xl shadow-sm mt-6 max-h-[85vh] overflow-y-auto space-y-6'>
                
                {/* KHỐI TẢI ẢNH ĐẠI DIỆN */}
                <div className='flex items-center gap-4 text-gray-500 bg-gray-50/60 p-4 rounded-xl border border-gray-100 w-fit shadow-inner'>
                    <label htmlFor="doc-img" className='relative block cursor-pointer group rounded-full overflow-hidden w-16 h-16 bg-white border border-gray-200 shadow-sm'>
                        <img className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300' src={docImg ? URL.createObjectURL(docImg) : assets.upload_area} alt="Upload area" />
                    </label>
                    <input onChange={(e) => setDocImg(e.target.files[0])} type="file" id="doc-img" hidden />
                    <p className='text-xs font-medium text-gray-400 leading-tight'>Upload doctor <br /><span className='text-gray-600 font-semibold text-sm'>profile picture</span></p>
                </div>

                {/* KHỐI ĐIỀN THÔNG TIN HAI BÊN */}
                <div className='flex flex-col lg:flex-row items-start gap-6 sm:gap-10 text-sm'>
                    
                    {/* CỘT BÊN TRÁI */}
                    <div className='w-full lg:flex-1 flex flex-col gap-4.5 space-y-4'>
                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Doctor Name</p>
                            <input onChange={(e) => setName(e.target.value)} value={name} className='h-10 border border-gray-300 rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="text" placeholder='Name' required />
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Doctor Email</p>
                            <input onChange={(e) => setEmail(e.target.value)} value={email} className='h-10 border border-gray-300 rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="email" placeholder='Email' required />
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Doctor Password</p>
                            <input onChange={(e) => setPassword(e.target.value)} value={password} className='h-10 border border-gray-300 rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="password" placeholder='Password' required />
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Experience</p>
                            <select onChange={(e) => setExperience(e.target.value)} value={experience} className='h-10 border border-gray-300 bg-white rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm font-medium text-gray-700 cursor-pointer'>
                                <option value="1 Year">1 Year</option>
                                <option value="2 Years">2 Years</option>
                                <option value="3 Years">3 Years</option>
                                <option value="4 Years">4 Years</option>
                                <option value="5 Years">5 Years</option>
                                <option value="6 Years">6 Years</option>
                                <option value="7 Years">7 Years</option>
                                <option value="8 Years">8 Years</option>
                                <option value="9 Years">9 Years</option>
                                <option value="10 Years">10 Years</option>
                            </select>
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Fees</p>
                            <input onChange={(e) => setFees(e.target.value)} value={fees} className='h-10 border border-gray-300 rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="number" placeholder='Fees amount' required />
                        </div>
                    </div>

                    {/* CỘT BÊN PHẢI */}
                    <div className='w-full lg:flex-1 flex flex-col gap-4.5 space-y-4'>
                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Speciality</p>
                            {/* ĐÃ SỬA: Bổ sung thuộc tính value={speciality} bị thiếu để đồng bộ trạng thái khi form reset */}
                            <select onChange={(e) => setSpeciality(e.target.value)} value={speciality} className='h-10 border border-gray-300 bg-white rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm font-medium text-gray-700 cursor-pointer'>
                                <option value="General physician">General physician</option>
                                <option value="Gynecologist">Gynecologist</option>
                                <option value="Dermatologist">Dermatologist</option>
                                <option value="Pediatricians">Pediatricians</option>
                                <option value="Neurologist">Neurologist</option>
                                <option value="Gastroenterologist">Gastroenterologist</option>
                            </select>
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Education</p>
                            <input onChange={(e) => setDegree(e.target.value)} value={degree} className='h-10 border border-gray-300 rounded-lg px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="text" placeholder='Education degree' required />
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <p className='font-medium text-gray-700'>Address</p>
                            <div className='space-y-2 w-full'>
                                <input onChange={(e) => setAddress1(e.target.value)} value={address1} className='h-10 border border-gray-300 rounded-lg px-3 w-full outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="text" placeholder='Address Line 1' required />
                                <input onChange={(e) => setAddress2(e.target.value)} value={address2} className='h-10 border border-gray-300 rounded-lg px-3 w-full outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' type="text" placeholder='Address Line 2' required />
                            </div>
                        </div>
                    </div>

                </div>

                {/* VÙNG GIỚI THIỆU BÁC SĨ */}
                <div className='text-sm flex flex-col gap-1.5'>
                    <p className='font-medium text-gray-700'>About Doctor</p>
                    <textarea onChange={(e) => setAbout(e.target.value)} value={about} className='w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm' placeholder='Write a brief introduction about the doctor...' rows={4} required />
                </div>

                {/* NÚT SUBMIT FORM */}
                <div className='pt-2'>
                    <button type='submit' className='bg-primary text-white font-medium text-sm px-10 py-2.5 rounded-lg hover:bg-primary/90 active:scale-95 transition-all shadow-md tracking-wide'>
                        Add Doctor
                    </button>
                </div>

            </div>

        </form>
    )
}

export default AddDoctor