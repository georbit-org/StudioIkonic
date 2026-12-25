'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  KeyRound,
  Building,
  Sparkles,
  BarChart3,
  UserCheck,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import { useMockDb } from '@/lib/mock/store';
import { useFeedback } from '@/lib/mock/feedback';
import { api } from '@/lib/client/api';

export default function AdminSettingsPage() {
  const { state, updateSettings, uploadImage } = useMockDb();
  const { toast } = useFeedback();

  // Contact & Brand
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneClean, setPhoneClean] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Hero & About
  const [heroBadge, setHeroBadge] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroDesc, setHeroDesc] = useState('');
  const [aboutSubtitle, setAboutSubtitle] = useState('');
  const [aboutDesc1, setAboutDesc1] = useState('');
  const [aboutDesc2, setAboutDesc2] = useState('');
  const [aboutBullet1, setAboutBullet1] = useState('');
  const [aboutBullet2, setAboutBullet2] = useState('');
  const [aboutBullet3, setAboutBullet3] = useState('');

  // Stats
  const [stat1Value, setStat1Value] = useState('');
  const [stat1Label, setStat1Label] = useState('');
  const [stat2Value, setStat2Value] = useState('');
  const [stat2Label, setStat2Label] = useState('');
  const [stat3Value, setStat3Value] = useState('');
  const [stat3Label, setStat3Label] = useState('');
  const [stat4Value, setStat4Value] = useState('');
  const [stat4Label, setStat4Label] = useState('');

  // Founder
  const [founderName, setFounderName] = useState('');
  const [founderTitle, setFounderTitle] = useState('');
  const [founderImage, setFounderImage] = useState('');

  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingFounder, setUploadingFounder] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const s = state.settings;
    if (s) {
      setName(s.name || '');
      setTagline(s.tagline || '');
      setPhone(s.phone || '');
      setPhoneClean(s.phoneClean || '');
      setWhatsapp(s.whatsapp || '');
      setEmail(s.email || '');
      setLocation(s.location || '');
      setMapUrl(s.mapUrl || '');
      setInstagram(s.instagram || '');
      setFacebook(s.facebook || '');
      setLinkedin(s.linkedin || '');

      setHeroBadge(s.hero_badge || '');
      setHeroTitle(s.hero_title || '');
      setHeroDesc(s.hero_desc || '');
      setAboutSubtitle(s.about_subtitle || '');
      setAboutDesc1(s.about_desc1 || '');
      setAboutDesc2(s.about_desc2 || '');
      setAboutBullet1(s.about_bullet1 || '');
      setAboutBullet2(s.about_bullet2 || '');
      setAboutBullet3(s.about_bullet3 || '');

      setStat1Value(s.stat1_value || '');
      setStat1Label(s.stat1_label || '');
      setStat2Value(s.stat2_value || '');
      setStat2Label(s.stat2_label || '');
      setStat3Value(s.stat3_value || '');
      setStat3Label(s.stat3_label || '');
      setStat4Value(s.stat4_value || '');
      setStat4Label(s.stat4_label || '');

      setFounderName(s.founder_name || '');
      setFounderTitle(s.founder_title || '');
      setFounderImage(s.founder_image || '');
    }
  }, [state.settings]);

  const handleFounderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFounder(true);
    try {
      const url = await uploadImage(file);
      setFounderImage(url);
      toast('Founder photo uploaded', 'success');
    } catch (err: any) {
      toast(err.message || 'Upload failed', 'error');
    } finally {
      setUploadingFounder(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateSettings({
        name,
        tagline,
        phone,
        phoneClean: phoneClean || phone.replace(/\s+/g, ''),
        whatsapp,
        email,
        location,
        mapUrl,
        instagram,
        facebook,
        linkedin,
        hero_badge: heroBadge,
        hero_title: heroTitle,
        hero_desc: heroDesc,
        about_subtitle: aboutSubtitle,
        about_desc1: aboutDesc1,
        about_desc2: aboutDesc2,
        about_bullet1: aboutBullet1,
        about_bullet2: aboutBullet2,
        about_bullet3: aboutBullet3,
        stat1_value: stat1Value,
        stat1_label: stat1Label,
        stat2_value: stat2Value,
        stat2_label: stat2Label,
        stat3_value: stat3Value,
        stat3_label: stat3Label,
        stat4_value: stat4Value,
        stat4_label: stat4Label,
        founder_name: founderName,
        founder_title: founderTitle,
        founder_phone: phone,
        founder_email: email,
        founder_location: location,
        founder_image: founderImage,
      });
      toast('All studio settings and website copy saved!', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      toast('New password must be at least 8 characters long', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast('New passwords do not match', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await api.post('/api/admin/password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast('Admin password updated successfully', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast(err.message || 'Failed to update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '980px' }}>
      <div>
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '1.85rem',
            fontWeight: 700,
            color: '#0f1e3c',
            margin: 0,
          }}
        >
          Studio &amp; Website Settings
        </h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: '#64748b' }}>
          Customize contact details, homepage copy, key metrics, founder profile, and admin security.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Card 1: Studio Contact Details */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <Building size={18} color="#d4af37" />
            <h2 style={cardTitleStyle}>Studio Business &amp; Contact Details</h2>
          </div>

          <div style={{ padding: '1.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Brand Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tagline</label>
              <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Display Phone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Clean Phone (tel: link)</label>
              <input type="text" value={phoneClean} onChange={(e) => setPhoneClean(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Inquiry Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>WhatsApp URL</label>
              <input type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Studio Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Google Maps URL</label>
              <input type="text" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Instagram URL</label>
              <input type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Facebook URL</label>
              <input type="text" value={facebook} onChange={(e) => setFacebook(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>LinkedIn URL</label>
              <input type="text" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Card 2: Hero & About Copy */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <Sparkles size={18} color="#d4af37" />
            <h2 style={cardTitleStyle}>Homepage Hero &amp; About Copy</h2>
          </div>

          <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={labelStyle}>Hero Badge</label>
                <input type="text" value={heroBadge} onChange={(e) => setHeroBadge(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Hero Headline</label>
                <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>About Section Subtitle</label>
                <input type="text" value={aboutSubtitle} onChange={(e) => setAboutSubtitle(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Hero Description</label>
              <textarea rows={2} value={heroDesc} onChange={(e) => setHeroDesc(e.target.value)} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>About Paragraph 1</label>
              <textarea rows={3} value={aboutDesc1} onChange={(e) => setAboutDesc1(e.target.value)} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>About Paragraph 2</label>
              <textarea rows={3} value={aboutDesc2} onChange={(e) => setAboutDesc2(e.target.value)} style={inputStyle} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={labelStyle}>About Highlight 1</label>
                <input type="text" value={aboutBullet1} onChange={(e) => setAboutBullet1(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>About Highlight 2</label>
                <input type="text" value={aboutBullet2} onChange={(e) => setAboutBullet2(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>About Highlight 3</label>
                <input type="text" value={aboutBullet3} onChange={(e) => setAboutBullet3(e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Key Stats & Founder */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <BarChart3 size={18} color="#d4af37" />
            <h2 style={cardTitleStyle}>Key Statistics &amp; Founder Profile</h2>
          </div>

          <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Stat 1 Value</label>
                <input type="text" value={stat1Value} onChange={(e) => setStat1Value(e.target.value)} style={inputStyle} />
                <label style={{ ...labelStyle, marginTop: '0.5rem' }}>Stat 1 Label</label>
                <input type="text" value={stat1Label} onChange={(e) => setStat1Label(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Stat 2 Value</label>
                <input type="text" value={stat2Value} onChange={(e) => setStat2Value(e.target.value)} style={inputStyle} />
                <label style={{ ...labelStyle, marginTop: '0.5rem' }}>Stat 2 Label</label>
                <input type="text" value={stat2Label} onChange={(e) => setStat2Label(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Stat 3 Value</label>
                <input type="text" value={stat3Value} onChange={(e) => setStat3Value(e.target.value)} style={inputStyle} />
                <label style={{ ...labelStyle, marginTop: '0.5rem' }}>Stat 3 Label</label>
                <input type="text" value={stat3Label} onChange={(e) => setStat3Label(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Stat 4 Value</label>
                <input type="text" value={stat4Value} onChange={(e) => setStat4Value(e.target.value)} style={inputStyle} />
                <label style={{ ...labelStyle, marginTop: '0.5rem' }}>Stat 4 Label</label>
                <input type="text" value={stat4Label} onChange={(e) => setStat4Label(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={labelStyle}>
                  <UserCheck size={13} style={{ display: 'inline', marginRight: '4px' }} /> Founder Name
                </label>
                <input type="text" value={founderName} onChange={(e) => setFounderName(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Founder Title</label>
                <input type="text" value={founderTitle} onChange={(e) => setFounderTitle(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Founder Portrait URL</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="text" value={founderImage} onChange={(e) => setFounderImage(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                  <label
                    style={{
                      padding: '0.6rem 0.85rem',
                      borderRadius: '6px',
                      border: '1px solid #c9a84c',
                      backgroundColor: 'rgba(201, 168, 76, 0.14)',
                      color: '#a07a2a',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: uploadingFounder ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <Upload size={14} />
                    <span>{uploadingFounder ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleFounderUpload} disabled={uploadingFounder} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div style={{ padding: '0 1.75rem 1.75rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={savingSettings}
              style={{
                padding: '0.8rem 2rem',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0f1e3c 0%, #162444 100%)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: savingSettings ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 12px rgba(15, 30, 60, 0.2)',
              }}
            >
              <Save size={16} /> {savingSettings ? 'Saving...' : 'Save All Website Settings'}
            </button>
          </div>
        </div>
      </form>

      {/* Card 4: Security & Password */}
      <div style={cardStyle}>
        <div style={cardHeaderStyle}>
          <KeyRound size={18} color="#d4af37" />
          <h2 style={cardTitleStyle}>Admin Security &amp; Password</h2>
        </div>

        <form onSubmit={handleChangePassword} style={{ padding: '1.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>New Password (min 8 chars)</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={savingPassword}
              style={{
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                backgroundColor: '#0f1e3c',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: savingPassword ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <ShieldCheck size={16} /> {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  boxShadow: '0 4px 20px rgba(15, 30, 60, 0.05)',
  borderTop: '4px solid #c9a84c',
  borderLeft: '1px solid rgba(201, 168, 76, 0.2)',
  borderRight: '1px solid rgba(201, 168, 76, 0.2)',
  borderBottom: '1px solid rgba(201, 168, 76, 0.2)',
  overflow: 'hidden',
};

const cardHeaderStyle: React.CSSProperties = {
  padding: '1.25rem 1.75rem',
  borderBottom: '1px solid #f0e6d0',
  display: 'flex',
  alignItems: 'center',
  gap: '0.6rem',
};

const cardTitleStyle: React.CSSProperties = {
  fontFamily: "'Playfair Display', serif",
  fontSize: '1.2rem',
  fontWeight: 700,
  color: '#0f1e3c',
  margin: 0,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '0.35rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.65rem 0.85rem',
  borderRadius: '6px',
  border: '1.5px solid #e2d8c5',
  fontSize: '0.88rem',
  fontFamily: "'Poppins', sans-serif",
  outline: 'none',
  backgroundColor: '#fefcf8',
};
