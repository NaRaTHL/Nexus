import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useActiveDevices(currentDeviceName) {
    const { user } = useAuth();
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDevices = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('active_devices')
                .select('*')
                .order('last_active', { ascending: false });

            if (error) throw error;
            setDevices(data || []);
        } catch (error) {
            console.error('Error fetching active devices:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    const logCurrentDevice = useCallback(async () => {
        if (!user || !currentDeviceName) return;
        try {
            const { error } = await supabase
                .from('active_devices')
                .upsert({
                    user_id: user.id,
                    device_name: currentDeviceName,
                    device_type: 'browser',
                    last_active: new Date().toISOString()
                }, {
                    onConflict: 'user_id, device_name'
                });

            if (error) throw error;
        } catch (error) {
            console.error('Error logging active device:', error);
        }
    }, [user, currentDeviceName]);

    useEffect(() => {
        const initializeDevices = async () => {
            if (currentDeviceName) {
                await logCurrentDevice();
            }
            await fetchDevices();
        };

        initializeDevices();
    }, [logCurrentDevice, fetchDevices, currentDeviceName]);

    return { devices, loading, refreshDevices: fetchDevices };
}
