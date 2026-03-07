import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useTasks() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTasks = useCallback(async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setTasks(data || []);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const addTask = async (taskData) => {
        try {
            const { data, error } = await supabase
                .from('tasks')
                .insert([{ ...taskData, user_id: user.id }])
                .select();
            if (error) throw error;
            setTasks(prev => [data[0], ...prev]);
        } catch (error) {
            console.error('Error adding task:', error);
        }
    };

    const updateTask = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('tasks')
                .update(updates)
                .eq('id', id)
                .select();
            if (error) throw error;
            setTasks(prev => prev.map(t => t.id === id ? data[0] : t));
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const deleteTask = async (id) => {
        try {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', id);
            if (error) throw error;
            setTasks(prev => prev.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    return { tasks, loading, addTask, updateTask, deleteTask, refreshTasks: fetchTasks };
}
