import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import debounce from 'lodash/debounce';

const NotePad = ({ courseId }) => {
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [wordCount, setWordCount] = useState(0);
    const { backendUrl, getToken } = useContext(AppContext);
    const MAX_CHARS = 10000;

    useEffect(() => {
        const fetchNote = async () => {
            try {
                const token = await getToken();
                const { data } = await axios.get(
                    `${backendUrl}/api/notes/${courseId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                if (data.success && data.note) {
                    setContent(data.note.content);
                    updateWordCount(data.note.content);
                }
            } catch (error) {
                toast.error('Failed to load notes');
            }
        };

        if (courseId) {
            fetchNote();
        }
    }, [courseId]);

    const updateWordCount = (text) => {
        const words = text.trim().split(/\s+/);
        setWordCount(text.trim() ? words.length : 0);
    };

    const debouncedSave = useCallback(
        debounce(async (newContent) => {
            if (!courseId) return;

            try {
                setIsSaving(true);
                const token = await getToken();
                const { data } = await axios.post(
                    `${backendUrl}/api/notes/save`,
                    { courseId, content: newContent },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (data.success) {
                    setLastSaved(new Date());
                }
            } catch (error) {
                toast.error('Failed to auto-save notes');
            } finally {
                setIsSaving(false);
            }
        }, 1500),
        [courseId]
    );

    const handleChange = (e) => {
        const newContent = e.target.value;
        if (newContent.length > MAX_CHARS) {
            toast.warn('Maximum character limit reached');
            return;
        }
        setContent(newContent);
        updateWordCount(newContent);
        debouncedSave(newContent);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const newContent = content.substring(0, start) + '    ' + content.substring(end);
            setContent(newContent);
            requestAnimationFrame(() => {
                e.target.selectionStart = e.target.selectionEnd = start + 4;
            });
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">My Notes</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span>{wordCount} words</span>
                        <span>{content.length}/{MAX_CHARS} characters</span>
                        {lastSaved && (
                            <span>
                                Last saved: {new Date(lastSaved).toLocaleTimeString()}
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {isSaving && (
                        <span className="text-sm text-gray-500 animate-pulse">
                            Saving...
                        </span>
                    )}
                    <button
                        onClick={() => debouncedSave(content)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 
                                 transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        Save
                    </button>
                </div>
            </div>

            <textarea
                value={content}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className="w-full h-64 p-4 border rounded-lg focus:ring-2 focus:ring-green-500 
                         focus:border-transparent resize-none font-mono text-sm"
                placeholder="Start taking notes here... (Tab key adds 4 spaces)"
            />

            <div className="text-xs text-gray-500 mt-2">
                Pro tip: Notes are automatically saved as you type. Use Tab for indentation.
            </div>
        </div>
    );
};

export default NotePad;
