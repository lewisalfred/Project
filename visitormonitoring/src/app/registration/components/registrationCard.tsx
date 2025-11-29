'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation';
import Select from 'react-select';
import { supabase } from '@/lib/supabase';

const RegistrationCard = () => {
  const router = useRouter();
  const [selectedOffices, setSelectedOffices] = useState<string[]>([]);
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('Male');
  const [birthDate, setBirthDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedProfessors, setSelectedProfessors] = useState<{ [office: string]: string }>({});
  const [offices, setOffices] = useState<{ id: number; department: string }[]>([]);
  const [officeLoading, setOfficeLoading] = useState(true);
  const [officeError, setOfficeError] = useState('');
  const [idImage, setIdImage] = useState<File | null>(null);
  const [idImagePreview, setIdImagePreview] = useState<string>('');

  useEffect(() => {
    const fetchOffices = async () => {
      try {
        setOfficeLoading(true);
        setOfficeError('');
        const { data, error } = await supabase
          .from('offices')
          .select('id, department')
          .order('id', { ascending: true });

        if (error) throw error;
        setOffices(data || []);
      } catch (err: any) {
        setOfficeError(err?.message || 'Failed to fetch offices');
        console.error('Office fetch error:', err);
      } finally {
        setOfficeLoading(false);
      }
    };

    fetchOffices();
  }, []);

  const ProfessorSelect: React.FC<{
    officeId: string;
    value: string;
    onChange: (profId: string) => void;
  }> = ({ officeId, value, onChange }) => {
    const [professors, setProfessors] = useState<{ id: number; name: string }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const fetchProfessors = async () => {
        try {
          setLoading(true);
          const { data, error } = await supabase
            .from('professors')
            .select('id, first_name, middle_name, last_name')
            .eq('department', parseInt(officeId))
            .order('last_name', { ascending: true });

          if (error) throw error;
          const formattedProfs = (data || []).map(prof => ({
            id: prof.id,
            name: `${prof.first_name} ${prof.middle_name || ''} ${prof.last_name}`.trim()
          }));
          setProfessors(formattedProfs);
        } catch (err) {
          console.error('Professor fetch error:', err);
          setProfessors([]);
        } finally {
          setLoading(false);
        }
      };

      fetchProfessors();
    }, [officeId]);

    return (
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        required
        disabled={loading}
        style={{
          width: '100%',
          padding: '10px',
          border: '1px solid #ddd',
          borderRadius: '6px',
          fontSize: '14px',
          boxSizing: 'border-box'
        }}
      >
        <option value="">
          {loading ? 'Loading professors...' : 'Select Professor'}
        </option>
        {professors.map(prof => (
          <option key={prof.id} value={prof.name}>{prof.name}</option>
        ))}
      </select>
    );
  };

  const handleIdImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      setIdImage(file);
      setError('');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          const maxDim = 300;
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > maxDim) {
              height = (height * maxDim) / width;
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = (width * maxDim) / height;
              height = maxDim;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
          setIdImagePreview(compressedBase64);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const generateVisitorId = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const datePart = `VIS-${yyyy}${mm}${dd}-`;
    const randomPart = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return `${datePart}${randomPart}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    const visitors_id = generateVisitorId();

    try {
      const faculty_to_visit = selectedOffices.map(officeId => {
        const office = offices.find(o => String(o.id) === officeId);
        const profName = selectedProfessors[officeId];
        return {
          office: office?.department || officeId,
          professor: profName || null
        };
      });

      let imageBase64 = idImagePreview;
      let imageFileName = null;
      
      if (imageBase64 && imageBase64.startsWith('data:image/')) {
        const base64Match = imageBase64.split(',');
        if (base64Match.length > 1) {
          imageBase64 = base64Match[1];
          imageBase64 = imageBase64.trim();
          
          const binaryString = atob(imageBase64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: 'image/jpeg' });
          
          imageFileName = `${visitors_id}.jpg`;
          
          console.log('Uploading image to storage:', {
            fileName: imageFileName,
            blobSize: blob.size,
            blobType: blob.type
          });
          
          const { error: uploadError } = await supabase.storage
            .from('visitor-ids')
            .upload(imageFileName, blob, { upsert: true });
          
          if (uploadError) {
            console.error('Image upload error:', uploadError);
            throw new Error(`Failed to upload image: ${uploadError.message}`);
          }
          
          console.log('Image uploaded successfully');
        }
      }

      const insertData: any = {
        visitors_id,
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        address,
        phone,
        suffix: '',
        gender,
        birth_date: birthDate || null,
        purpose_of_visit: purpose,
        faculty_to_visit: JSON.stringify(faculty_to_visit),
      };
      
      if (imageFileName) {
        insertData.id_image = imageFileName;
      }
      
      const { data: visitorData, error: visitorError } = await supabase
        .from('visitorsdata')
        .insert([insertData])
        .select();

      if (visitorError) throw visitorError;

      const { error: logError } = await supabase
        .from('visitorslog')
        .insert([{
          visitors_id,
          time_in: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        }]);

      if (logError) throw logError;

      setSuccess(true);
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setGender('Male');
      setBirthDate('');
      setSelectedOffices([]);
      setPurpose('');
      setAddress('');
      setPhone('');
      setIdImage(null);
      setIdImagePreview('');
      setStep(1);
      router.push(`/registration/print?page=receipt&visitorID=${visitors_id}`);
    } catch (err: any) {
      setError(err?.message || 'Error occurred during registration');
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const isStep1Valid = firstName.trim() && lastName.trim() && phone.trim() && idImage;
  const isStep2Valid = selectedOffices.length > 0;
  const isStep3Valid = selectedOffices.every(office => selectedProfessors[office]);

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
    transition: 'all 0.3s ease'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
      padding: '40px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: 600,
        width: '100%',
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
          color: 'white',
          padding: '32px 24px',
          textAlign: 'center'
        }}>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: 700 }}>
            Visitor Registration
          </h1>
          <p style={{ margin: 0, fontSize: '14px', opacity: 0.9 }}>
            Step {step} of 3
          </p>
        </div>

        {/* Progress Bar */}
        <div style={{
          height: '4px',
          background: '#e0e0e0',
          position: 'relative'
        }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg, #d4af37 0%, #f4d03f 100%)',
            width: `${(step / 3) * 100}%`,
            transition: 'width 0.3s ease'
          }} />
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '32px 24px' }}>
          {success && (
            <div style={{
              background: '#d4edda',
              color: '#155724',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #c3e6cb'
            }}>
              ✓ Registration successful!
            </div>
          )}
          {error && (
            <div style={{
              background: '#f8d7da',
              color: '#721c24',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #f5c6cb'
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <>
              {[
                { label: 'First Name', key: 'firstName', value: firstName, setValue: setFirstName, required: true },
                { label: 'Middle Name', key: 'middleName', value: middleName, setValue: setMiddleName, required: false },
                { label: 'Last Name', key: 'lastName', value: lastName, setValue: setLastName, required: true },
                { label: 'Address', key: 'address', value: address, setValue: setAddress, required: true },
                { label: 'Phone Number', key: 'phone', value: phone, setValue: setPhone, required: true },
              ].map(({ label, key, value, setValue, required }) => (
                <div key={key} style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                    {label} {required && <span style={{ color: '#e74c3c' }}>*</span>}
                  </label>
                  <input
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    required={required}
                    style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = '#2a5298'}
                    onBlur={e => e.currentTarget.style.borderColor = '#e0e0e0'}
                  />
                </div>
              ))}

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                  Gender <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <select
                  value={gender}
                  onChange={e => setGender(e.target.value)}
                  required
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#2a5298'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e0e0e0'}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                  Upload Valid ID Image <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <input
                  type="file"
                  onChange={handleIdImageChange}
                  accept="image/*"
                  required
                  style={{
                    ...inputStyle,
                    border: '2px dashed #d4af37',
                    cursor: 'pointer',
                    padding: '20px 12px'
                  }}
                />
                <small style={{ color: '#999', fontSize: '12px', display: 'block', marginTop: '8px' }}>
                  JPG, PNG, GIF • Max 5MB
                </small>
                {idImagePreview && (
                  <div style={{ marginTop: '12px' }}>
                    <img src={idImagePreview} alt="Preview" style={{
                      maxWidth: '100%',
                      maxHeight: '150px',
                      borderRadius: '8px',
                      border: '1px solid #ddd'
                    }} />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' }}>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!isStep1Valid}
                  style={{
                    padding: '12px 28px',
                    background: !isStep1Valid ? '#ccc' : 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                    color: !isStep1Valid ? '#999' : '#1e3c72',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: !isStep1Valid ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Next →
                </button>
              </div>
            </>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                  Date of Visit
                </label>
                <input
                  type="text"
                  value={new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  readOnly
                  style={{ ...inputStyle, background: '#f5f5f5', color: '#666' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                  Purpose of Visit <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <input
                  type="text"
                  value={purpose}
                  onChange={e => setPurpose(e.target.value)}
                  required
                  placeholder="e.g., Meeting, Consultation"
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#667eea'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e0e0e0'}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#333', fontSize: '14px' }}>
                  Offices to Visit <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                {officeError && (
                  <div style={{
                    background: '#fff3cd',
                    color: '#856404',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '12px',
                    fontSize: '14px',
                    border: '1px solid #ffeaa7'
                  }}>
                    {officeError}
                  </div>
                )}
                {officeLoading ? (
                  <div style={{ color: '#999', padding: '20px', textAlign: 'center' }}>Loading offices...</div>
                ) : (
                  <Select
                    isMulti
                    options={offices.map(office => ({ value: String(office.id), label: office.department }))}
                    value={offices.filter(o => selectedOffices.includes(String(o.id))).map(o => ({ value: String(o.id), label: o.department }))}
                    onChange={opts => setSelectedOffices(Array.isArray(opts) ? opts.map((opt: any) => opt.value) : [])}
                    classNamePrefix="react-select"
                    placeholder="Select offices..."
                    styles={{
                      control: (base: any) => ({
                        ...base,
                        borderRadius: '8px',
                        borderColor: '#e0e0e0',
                        fontSize: '14px'
                      })
                    }}
                  />
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '28px' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{
                    padding: '12px 28px',
                    background: '#e0e0e0',
                    color: '#333',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={!isStep2Valid}
                  style={{
                    padding: '12px 28px',
                    background: !isStep2Valid ? '#ccc' : 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                    color: !isStep2Valid ? '#999' : '#1e3c72',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: !isStep2Valid ? 'not-allowed' : 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Next →
                </button>
              </div>
            </>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#333', fontWeight: 600 }}>
                  Assign Professors to Offices
                </h3>
                {selectedOffices.map((officeId) => {
                  const office = offices.find(o => String(o.id) === officeId);
                  return (
                    <div key={officeId} style={{
                      marginBottom: '16px',
                      padding: '16px',
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      background: '#f9f9f9'
                    }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#d4af37', fontSize: '14px' }}>
                        {office ? office.department : officeId}
                      </label>
                      <ProfessorSelect
                        officeId={officeId}
                        value={selectedProfessors[officeId] || ''}
                        onChange={profId => setSelectedProfessors(prev => ({ ...prev, [officeId]: profId }))}
                      />
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '28px' }}>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  style={{
                    padding: '12px 28px',
                    background: '#e0e0e0',
                    color: '#333',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  ← Previous
                </button>
                <button
                  type="submit"
                  disabled={!isStep3Valid || loading}
                  style={{
                    padding: '12px 28px',
                    background: !isStep3Valid || loading ? '#ccc' : 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                    color: '#1e3c72',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: !isStep3Valid || loading ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {loading ? '⏳ Registering...' : '✓ Complete Registration'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  )
}

export default RegistrationCard
