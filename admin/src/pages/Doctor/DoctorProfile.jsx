import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

const DoctorProfile = () => {

  const { dToken, profileData, setProfileData, getProfileData, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)

  const [isEdit, setIsEdit] = useState(false)

  const updateProfile = async () => {
    try {
      const updateData = {
        address: profileData.address,
        fees: profileData.fees,
        available: profileData.available
      }

      const { data } = await axios.post(backendUrl + '/api/doctor/update-profile', updateData, { headers: { dToken } })

      if (data.success) {
        toast.success(data.message)
        setIsEdit(false)
        getProfileData()
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
      console.log(error)
    }
  }

  useEffect(() => {
    if (dToken) {
      getProfileData()
    }
  }, [dToken])

  return profileData && (
    <div className='w-full max-w-5xl mx-auto p-4 md:p-6 lg:p-8 animate-fadeIn text-gray-600'>
      
      {/* PROFILE HEADER */}
      <div className='flex items-center justify-between mb-6 pb-4 border-b border-gray-200'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-semibold text-gray-800 tracking-tight'>Profile Information</h1>
          <p className='text-xs sm:text-sm text-gray-400 mt-0.5'>Manage doctor display information and availability status</p>
        </div>
        
        {/* ACTION BUTTONS */}
        <div className='flex items-center gap-2'>
          {isEdit ? (
            <>
              <button 
                onClick={() => { setIsEdit(false); getProfileData(); }} 
                className='px-4 py-1.5 border border-gray-300 text-gray-600 font-medium text-xs sm:text-sm rounded-lg hover:bg-gray-50 active:scale-95 transition-all shadow-sm'
              >
                Cancel
              </button>
              <button 
                onClick={updateProfile} 
                className='px-4 py-1.5 bg-primary text-white font-medium text-xs sm:text-sm rounded-lg hover:bg-primary/90 active:scale-95 transition-all shadow-sm'
              >
                Save Changes
              </button>
            </>
          ) : (
            <button 
              onClick={() => setIsEdit(true)} 
              className='px-4 py-1.5 border border-primary text-primary hover:bg-primary hover:text-white font-medium text-xs sm:text-sm rounded-lg active:scale-95 transition-all shadow-sm flex items-center gap-1.5'
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className='flex flex-col lg:flex-row gap-6 items-start'>
        
        {/* LEFT CARD: AVATAR & AVAILABILITY STATUS */}
        <div className='w-full lg:w-72 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center flex-shrink-0'>
          <div className='w-full aspect-square max-w-[220px] rounded-lg overflow-hidden bg-blue-50 border border-gray-100 shadow-inner relative'>
            <img className='w-full h-full object-cover shadow-sm' src={profileData.image} alt="Doctor" />
          </div>
          
          <h2 className='text-xl font-medium text-gray-800 mt-4 text-center leading-tight'>{profileData.name}</h2>
          <p className='text-xs font-medium text-primary bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full mt-1.5'>{profileData.speciality}</p>

          <div className='w-full border-t border-gray-100 mt-5 pt-4'>
            <label 
              htmlFor="available" 
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-all select-none ${isEdit ? 'cursor-pointer hover:bg-gray-50' : 'bg-gray-50/50'} ${profileData.available ? 'border-green-200 bg-green-50/20' : 'border-red-100 bg-red-50/20'}`}
            >
              <span className='text-xs font-medium text-gray-600'>Working Status:</span>
              <div className='flex items-center gap-2'>
                <input 
                  onChange={() => isEdit && setProfileData(prev => ({ ...prev, available: !prev.available }))} 
                  checked={profileData.available} 
                  type="checkbox" 
                  id="available"
                  className='w-4 h-4 accent-primary cursor-pointer'
                  disabled={!isEdit}
                />
                <span className={`text-xs font-semibold ${profileData.available ? 'text-green-600' : 'text-red-500'}`}>
                  {profileData.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* RIGHT CARD: DETAILED INFORMATION */}
        <div className='flex-1 w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6'>
          
          {/* SECTION 1: PROFESSIONAL INFO */}
          <div>
            <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-2'>Professional Information</h3>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100'>
              <div>
                <p className='text-xs text-gray-400'>Degree</p>
                <p className='text-sm font-medium text-gray-800 mt-0.5'>{profileData.degree}</p>
              </div>
              <div>
                <p className='text-xs text-gray-400'>Experience</p>
                <p className='text-sm font-medium text-gray-800 mt-0.5'>{profileData.experience}</p>
              </div>
            </div>
          </div>

          {/* SECTION 2: ABOUT STATEMENT */}
          <div className='border-t border-gray-100 pt-5'>
            <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-2'>About:</h3>
            <p className='text-sm leading-relaxed text-gray-600 bg-gray-50/50 p-4 rounded-lg border border-gray-100 max-w-2xl'>
              {profileData.about || 'No about statement provided.'}
            </p>
          </div>

          {/* SECTION 3: APPOINTMENT FEE & ADDRESS */}
          <div className='border-t border-gray-100 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-6'>
            
            {/* Appointment Fee Column */}
            <div className='sm:col-span-1'>
              <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-2'>Appointment fee:</h3>
              <div className='relative flex items-center h-10 w-full'>
                {isEdit ? (
                  <div className='relative w-full shadow-sm rounded-lg'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 font-medium text-sm'>
                      {currency}
                    </div>
                    <input 
                      type="number" 
                      className='w-full h-10 border border-gray-300 bg-white rounded-lg pl-8 pr-3 text-sm font-medium text-gray-800 outline-none focus:border-primary' 
                      onChange={(e) => setProfileData(prev => ({ ...prev, fees: e.target.value }))} 
                      value={profileData.fees} 
                    />
                  </div>
                ) : (
                  <p className='text-base font-semibold text-gray-900 bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg text-primary'>
                    {currency} {profileData.fees}
                  </p>
                )}
              </div>
            </div>

            {/* Clinic Address Column */}
            <div className='sm:col-span-2'>
              <h3 className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-2'>Address:</h3>
              <div className='space-y-2 w-full'>
                {isEdit ? (
                  <>
                    <input 
                      type="text" 
                      className='h-10 border border-gray-300 bg-white rounded-lg px-3 w-full text-sm outline-none focus:border-primary shadow-sm' 
                      onChange={(e) => setProfileData(prev => ({ ...prev, address: { ...prev.address, line1: e.target.value } }))} 
                      value={profileData.address.line1} 
                      placeholder="Address Line 1"
                    />
                    <input 
                      type="text" 
                      className='h-10 border border-gray-300 bg-white rounded-lg px-3 w-full text-sm outline-none focus:border-primary shadow-sm' 
                      onChange={(e) => setProfileData(prev => ({ ...prev, address: { ...prev.address, line2: e.target.value } }))} 
                      value={profileData.address.line2} 
                      placeholder="Address Line 2"
                    />
                  </>
                ) : (
                  <div className='text-sm bg-gray-50/50 p-3 rounded-lg border border-gray-100 flex flex-col gap-1 font-medium text-gray-700'>
                    <span>{profileData.address.line1}</span>
                    {profileData.address.line2 && <span>{profileData.address.line2}</span>}
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  )
}

export default DoctorProfile