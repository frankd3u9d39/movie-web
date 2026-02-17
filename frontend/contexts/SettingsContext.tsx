'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api'; // We'll add publicSettings to api.ts shortly

interface Settings {
    site_name?: string;
    site_description?: string;
    primary_color?: string;
    maintenance_mode?: string;
    registration_enabled?: string;
    dark_mode?: string;
}

interface SettingsContextType {
    settings: Settings | null;
    loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [settings, setSettings] = useState<Settings | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}/settings`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.data.settings) {
                        setSettings(data.data.settings);
                        applyTheme(data.data.settings);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch settings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const applyTheme = (settings: Settings) => {
        if (settings.primary_color) {
            document.documentElement.style.setProperty('--primary-color', settings.primary_color);

            // Calculate RGB for opacity layers if needed, simpler to just rely on hex for now or convert
            // For --primary-rgb used in Tailwind opacity modifiers (bg-primary/50), we need r,g,b structure.
            const hex = settings.primary_color.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            document.documentElement.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, loading }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
