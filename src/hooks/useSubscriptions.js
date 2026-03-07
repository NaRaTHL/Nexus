import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useSubscriptions() {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSubscriptions = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSubscriptions(data || []);
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchSubscriptions();
    }, [fetchSubscriptions]);

    const addSubscription = async (subData) => {
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .insert([{ ...subData, user_id: user.id }])
                .select();
            if (error) throw error;
            setSubscriptions(prev => [...prev, data[0]]);
        } catch (error) {
            console.error('Error adding subscription:', error);
        }
    };

    const updateSubscription = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .update(updates)
                .eq('id', id)
                .select();
            if (error) throw error;
            setSubscriptions(prev => prev.map(s => s.id === id ? data[0] : s));
        } catch (error) {
            console.error('Error updating subscription:', error);
        }
    };

    const deleteSubscription = async (id) => {
        try {
            const { error } = await supabase
                .from('subscriptions')
                .delete()
                .eq('id', id);
            if (error) throw error;
            setSubscriptions(prev => prev.filter(s => s.id !== id));
        } catch (error) {
            console.error('Error deleting subscription:', error);
        }
    };

    return { subscriptions, loading, addSubscription, updateSubscription, deleteSubscription, refreshSubscriptions: fetchSubscriptions };
}
