'use client'
import React from 'react'
import { useSearchParams } from 'next/navigation'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '@/lib/supabase';

// PrintLayout for a thermal receipt printer
// Props: expects children or receipt data as props
const PrintLayout = () => {
  const searchParams = useSearchParams()
  const visitorID = searchParams.get('visitorID')
  const [visitor, setVisitor] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    if (!visitorID) {
      setError('No visitor ID provided.')
      setLoading(false)
      return
    }

    const fetchVisitor = async () => {
      try {
        const { data, error } = await supabase
          .from('visitorsdata')
          .select('*')
          .eq('visitors_id', visitorID)
          .single();

        if (error) throw error;

        if (data) {
          console.log('Visitor data received:', { 
            visitors_id: data.visitors_id, 
            id_image: data.id_image
          });

          // If id_image contains a filename (not a data URL), get public URL from storage
          if (data.id_image && typeof data.id_image === 'string' && !data.id_image.startsWith('data:') && !data.id_image.startsWith('http')) {
            try {
              console.log('Getting public URL for image:', data.id_image);
              const { data: { publicUrl } } = supabase.storage
                .from('visitor-ids')
                .getPublicUrl(data.id_image);
              
              if (publicUrl) {
                console.log('Public URL generated:', publicUrl);
                data.id_image = publicUrl;
              }
            } catch (storageError) {
              console.error('Error getting image public URL:', storageError);
              data.id_image = null;
            }
          }
          
          
          setVisitor(data);
          setError('');
          setLoading(false);
        } else {
          setError('Visitor not found.');
          setLoading(false);
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to fetch visitor data.');
        console.error('Fetch error:', err);
        setLoading(false);
      }
    };

    fetchVisitor();
  }, [visitorID])

  // Trigger print when visitor data is loaded and no error
  React.useEffect(() => {
    if (visitor && !loading && !error) {
      setTimeout(() => {
        window.print()
      }, 300) // slight delay to ensure render
    }
  }, [visitor, loading, error])

  if (loading) return <div>Loading...</div>
  if (error) return <div style={{ color: 'red' }}>{error}</div>
  if (!visitor) return null

  return (
    <div
      style={{
        width: '136px', // 48mm ≈ 136px at 72dpi (web/print safe), or 181px at 96dpi, but 136px is safe for most 48mm printers
        maxWidth: '100%',
        height: '210mm',
        margin: '0 auto',
        fontFamily: 'monospace',
        fontSize: '12px',
        background: '#fff',
        color: '#000',
        padding: '8px',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '12px', borderBottom: '2px solid #000', paddingBottom: '8px' }}>
        <strong style={{ fontSize: '16px', display: 'block', marginBottom: '4px' }}>VISITOR PASS</strong>
        <div style={{ fontSize: '10px', color: '#666' }}>Welcome to Our Institution</div>
      </div>
      <hr style={{ border: 'none', borderTop: '1px dashed #000', margin: '8px 0' }} />
      {/* ID Image */}
      {visitor.id_image && (
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <img 
            src={visitor.id_image} 
            alt="Visitor ID" 
            style={{ maxWidth: '100%', maxHeight: '100px', border: '1px solid #000', display: 'block' }} 
            onError={(e) => {
              console.error('Image failed to load');
              console.error('Image src length:', visitor.id_image?.length);
              console.error('Image src starts with:', visitor.id_image?.substring(0, 50));
              console.error('Full error event:', e);
              e.currentTarget.style.display = 'none';
            }}
            onLoad={() => {
              console.log('Image loaded successfully');
            }}
          />
        </div>
      )}
      <hr style={{ border: 'none', borderTop: '1px dashed #000', margin: '8px 0' }} />
      {/* QR Code */}
      <div style={{ textAlign: 'center', marginBottom: 8 }}>
        <QRCodeSVG value={visitor.visitors_id} size={70} />
      </div>
      {/* Content */}
      <div>
        <div>
          Visitor ID: <strong>{visitor.visitors_id}</strong>
        </div>
        <div>
          Name: {visitor.first_name} {visitor.middle_name} {visitor.last_name}
        </div>
        <div>Gender: {visitor.gender}</div>
        {/* Removed Age and Purpose fields as requested */}
        <div style={{ marginTop: '8px', marginBottom: '8px' }}>
          <div><strong>Offices to Visit</strong></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(Array.isArray(visitor.faculty_to_visit) ? visitor.faculty_to_visit : typeof visitor.faculty_to_visit === 'string' ? JSON.parse(visitor.faculty_to_visit) : []).map((item: any, idx: number) => {
              // item can be a string (old data) or object (new data)
              if (typeof item === 'object' && item !== null && 'office' in item) {
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '10px', marginBottom: '2px' }}>{item.office}</span>
                    {item.professor ? (
                      <span style={{ fontSize: '10px', marginBottom: '2px', fontWeight: 600 }}>{item.professor}</span>
                    ) : (
                      <span style={{ borderBottom: '1px solid #000', width: '100%', minWidth: 60, height: 12, display: 'block' }}>&nbsp;</span>
                    )}
                  </div>
                );
              } else {
                // fallback for old data: just show the office and a line
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '10px', marginBottom: '2px' }}>{item}</span>
                    <span style={{ borderBottom: '1px solid #000', width: '100%', minWidth: 60, height: 12, display: 'block' }}>&nbsp;</span>
                  </div>
                );
              }
            })}
          </div>
        </div>
        <div>Date: {new Date().toLocaleString()}</div>
      </div>
      <hr style={{ border: 'none', borderTop: '1px dashed #000', margin: '8px 0' }} />
      {/* Footer */}
      <div style={{ textAlign: 'center', fontSize: '10px', marginTop: '8px' }}>
        Powered by VisitorMonitoring
      </div>
    </div>
  )
}

export default PrintLayout