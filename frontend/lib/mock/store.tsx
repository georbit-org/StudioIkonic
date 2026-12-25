'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  PROJECTS as INITIAL_PROJECTS,
  TESTIMONIALS as INITIAL_TESTIMONIALS,
  SITE as INITIAL_SITE,
  FOUNDER as INITIAL_FOUNDER,
  SERVICES as INITIAL_SERVICES,
  Lead,
} from '@/lib/data';
import { api } from '@/lib/client/api';

export type { Lead };

export interface Project {
  id: number;
  title: string;
  location: string;
  date: string;
  category: string;
  status: string;
  budget: string;
  area: string;
  desc: string;
  cover_image: string;
  gallery: string[];
  is_featured: boolean;
  highlights: string[];
}

export interface Testimonial {
  id: number;
  stars: number;
  text: string;
  name: string;
  role: string;
  initials: string;
  avatar_url?: string | null;
  published?: boolean;
}

export interface ServiceItem {
  icon: string;
  title: string;
  desc: string;
  color: string;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  phone: string;
  phoneClean: string;
  whatsapp: string;
  email: string;
  location: string;
  mapUrl: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  stat1_value: string;
  stat1_label: string;
  stat2_value: string;
  stat2_label: string;
  stat3_value: string;
  stat3_label: string;
  stat4_value: string;
  stat4_label: string;
  founder_name: string;
  founder_title: string;
  founder_phone: string;
  founder_email: string;
  founder_location: string;
  founder_image: string;
  hero_badge: string;
  hero_title: string;
  hero_desc: string;
  about_subtitle: string;
  about_desc1: string;
  about_desc2: string;
  about_bullet1: string;
  about_bullet2: string;
  about_bullet3: string;
  services: ServiceItem[];
}

export interface DbState {
  projects: Project[];
  testimonials: Testimonial[];
  leads: Lead[];
  settings: SiteSettings;
}

function getDefaultSettings(): SiteSettings {
  return {
    ...INITIAL_SITE,
    stat1_value: '100+',
    stat1_label: 'Projects Delivered',
    stat2_value: '25',
    stat2_label: 'Years of Mastery',
    stat3_value: '50+',
    stat3_label: 'Expert Designers',
    stat4_value: '99%',
    stat4_label: 'Client Satisfaction',
    founder_name: INITIAL_FOUNDER.name,
    founder_title: INITIAL_FOUNDER.title,
    founder_phone: INITIAL_SITE.phone,
    founder_email: INITIAL_SITE.email,
    founder_location: INITIAL_SITE.location,
    founder_image: INITIAL_FOUNDER.image,
    hero_badge: "India's Premier Interior Designers",
    hero_title: 'Crafting Iconic Interiors',
    hero_desc:
      'With over 25 years of experience, Iconic Design delivers premium interior design, luxury decoration, and bespoke residential environments tailored to your lifestyle.',
    about_subtitle: 'Your Trusted Design Partner',
    about_desc1: INITIAL_FOUNDER.bio1,
    about_desc2: INITIAL_FOUNDER.bio2,
    about_bullet1: 'Bespoke Furniture & Curated Materials',
    about_bullet2: 'End-to-End Space Planning & Execution',
    about_bullet3: 'Master Craftsmanship with Guaranteed Timelines',
    services: INITIAL_SERVICES,
  };
}

function getInitialState(): DbState {
  return {
    projects: INITIAL_PROJECTS.map((p) => ({ ...p })),
    testimonials: INITIAL_TESTIMONIALS.map((t) => ({ ...t, published: true })),
    leads: [],
    settings: getDefaultSettings(),
  };
}

interface DbContextType {
  state: DbState;
  isLoaded: boolean;
  loadPublicData: () => Promise<void>;
  loadAdminData: () => Promise<void>;
  uploadImage: (file: File) => Promise<string>;
  toggleFeatured: (id: number) => Promise<{ success: boolean; message?: string }>;
  deleteProject: (id: number) => Promise<void>;
  upsertProject: (project: Partial<Project> & { id?: number }) => Promise<Project>;
  toggleTestimonial: (id: number) => Promise<void>;
  deleteTestimonial: (id: number) => Promise<void>;
  reorderTestimonial: (id: number, direction: 'up' | 'down') => Promise<void>;
  upsertTestimonial: (testimonial: Partial<Testimonial> & { id?: number }) => Promise<Testimonial>;
  addLead: (lead: Omit<Lead, 'id' | 'created_at'>) => Promise<Lead>;
  updateLeadStatus: (id: string | number, status: 'new' | 'contacted' | 'scheduled') => Promise<void>;
  deleteLead: (id: string | number) => Promise<void>;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  exportLeadsCsv: () => void;
}

const MockDbContext = createContext<DbContextType | null>(null);

