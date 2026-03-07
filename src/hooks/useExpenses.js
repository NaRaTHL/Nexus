import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useExpenses() {
    const { user } = useAuth();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchExpenses = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('expenses')
                .select('*')
                .order('date', { ascending: false })
                .order('time', { ascending: false });

            if (error) throw error;
            setExpenses(data || []);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    const addExpense = async (expenseData) => {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .insert([{ ...expenseData, user_id: user.id }])
                .select();
            if (error) throw error;
            setExpenses(prev => {
                const updated = [data[0], ...prev];
                return updated.sort((a, b) => {
                    const dateA = new Date(`${a.date}T${a.time || '00:00:00'}`);
                    const dateB = new Date(`${b.date}T${b.time || '00:00:00'}`);
                    return dateB - dateA;
                });
            });
        } catch (error) {
            console.error('Error adding expense:', error);
        }
    };

    const updateExpense = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .update(updates)
                .eq('id', id)
                .select();
            if (error) throw error;
            setExpenses(prev => {
                const updated = prev.map(e => e.id === id ? data[0] : e);
                return updated.sort((a, b) => {
                    const dateA = new Date(`${a.date}T${a.time || '00:00:00'}`);
                    const dateB = new Date(`${b.date}T${b.time || '00:00:00'}`);
                    return dateB - dateA;
                });
            });
        } catch (error) {
            console.error('Error updating expense:', error);
        }
    };

    const deleteExpense = async (id) => {
        try {
            const { error } = await supabase
                .from('expenses')
                .delete()
                .eq('id', id);
            if (error) throw error;
            setExpenses(prev => prev.filter(e => e.id !== id));
        } catch (error) {
            console.error('Error deleting expense:', error);
        }
    };

    return { expenses, loading, addExpense, updateExpense, deleteExpense, refreshExpenses: fetchExpenses };
}
