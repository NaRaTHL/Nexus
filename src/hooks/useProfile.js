import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                // Create default profile on first load
                const defaultProfile = { id: user.id, starting_balance: 5000 };
                const { data: newData, error: insertError } = await supabase
                    .from('profiles')
                    .insert([defaultProfile])
                    .select()
                    .single();

                if (insertError) {
                    console.error('Error creating default profile:', insertError);
                    setProfile(defaultProfile); // fallback to local state if RLS fails or something
                } else {
                    setProfile(newData);
                }
            } else {
                setProfile(data);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const updateBalance = async (newBalance) => {
        if (!user) return;
        try {
            // Optimistic update
            const oldProfile = { ...profile };
            setProfile({ ...profile, starting_balance: newBalance });

            const { data, error } = await supabase
                .from('profiles')
                .update({ starting_balance: newBalance })
                .eq('id', user.id)
                .select()
                .single();

            if (error) {
                setProfile(oldProfile); // revert on error
                throw error;
            }

            setProfile(data);
        } catch (error) {
            console.error('Error updating profile:', error);
        }
    };

    return { profile, loading, updateBalance };
}