export function MockDbProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DbState>(getInitialState);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const res = await api.get<{
        settings: SiteSettings;
        projects: Project[];
        testimonials: Testimonial[];
      }>('/api/public/site');
      if (res.data) {
        setState((prev) => ({
          ...prev,
          settings: res.data.settings || prev.settings,
          projects: Array.isArray(res.data.projects) ? res.data.projects : prev.projects,
          testimonials: Array.isArray(res.data.testimonials) ? res.data.testimonials : prev.testimonials,
        }));
      }
    } catch {
      // Keep initial fallback if DB is not yet seeded
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [projRes, testRes, leadsRes, settingsRes] = await Promise.all([
        api.get<{ projects: Project[] }>('/api/admin/projects'),
        api.get<Testimonial[]>('/api/admin/testimonials'),
        api.get<Lead[]>('/api/admin/leads'),
        api.get<SiteSettings>('/api/admin/settings'),
      ]);

      setState({
        projects: projRes.data?.projects || [],
        testimonials: testRes.data || [],
        leads: leadsRes.data || [],
        settings: settingsRes.data || getDefaultSettings(),
      });
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const uploadImage = useCallback(async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<{ url: string }>('/api/admin/upload', formData);
    return res.data.url;
  }, []);

  const toggleFeatured = useCallback(async (id: number) => {
    try {
      const res = await api.post<Project>(`/api/admin/projects/${id}/feature`);
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? res.data : p)),
      }));
      return { success: true, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message || 'Cannot toggle featured status' };
    }
  }, []);

  const deleteProject = useCallback(async (id: number) => {
    await api.delete(`/api/admin/projects/${id}`);
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const upsertProject = useCallback(async (data: Partial<Project> & { id?: number }): Promise<Project> => {
    if (data.id) {
      const res = await api.put<Project>(`/api/admin/projects/${data.id}`, data);
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === data.id ? res.data : p)),
      }));
      return res.data;
    } else {
      const res = await api.post<Project>('/api/admin/projects', data);
      setState((prev) => ({
        ...prev,
        projects: [res.data, ...prev.projects],
      }));
      return res.data;
    }
  }, []);

  const toggleTestimonial = useCallback(async (id: number) => {
    const res = await api.post<Testimonial>(`/api/admin/testimonials/${id}/toggle`);
    setState((prev) => ({
      ...prev,
      testimonials: prev.testimonials.map((t) => (t.id === id ? res.data : t)),
    }));
  }, []);

  const deleteTestimonial = useCallback(async (id: number) => {
    await api.delete(`/api/admin/testimonials/${id}`);
    setState((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((t) => t.id !== id),
    }));
  }, []);

  const reorderTestimonial = useCallback(async (id: number, direction: 'up' | 'down') => {
    const res = await api.post<Testimonial[]>('/api/admin/testimonials/reorder', { id, direction });
    if (Array.isArray(res.data)) {
      setState((prev) => ({
        ...prev,
        testimonials: res.data,
      }));
    }
  }, []);

  const upsertTestimonial = useCallback(
    async (data: Partial<Testimonial> & { id?: number }): Promise<Testimonial> => {
      if (data.id) {
        const res = await api.put<Testimonial>(`/api/admin/testimonials/${data.id}`, data);
        setState((prev) => ({
          ...prev,
          testimonials: prev.testimonials.map((t) => (t.id === data.id ? res.data : t)),
        }));
        return res.data;
      } else {
        const res = await api.post<Testimonial>('/api/admin/testimonials', data);
        setState((prev) => ({
          ...prev,
          testimonials: [...prev.testimonials, res.data],
        }));
        return res.data;
      }
    },
    []
  );

  const addLead = useCallback(async (leadData: Omit<Lead, 'id' | 'created_at'>): Promise<Lead> => {
    const res = await api.post<{ lead: Lead }>('/api/contact', leadData);
    const savedLead = res.data.lead;
    setState((prev) => ({
      ...prev,
      leads: [savedLead, ...prev.leads],
    }));
    return savedLead;
  }, []);

  const updateLeadStatus = useCallback(async (id: string | number, status: 'new' | 'contacted' | 'scheduled') => {
    const res = await api.put<Lead>(`/api/admin/leads/${id}`, { status });
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (String(l.id) === String(id) ? res.data : l)),
    }));
  }, []);

  const deleteLead = useCallback(async (id: string | number) => {
    await api.delete(`/api/admin/leads/${id}`);
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => String(l.id) !== String(id)),
    }));
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<SiteSettings>) => {
    const res = await api.put<SiteSettings>('/api/admin/settings', newSettings);
    setState((prev) => ({
      ...prev,
      settings: res.data,
    }));
  }, []);

  const exportLeadsCsv = useCallback(() => {
    window.location.href = '/api/admin/leads/export';
  }, []);

  return (
    <MockDbContext.Provider
      value={{
        state,
        isLoaded,
        loadPublicData,
        loadAdminData,
        uploadImage,
        toggleFeatured,
        deleteProject,
        upsertProject,
        toggleTestimonial,
        deleteTestimonial,
        reorderTestimonial,
        upsertTestimonial,
        addLead,
        updateLeadStatus,
        deleteLead,
        updateSettings,
        exportLeadsCsv,
      }}
    >
      {children}
    </MockDbContext.Provider>
  );
}

export function useMockDb() {
  const ctx = useContext(MockDbContext);
  if (!ctx) {
    throw new Error('useMockDb must be used within MockDbProvider');
  }
  return ctx;
}
