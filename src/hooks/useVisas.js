import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useVisas() {
    const { user } = useAuth();
    const [visas, setVisas] = useState(null); // Assuming single active visa for simplicity, returning array from DB
    const [loading, setLoading] = useState(true);

    const fetchVisas = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('visas')
                .select('*')
                .limit(1)
                .maybeSingle(); // Get the most recent or single visa record

            if (error && error.code !== 'PGRST116') throw error; // PGRST116 means no rows found, handled smoothly.
            setVisas(data || {
                type: 'Tourist Visa (TR)',
                deadline: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
                report_date: new Date(new Date().setDate(new Date().getDate() + 90)).toISOString().split('T')[0],
            });
        } catch (error) {
            console.error('Error fetching visas:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchVisas();
    }, [fetchVisas]);

    const saveVisa = async (visaData) => {
        try {
            if (visas && visas.id) {
                // Update existing
                const { data, error } = await supabase
                    .from('visas')
                    .update({
                        type: visaData.type,
                        deadline: visaData.deadline,
                        report_date: visaData.reportDate
                    })
                    .eq('id', visas.id)
                    .select()
                    .single();
                if (error) throw error;
                setVisas(data);
            } else {
                // Insert new
                const { data, error } = await supabase
                    .from('visas')
                    .insert([{
                        user_id: user.id,
                        type: visaData.type,
                        deadline: visaData.deadline,
                        report_date: visaData.reportDate
                    }])
                    .select()
                    .single();
                if (error) throw error;
                setVisas(data);
            }
        } catch (error) {
            console.error('Error saving visa:', error);
        }
    };

    return { visaDetails: visas, loading, saveVisa, refreshVisas: fetchVisas };
}
