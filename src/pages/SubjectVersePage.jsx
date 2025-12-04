import React, { useState, useEffect, useCallback } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  FileText, 
  BarChart3,
  Calendar,
  Edit,
  Trash2,
  X,
  Save,
  AlertCircle,
  Notebook
} from 'lucide-react';

import { useAuth } from '../contexts/AuthContext'; // ADD THIS IMPORT

import { useItems } from '../hooks/useItems';
import { saveCurrentUserData, getCurrentUserData } from '../utils/storage';

const SubjectVersePage = () => {
  const { items, updateItems } = useItems();
  const [subjects, setSubjects] = useState([]);
  const { user } = useAuth(); // ADD THIS to get current user

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('tasks');
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '',
    color: '#3B82F6',
    icon: 'book-open'
  });
  const [newNote, setNewNote] = useState('');
  const [notes, setNotes] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState([]);

  // Available colors and icons for subjects
  const availableColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'
  ];

  const availableIcons = [
    'book-open', 'calculator', 'flask', 'globe', 'code',
    'music', 'palette', 'dumbbell', 'microscope', 'atom'
  ];

  // Load subjects and notes on component mount
  useEffect(() => {
    if (user) {
      const userData = getCurrentUserData(); // PASS USERNAME
      if (userData && userData.subjects) {
        setSubjects(userData.subjects);
        if (userData.subjects.length > 0 && !selectedSubject) {
          setSelectedSubject(userData.subjects[0]);
        }
      }
      
      // Load notes for selected subject
      if (selectedSubject) {
        loadSubjectNotes(selectedSubject.id);
      }
    }
  }, []);

  // Save subjects to localStorage whenever they change
  useEffect(() => {
    if (subjects.length > 0 && user) {
      const userData = getCurrentUserData(); // PASS USERNAME
      if (userData) {
        userData.subjects = subjects;
        saveCurrentUserData(userData); // PASS USERNAME
      }
    }
  }, [subjects]);

  useEffect(() => {
  console.log('Current userData from storage:', getCurrentUserData());
  console.log('Type of userData:', typeof getCurrentUserData());
}, []);

  // Load notes for the selected subject
  const loadSubjectNotes = (subjectId) => {
    if (user) {
      const userData = getCurrentUserData(); // PASS USERNAME
      if (userData && userData.subjectNotes) {
        const subjectNotes = userData.subjectNotes[subjectId] || [];
        setNotes(subjectNotes);
      }
    }
  };

  const saveNoteToStorage = (updatedNotes) => {
    if (user && selectedSubject) {
      const userData = getUserData(); // PASS USERNAME
      if (userData) {
        userData.subjectNotes = userData.subjectNotes || {};
        userData.subjectNotes[selectedSubject.id] = updatedNotes;
        saveCurrentUserData( userData); // PASS USERNAME
      }
    }
  };

  // Get tasks for the selected subject
  const getSubjectTasks = useCallback(() => {
  if (!selectedSubject || !items || !items.academicTasks) return [];
  return items.academicTasks.filter(task => task.subjectId === selectedSubject.id);
}, [selectedSubject, items]); // ADD OPTIONAL CHAINING


  // Get progress for the selected subject
  const getSubjectProgress = useCallback(() => {
    const subjectTasks = getSubjectTasks();
    if (subjectTasks.length === 0) return 0;
    
    const completedTasks = subjectTasks.filter(task => task.completed);
    return Math.round((completedTasks.length / subjectTasks.length) * 100);
  }, [getSubjectTasks]);

  // Get upcoming deadlines for the selected subject
  const getUpcomingDeadlines = useCallback(() => {
    const subjectTasks = getSubjectTasks();
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return subjectTasks
      .filter(task => !task.completed && task.dueDate)
      .filter(task => {
        const dueDate = new Date(task.dueDate);
        return dueDate >= now && dueDate <= nextWeek;
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [getSubjectTasks]);

  // Add a new subject
  const handleAddSubject = () => {
    if (!newSubject.name.trim()) return;
    
    const newSubjectObj = {
        id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: newSubject.name.trim(),
        color: newSubject.color,
        icon: newSubject.icon,
        createdAt: new Date().toISOString(),
        notes: [],
        tasks: [],
        files: []
    };
    
    const updatedSubjects = [...subjects, newSubjectObj];
    setSubjects(updatedSubjects);
    setSelectedSubject(newSubjectObj);
    setIsAddingSubject(false);
    setNewSubject({ name: '', color: '#3B82F6', icon: 'book-open' });
    
    // Save to storage
    const userData = getCurrentUserData();
    console.log('Before save - userData:', userData);
    
    if (userData && typeof userData === 'object') {
        userData.subjects = updatedSubjects;
        const saveResult = saveCurrentUserData(userData);
        console.log('Save result:', saveResult);
    } else {
        console.error('userData is not an object:', userData);
        // Create new user data structure
        const newUserData = {
        projects: [],
        academicTasks: [],
        personalCommitments: [],
        profileTakeaways: [],
        subjects: updatedSubjects,
        subjectNotes: {}
        };
        saveCurrentUserData(newUserData);
    }
    };

  // Update a subject
  const handleUpdateSubject = () => {
    if (!selectedSubject || !newSubject.name.trim()) return;
    
    const updatedSubjects = subjects.map(subject => 
      subject.id === selectedSubject.id 
        ? { ...subject, name: newSubject.name.trim(), color: newSubject.color, icon: newSubject.icon }
        : subject
    );
    
    setSubjects(updatedSubjects);
    setSelectedSubject(prev => ({ ...prev, ...newSubject }));
    setIsEditingSubject(false);
    setNewSubject({ name: '', color: '#3B82F6', icon: 'book-open' });
  };

  // Delete a subject
  const handleDeleteSubject = (subjectId) => {
    // Remove subject reference from tasks
    const updatedTasks = items.academicTasks.map(task => 
      task.subjectId === subjectId ? { ...task, subjectId: null } : task
    );
    
    updateItems({ ...items, academicTasks: updatedTasks });
    
    // Remove the subject
    const updatedSubjects = subjects.filter(subject => subject.id !== subjectId);
    setSubjects(updatedSubjects);
    
    if (selectedSubject && selectedSubject.id === subjectId) {
      setSelectedSubject(updatedSubjects.length > 0 ? updatedSubjects[0] : null);
    }
  };

  // Add a note to the selected subject
  const handleAddNote = () => {
    if (!newNote.trim() || !selectedSubject) return;
    
    const note = {
      id: `note_${Date.now()}`,
      content: newNote.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
      isPinned: false
    };
    
    const updatedNotes = [...notes, note];
    setNotes(updatedNotes);
    setNewNote('');
    saveNoteToStorage(updatedNotes);

    
    // Save to localStorage
  };

  // Delete a note
  const handleDeleteNote = (noteId) => {
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    saveNoteToStorage(updatedNotes);

    
    
  };

  // Toggle note pin status
  const handleTogglePinNote = (noteId) => {
    const updatedNotes = notes.map(note =>
      note.id === noteId ? { ...note, isPinned: !note.isPinned } : note
    );
    
    // Sort: pinned notes first
    const sortedNotes = updatedNotes.sort((a, b) => 
      (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)
    );
    
    setNotes(sortedNotes);
    saveNoteToStorage(sortedNotes);
  };

  // Handle file upload (Firebase integration placeholder)
  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (!selectedSubject) return;
    
    // For now, we'll simulate file upload
    // In Phase 3, this will integrate with Firebase Storage
    const uploadedFiles = files.map(file => ({
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      type: file.type,
      size: file.size,
      uploadDate: new Date().toISOString(),
      url: URL.createObjectURL(file) // Temporary local URL
    }));
    
    setUploadingFiles(prev => [...prev, ...uploadedFiles]);
    
    // Clear file input
    event.target.value = '';
  };

  // Filter subjects based on search query
  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get icon component based on icon name
  const getIconComponent = (iconName) => {
    const iconMap = {
      'book-open': BookOpen,
      'calculator': BookOpen, // Placeholder - you'll need to import Calculator icon
      'flask': BookOpen,
      'globe': BookOpen,
      'code': BookOpen,
      'music': BookOpen,
      'palette': BookOpen,
      'dumbbell': BookOpen,
      'microscope': BookOpen,
      'atom': BookOpen
    };
    const IconComponent = iconMap[iconName] || BookOpen;
    return <IconComponent className="w-5 h-5" />;
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Notebook className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">Subject Verse</h1>
          </div>
          <p className="text-gray-600">
            Organize your academic subjects, notes, tasks, and study materials in one place
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Panel - Subjects List (30%) */}
          <div className="lg:w-1/3 bg-white rounded-2xl shadow-lg p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Subjects</h2>
                <button
                  onClick={() => setIsAddingSubject(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Subject
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search subjects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Subjects List */}
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {filteredSubjects.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {subjects.length === 0 ? (
                      <>
                        <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p className="mb-2">No subjects yet</p>
                        <p className="text-sm">Create your first subject to get started</p>
                      </>
                    ) : (
                      <p>No subjects match your search</p>
                    )}
                  </div>
                ) : (
                  filteredSubjects.map(subject => (
                    <div
                      key={subject.id}
                      onClick={() => {
                        setSelectedSubject(subject);
                        loadSubjectNotes(subject.id);
                        setActiveTab('tasks');
                      }}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedSubject?.id === subject.id
                          ? 'bg-indigo-50 border border-indigo-200'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${subject.color}20` }}
                      >
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center"
                          style={{ color: subject.color }}
                        >
                          {getIconComponent(subject.icon)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">
                          {subject.name}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {getSubjectTasks().filter(t => t.subjectId === subject.id).length} tasks
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {Math.round(getSubjectProgress())}%
                          </span>
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 ${
                        selectedSubject?.id === subject.id ? 'text-indigo-500' : ''
                      }`} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-3">Quick Stats</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Total Subjects</p>
                  <p className="text-2xl font-bold text-gray-900">{subjects.length}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Total Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {items?.academicTasks?.filter(t => t.subjectId).length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Subject Detail (70%) */}
          <div className="lg:w-2/3">
            {selectedSubject ? (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                {/* Subject Header */}
                <div 
                  className="p-6 text-white relative"
                  style={{ backgroundColor: selectedSubject.color }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
                          {getIconComponent(selectedSubject.icon)}
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">{selectedSubject.name}</h2>
                          <div className="flex items-center gap-4 text-sm opacity-90">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Created {formatDate(selectedSubject.createdAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              {getSubjectProgress()}% Complete
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setIsEditingSubject(true);
                          setNewSubject({
                            name: selectedSubject.name,
                            color: selectedSubject.color,
                            icon: selectedSubject.icon
                          });
                        }}
                        className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                        title="Edit Subject"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSubject(selectedSubject.id)}
                        className="p-2 bg-white/20 hover:bg-red-500 rounded-lg transition-colors"
                        title="Delete Subject"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Progress</span>
                      <span>{getSubjectProgress()}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all duration-500"
                        style={{ width: `${getSubjectProgress()}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                  <nav className="flex -mb-px">
                    {['tasks', 'notes', 'files', 'analytics'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                          activeTab === tab
                            ? 'border-b-2 border-indigo-500 text-indigo-600'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  {activeTab === 'tasks' && (
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Tasks ({getSubjectTasks().length})
                        </h3>
                        <button
                          onClick={() => {
                            // This would open the AddItemModal with subject pre-selected
                            // For now, we'll show a message
                            alert('This will open the Add Task modal with this subject pre-selected');
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          Add Task
                        </button>
                      </div>

                      {/* Tasks List */}
                      <div className="space-y-3">
                        {getSubjectTasks().length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                            <p>No tasks for this subject yet</p>
                            <p className="text-sm mt-1">Add tasks and they'll appear here</p>
                          </div>
                        ) : (
                          getSubjectTasks().map(task => (
                            <div
                              key={task.id}
                              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-indigo-300 transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => {
                                  // Toggle task completion
                                  const updatedTasks = items.academicTasks.map(t =>
                                    t.id === task.id ? { ...t, completed: !t.completed } : t
                                  );
                                  updateItems({ ...items, academicTasks: updatedTasks });
                                }}
                                className="w-5 h-5 text-indigo-600 rounded"
                              />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <h4 className={`font-medium ${
                                    task.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                                  }`}>
                                    {task.title}
                                  </h4>
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                    task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {task.priority}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  {task.dueDate && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      Due {formatDate(task.dueDate)}
                                    </span>
                                  )}
                                  <span className={`flex items-center gap-1 ${
                                    task.completed ? 'text-green-600' : ''
                                  }`}>
                                    <CheckCircle className="w-3 h-3" />
                                    {task.completed ? 'Completed' : 'Pending'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Upcoming Deadlines */}
                      {getUpcomingDeadlines().length > 0 && (
                        <div className="mt-8">
                          <h4 className="font-medium text-gray-900 mb-3">Upcoming Deadlines</h4>
                          <div className="space-y-2">
                            {getUpcomingDeadlines().map(task => (
                              <div
                                key={task.id}
                                className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg"
                              >
                                <span className="font-medium text-gray-900">{task.title}</span>
                                <span className="text-sm text-orange-700">
                                  Due {formatDate(task.dueDate)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'notes' && (
                    <div>
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          Notes ({notes.length})
                        </h3>
                        <div className="flex gap-2">
                          <textarea
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            placeholder="Add a note for this subject..."
                            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            rows="3"
                          />
                          <button
                            onClick={handleAddNote}
                            disabled={!newNote.trim()}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Notes List */}
                      <div className="space-y-4">
                        {notes.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                            <p>No notes yet</p>
                            <p className="text-sm mt-1">Add your first note above</p>
                          </div>
                        ) : (
                          notes.map(note => (
                            <div
                              key={note.id}
                              className={`border rounded-lg p-4 ${
                                note.isPinned
                                  ? 'border-indigo-300 bg-indigo-50'
                                  : 'border-gray-200'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  {note.isPinned && (
                                    <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-800 rounded-full">
                                      Pinned
                                    </span>
                                  )}
                                  <span className="text-sm text-gray-500">
                                    {formatDate(note.createdAt)}
                                  </span>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleTogglePinNote(note.id)}
                                    className="p-1 hover:bg-gray-200 rounded"
                                    title={note.isPinned ? "Unpin note" : "Pin note"}
                                  >
                                    <BookOpen className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteNote(note.id)}
                                    className="p-1 hover:bg-red-100 rounded text-red-600"
                                    title="Delete note"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-gray-800 whitespace-pre-wrap">{note.content}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'files' && (
                    <div>
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Files ({uploadingFiles.length})
                          </h3>
                          <div>
                            <input
                              type="file"
                              id="file-upload"
                              multiple
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="file-upload"
                              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
                            >
                              Upload Files
                            </label>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                          Upload scanned notes, documents, or study materials for this subject.
                          Files will be stored in the cloud (Firebase integration coming in Phase 3).
                        </p>
                      </div>

                      {/* Files List */}
                      <div className="space-y-3">
                        {uploadingFiles.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                            <p>No files uploaded yet</p>
                            <p className="text-sm mt-1">Upload your study materials above</p>
                          </div>
                        ) : (
                          uploadingFiles.map(file => (
                            <div
                              key={file.id}
                              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg"
                            >
                              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-5 h-5 text-indigo-600" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{file.name}</h4>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  <span>{formatDate(file.uploadDate)}</span>
                                  <span>{(file.size / 1024).toFixed(1)} KB</span>
                                </div>
                              </div>
                              <a
                                href={file.url}
                                download={file.name}
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                              >
                                Download
                              </a>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'analytics' && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-6">
                        Subject Analytics
                      </h3>
                      
                      {/* Analytics Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Task Completion Rate */}
                        <div className="bg-gray-50 p-6 rounded-xl">
                          <div className="flex items-center gap-3 mb-4">
                            <BarChart3 className="w-6 h-6 text-indigo-600" />
                            <h4 className="font-medium text-gray-900">Task Completion</h4>
                          </div>
                          <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900 mb-2">
                              {getSubjectProgress()}%
                            </div>
                            <p className="text-gray-600">
                              {getSubjectTasks().filter(t => t.completed).length} of {getSubjectTasks().length} tasks completed
                            </p>
                          </div>
                        </div>

                        {/* Upcoming Deadlines */}
                        <div className="bg-gray-50 p-6 rounded-xl">
                          <div className="flex items-center gap-3 mb-4">
                            <Calendar className="w-6 h-6 text-indigo-600" />
                            <h4 className="font-medium text-gray-900">Upcoming Deadlines</h4>
                          </div>
                          <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900 mb-2">
                              {getUpcomingDeadlines().length}
                            </div>
                            <p className="text-gray-600">
                              tasks due in the next 7 days
                            </p>
                          </div>
                        </div>

                        {/* Notes Stats */}
                        <div className="bg-gray-50 p-6 rounded-xl">
                          <div className="flex items-center gap-3 mb-4">
                            <FileText className="w-6 h-6 text-indigo-600" />
                            <h4 className="font-medium text-gray-900">Notes</h4>
                          </div>
                          <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900 mb-2">
                              {notes.length}
                            </div>
                            <p className="text-gray-600">
                              {notes.filter(n => n.isPinned).length} pinned notes
                            </p>
                          </div>
                        </div>

                        {/* Files Stats */}
                        <div className="bg-gray-50 p-6 rounded-xl">
                          <div className="flex items-center gap-3 mb-4">
                            <BookOpen className="w-6 h-6 text-indigo-600" />
                            <h4 className="font-medium text-gray-900">Study Materials</h4>
                          </div>
                          <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900 mb-2">
                              {uploadingFiles.length}
                            </div>
                            <p className="text-gray-600">
                              uploaded files and documents
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Productivity Tips */}
                      <div className="mt-8 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-indigo-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">
                              Study Tips for {selectedSubject.name}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {getSubjectProgress() < 30 ? 'Focus on completing basic tasks first.' :
                               getSubjectProgress() < 70 ? 'Good progress! Keep up the consistency.' :
                               'Excellent work! Focus on revision and practice tests.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Empty State - No Subject Selected */
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Subject Selected
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Select a subject from the list or create a new one to view its details,
                  manage tasks, add notes, and track your progress.
                </p>
                <button
                  onClick={() => setIsAddingSubject(true)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Create Your First Subject
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Subject Modal */}
        {(isAddingSubject || isEditingSubject) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {isAddingSubject ? 'Add New Subject' : 'Edit Subject'}
                </h3>
                <button
                  onClick={() => {
                    setIsAddingSubject(false);
                    setIsEditingSubject(false);
                    setNewSubject({ name: '', color: '#3B82F6', icon: 'book-open' });
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Subject Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    placeholder="e.g., Mathematics, Physics, History"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                {/* Color Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableColors.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewSubject({ ...newSubject, color })}
                        className={`w-8 h-8 rounded-full border-2 ${
                          newSubject.color === color ? 'border-gray-800' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Icon
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {availableIcons.map(icon => (
                      <button
                        key={icon}
                        onClick={() => setNewSubject({ ...newSubject, icon })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          newSubject.icon === icon
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        title={icon}
                      >
                        <div className="flex items-center justify-center text-gray-600">
                          {getIconComponent(icon)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setIsAddingSubject(false);
                      setIsEditingSubject(false);
                      setNewSubject({ name: '', color: '#3B82F6', icon: 'book-open' });
                    }}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={isAddingSubject ? handleAddSubject : handleUpdateSubject}
                    disabled={!newSubject.name.trim()}
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAddingSubject ? 'Create Subject' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectVersePage;