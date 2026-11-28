import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  FileCheck2, 
  Sparkles, 
  Save, 
  Printer, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Users, 
  ChevronLeft, 
  ChevronRight, 
  Search,
  ExternalLink,
  Award,
  Info,
  BookOpen,
  RotateCcw,
  Pencil,
  Trash2,
  X
} from 'lucide-react';
import api, { API_SERVER } from '../../lib/api';

export default function TeacherAssessments() {
  const [activeTab, setActiveTab] = useState('behavior'); // 'behavior' | 'skills'
  const [challenges, setChallenges] = useState([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  // â”€â”€â”€ Behavior State â”€â”€â”€
  const [behaviorStudents, setBehaviorStudents] = useState([]);
  const [behaviorSummary, setBehaviorSummary] = useState({ total: 38, onTimeCount: 0, lateCount: 0, missingCount: 0 });
  const [savingBehavior, setSavingBehavior] = useState(false);
  const [syncingBehavior, setSyncingBehavior] = useState(false);

  // â”€â”€â”€ Skills State â”€â”€â”€
  const [rubricStructure, setRubricStructure] = useState(null);
  const [skillMode, setSkillMode] = useState('form'); // 'form' | 'table'
  const [assessmentType, setAssessmentType] = useState('post'); // 'pre' | 'post' | 'challenge'
  const [skillsStudents, setSkillsStudents] = useState([]);
  const [skillsSummary, setSkillsSummary] = useState(null);
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0);
  const [currentScores, setCurrentScores] = useState({});
  const [currentComments, setCurrentComments] = useState('');
  const [savingSkill, setSavingSkill] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // â”€â”€â”€ Quiz State (Pre-test & Post-test) â”€â”€â”€
  const [quizClassSummary, setQuizClassSummary] = useState(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // â”€â”€â”€ Quiz Edit Modal State â”€â”€â”€
  const [editingQuiz, setEditingQuiz] = useState(null); // { studentId, name, quizType, currentScore }
  const [editScore, setEditScore] = useState('');
  const [savingQuizEdit, setSavingQuizEdit] = useState(false);

  const loadQuizClassResults = async () => {
    setLoadingQuiz(true);
    try {
      const res = await api.get('/quizzes/class-results');
      setQuizClassSummary(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // â”€â”€â”€ Quiz Edit Handlers â”€â”€â”€
  const handleOpenEditQuiz = (student, quizType) => {
    setEditingQuiz({ studentId: student.id, name: student.name, quizType, currentScore: quizType === 'pre' ? student.preScore : student.postScore });
    setEditScore(quizType === 'pre' ? (student.preScore ?? '') : (student.postScore ?? ''));
  };

  const handleSaveQuizEdit = async () => {
    if (!editingQuiz) return;
    setSavingQuizEdit(true);
    try {
      await api.put('/quizzes/override', {
        studentId: editingQuiz.studentId,
        quizType: editingQuiz.quizType,
        score: Number(editScore)
      });
      setSaveSuccess(`à¹à¸à¹‰à¹„à¸‚à¸„à¸°à¹à¸™à¸™${editingQuiz.quizType === 'pre' ? 'à¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™' : 'à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™'}à¸‚à¸­à¸‡ ${editingQuiz.name} à¹€à¸›à¹‡à¸™ ${editScore}/10 à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢à¹à¸¥à¹‰à¸§`);
      setTimeout(() => setSaveSuccess(''), 4000);
      setEditingQuiz(null);
      loadQuizClassResults();
    } catch (err) {
      alert(err.response?.data?.error || 'à¹€à¸à¸´à¸”à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”');
    } finally {
      setSavingQuizEdit(false);
    }
  };

  const handleDeleteQuizScore = async (studentId, studentName, quizType) => {
    if (!confirm(`à¸•à¹‰à¸­à¸‡à¸à¸²à¸£à¸¥à¸šà¸„à¸°à¹à¸™à¸™${quizType === 'pre' ? 'à¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™' : 'à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™'}à¸‚à¸­à¸‡ "${studentName}" à¹ƒà¸Šà¹ˆà¸«à¸£à¸·à¸­à¹„à¸¡à¹ˆ?\n(à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸ˆà¸°à¸ªà¸²à¸¡à¸²à¸£à¸–à¸—à¸³à¹à¸šà¸šà¸—à¸”à¸ªà¸­à¸šà¹ƒà¸«à¸¡à¹ˆà¹„à¸”à¹‰)`)) return;
    try {
      await api.delete('/quizzes/override', { data: { studentId, quizType } });
      setSaveSuccess(`à¸¥à¸šà¸„à¸°à¹à¸™à¸™${quizType === 'pre' ? 'à¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™' : 'à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™'}à¸‚à¸­à¸‡ ${studentName} à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢à¹à¸¥à¹‰à¸§`);
      setTimeout(() => setSaveSuccess(''), 3000);
      loadQuizClassResults();
    } catch (err) {
      alert(err.response?.data?.error || 'à¹€à¸à¸´à¸”à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”');
    }
  };

  useEffect(() => {
    if (activeTab === 'quizzes') {
      loadQuizClassResults();
    }
  }, [activeTab]);

  // à¹‚à¸«à¸¥à¸”à¸£à¸²à¸¢à¸à¸²à¸£ Challenges
  useEffect(() => {
    api.get('/challenges')
      .then(res => {
        const list = res.data?.challenges || res.data || [];
        setChallenges(list);
        if (list.length > 0 && !selectedChallengeId) {
          setSelectedChallengeId(String(list[0].id));
        }
      })
      .catch(err => console.error('Error fetching challenges:', err));

    api.get('/assessments/rubric-definition')
      .then(res => setRubricStructure(res.data))
      .catch(err => console.error('Error fetching rubric structure:', err));
  }, []);

  // â”€â”€â”€ Load Behavior Data â”€â”€â”€
  const loadBehaviorData = async (cid) => {
    setLoading(true);
    try {
      const url = cid ? `/assessments/behavior?challengeId=${cid}` : '/assessments/behavior';
      const res = await api.get(url);
      setBehaviorStudents(res.data.students || []);
      setBehaviorSummary(res.data.summary || { total: 38, onTimeCount: 0, lateCount: 0, missingCount: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'behavior') {
      loadBehaviorData(selectedChallengeId);
    }
  }, [activeTab, selectedChallengeId]);

  // â”€â”€â”€ Load Skills Data â”€â”€â”€
  const loadSkillsData = async () => {
    setLoading(true);
    try {
      const cid = assessmentType === 'challenge' && selectedChallengeId ? `&challengeId=${selectedChallengeId}` : '';
      const roundTitle = assessmentType === 'pre' ? 'à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸à¹ˆà¸­à¸™à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰' : (assessmentType === 'post' ? 'à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸«à¸¥à¸±à¸‡à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰' : 'à¸à¸´à¸ˆà¸à¸£à¸£à¸¡ Challenge');
      const res = await api.get(`/assessments/skills?assessmentType=${assessmentType}${cid}&roundTitle=${encodeURIComponent(roundTitle)}`);
      setSkillsStudents(res.data.students || []);
      setSkillsSummary(res.data.summary || null);

      // à¹‚à¸«à¸¥à¸”à¸„à¸°à¹à¸™à¸™à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸—à¸µà¹ˆà¹€à¸¥à¸·à¸­à¸à¸­à¸¢à¸¹à¹ˆ
      if (res.data.students && res.data.students.length > 0) {
        const curStu = res.data.students[selectedStudentIndex] || res.data.students[0];
        setCurrentScores(curStu.scores || {});
        setCurrentComments(curStu.comments || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'skills') {
      loadSkillsData();
    }
  }, [activeTab, assessmentType, selectedChallengeId]);

  // à¹€à¸¡à¸·à¹ˆà¸­à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¹ƒà¸™à¹‚à¸«à¸¡à¸” Form
  useEffect(() => {
    if (skillsStudents.length > 0 && skillsStudents[selectedStudentIndex]) {
      const stu = skillsStudents[selectedStudentIndex];
      setCurrentScores(stu.scores || {});
      setCurrentComments(stu.comments || '');
    }
  }, [selectedStudentIndex, skillsStudents]);

  // â”€â”€â”€ Behavior Handlers â”€â”€â”€
  const handleStatusChange = (studentId, targetStatus) => {
    const updated = behaviorStudents.map(s => {
      if (s.studentId === studentId) {
        // à¸„à¸¥à¸´à¸à¸‹à¹‰à¸³à¸—à¸µà¹ˆà¹€à¸”à¸´à¸¡ à¹ƒà¸«à¹‰à¸¢à¸à¹€à¸¥à¸´à¸à¸à¸²à¸£à¹€à¸¥à¸·à¸­à¸ (à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¹€à¸›à¹‡à¸™ null)
        const nextStatus = s.status === targetStatus ? null : targetStatus;
        return { ...s, status: nextStatus };
      }
      return s;
    });
    setBehaviorStudents(updated);
    setBehaviorSummary({
      total: updated.length,
      onTimeCount: updated.filter(s => s.status === 'on_time').length,
      lateCount: updated.filter(s => s.status === 'late').length,
      missingCount: updated.filter(s => s.status === 'missing').length,
    });
  };

  const handleClearSingleStudent = (studentId) => {
    const updated = behaviorStudents.map(s => s.studentId === studentId ? { ...s, status: null } : s);
    setBehaviorStudents(updated);
    setBehaviorSummary({
      total: updated.length,
      onTimeCount: updated.filter(s => s.status === 'on_time').length,
      lateCount: updated.filter(s => s.status === 'late').length,
      missingCount: updated.filter(s => s.status === 'missing').length,
    });
  };

  const handleClearAllBehavior = async () => {
    if (!confirm('à¸•à¹‰à¸­à¸‡à¸à¸²à¸£à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”à¸«à¸£à¸·à¸­à¹„à¸¡à¹ˆ?')) return;
    const updated = behaviorStudents.map(s => ({ ...s, status: null }));
    setBehaviorStudents(updated);
    setBehaviorSummary({
      total: updated.length,
      onTimeCount: 0,
      lateCount: 0,
      missingCount: 0,
    });
    try {
      await api.post('/assessments/behavior/clear', {
        challengeId: selectedChallengeId || null,
        sessionName: selectedChallengeId ? undefined : 'à¸à¸´à¸ˆà¸à¸£à¸£à¸¡à¸—à¸±à¹ˆà¸§à¹„à¸›'
      });
      setSaveSuccess('à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢à¹à¸¥à¹‰à¸§');
      setTimeout(() => setSaveSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetAllBehavior = (status) => {
    const updated = behaviorStudents.map(s => ({ ...s, status }));
    setBehaviorStudents(updated);
    setBehaviorSummary({
      total: updated.length,
      onTimeCount: status === 'on_time' ? updated.length : 0,
      lateCount: status === 'late' ? updated.length : 0,
      missingCount: status === 'missing' ? updated.length : 0,
    });
  };

  const handleSaveBehavior = async () => {
    setSavingBehavior(true);
    try {
      await api.post('/assessments/behavior/batch', {
        challengeId: selectedChallengeId || null,
        sessionName: selectedChallengeId ? undefined : 'à¸à¸´à¸ˆà¸à¸£à¸£à¸¡à¸—à¸±à¹ˆà¸§à¹„à¸›',
        assessments: behaviorStudents.map(s => ({
          studentId: s.studentId,
          status: s.status,
          note: s.note
        }))
      });
      setSaveSuccess('à¸šà¸±à¸™à¸—à¸¶à¸à¹à¸šà¸šà¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢à¹à¸¥à¹‰à¸§');
      setTimeout(() => setSaveSuccess(''), 3000);
      loadBehaviorData(selectedChallengeId);
    } catch (err) {
      alert(err.response?.data?.error || 'à¹€à¸à¸´à¸”à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¹ƒà¸™à¸à¸²à¸£à¸šà¸±à¸™à¸—à¸¶à¸');
    } finally {
      setSavingBehavior(false);
    }
  };

  const handleAutoSyncBehavior = async () => {
    if (!selectedChallengeId) {
      alert('à¸à¸£à¸¸à¸“à¸²à¹€à¸¥à¸·à¸­à¸ Challenge à¸à¹ˆà¸­à¸™à¸—à¸³à¸à¸²à¸£à¸‹à¸´à¸‡à¸„à¹Œà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¹ˆà¸‡à¸‡à¸²à¸™');
      return;
    }
    if (!confirm('à¸•à¹‰à¸­à¸‡à¸à¸²à¸£à¸”à¸¶à¸‡à¸ªà¸–à¸²à¸™à¸°à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡à¸ˆà¸²à¸à¸£à¸°à¸šà¸šà¸¡à¸²à¸šà¸±à¸™à¸—à¸¶à¸à¸­à¸±à¸•à¹‚à¸™à¸¡à¸±à¸•à¸´à¸«à¸£à¸·à¸­à¹„à¸¡à¹ˆ? (à¸ªà¸–à¸²à¸™à¸°à¹€à¸”à¸´à¸¡à¸ˆà¸°à¸–à¸¹à¸à¸­à¸±à¸›à¹€à¸”à¸•à¸•à¸²à¸¡à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™)')) {
      return;
    }
    setSyncingBehavior(true);
    try {
      const res = await api.post('/assessments/behavior/auto-sync', { challengeId: selectedChallengeId });
      setSaveSuccess(`à¸”à¸¶à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸ˆà¸²à¸à¸£à¸°à¸šà¸šà¸ªà¸³à¹€à¸£à¹‡à¸ˆ (${res.data.syncedCount} à¸„à¸™)`);
      setTimeout(() => setSaveSuccess(''), 4000);
      loadBehaviorData(selectedChallengeId);
    } catch (err) {
      alert(err.response?.data?.error || 'à¹€à¸à¸´à¸”à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¹ƒà¸™à¸à¸²à¸£à¸”à¸¶à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¹ˆà¸‡à¸‡à¸²à¸™');
    } finally {
      setSyncingBehavior(false);
    }
  };

  // â”€â”€â”€ Skills Handlers â”€â”€â”€
  const handleScoreChange = (itemId, scoreVal) => {
    setCurrentScores(prev => ({
      ...prev,
      [itemId]: Number(scoreVal)
    }));
  };

  const handleQuickFill = (score) => {
    if (!rubricStructure) return;
    const newScores = {};
    rubricStructure.categories.forEach(cat => {
      cat.items.forEach(it => {
        newScores[it.id] = score;
      });
    });
    setCurrentScores(newScores);
  };

  const calculateCurrentTotal = () => {
    if (!rubricStructure) return { total: 0, percent: 0, quality: 'à¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¸›à¸£à¸°à¹€à¸¡à¸´à¸™' };
    let sum = 0;
    let count = 0;
    rubricStructure.categories.forEach(cat => {
      cat.items.forEach(it => {
        sum += (Number(currentScores[it.id]) || 0);
        count++;
      });
    });
    const max = count * 5; // 105
    const percent = Number(((sum / max) * 100).toFixed(2));
    let quality = 'à¸›à¸£à¸±à¸šà¸›à¸£à¸¸à¸‡';
    if (percent >= 80) quality = 'à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡';
    else if (percent >= 70) quality = 'à¸”à¸µà¸¡à¸²à¸';
    else if (percent >= 60) quality = 'à¸›à¸²à¸™à¸à¸¥à¸²à¸‡';
    else if (percent >= 50) quality = 'à¸žà¸­à¹ƒà¸Šà¹‰';
    return { total: sum, percent, quality, max };
  };

  const handleSaveSkill = async (andNext = false) => {
    const currentStudent = skillsStudents[selectedStudentIndex];
    if (!currentStudent) return;
    setSavingSkill(true);
    try {
      const roundTitle = assessmentType === 'pre' ? 'à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸à¹ˆà¸­à¸™à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰' : (assessmentType === 'post' ? 'à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸«à¸¥à¸±à¸‡à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰' : 'à¸à¸´à¸ˆà¸à¸£à¸£à¸¡ Challenge');
      await api.post('/assessments/skills', {
        studentId: currentStudent.studentId,
        challengeId: assessmentType === 'challenge' ? selectedChallengeId : null,
        assessmentType,
        roundTitle,
        scores: currentScores,
        comments: currentComments,
        evaluatorName: 'à¸™à¸²à¸‡à¸ªà¸²à¸§à¸¨à¸´à¸£à¸´à¸›à¸£à¸°à¸ à¸² à¸ªà¸¡à¸šà¸±à¸•à¸´à¸„à¸³'
      });
      setSaveSuccess(`à¸šà¸±à¸™à¸—à¸¶à¸à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸‚à¸­à¸‡ ${currentStudent.name} à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢à¹à¸¥à¹‰à¸§`);
      setTimeout(() => setSaveSuccess(''), 3000);

      // à¸­à¸±à¸›à¹€à¸”à¸• state à¸—à¹‰à¸­à¸‡à¸–à¸´à¹ˆà¸™
      const scoreData = calculateCurrentTotal();
      setSkillsStudents(prev => prev.map((s, idx) => idx === selectedStudentIndex ? {
        ...s,
        isEvaluated: true,
        scores: { ...currentScores },
        totalScore: scoreData.total,
        scorePercentage: scoreData.percent,
        qualityLevel: scoreData.quality,
        comments: currentComments
      } : s));

      if (andNext && selectedStudentIndex < skillsStudents.length - 1) {
        setSelectedStudentIndex(prev => prev + 1);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'à¹€à¸à¸´à¸”à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¹ƒà¸™à¸à¸²à¸£à¸šà¸±à¸™à¸—à¸¶à¸à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleExportCSV = (type) => {
    const token = localStorage.getItem('cbl_token');
    let url = '';
    if (type === 'behavior') {
      const cid = selectedChallengeId ? `?challengeId=${selectedChallengeId}` : '';
      url = `${API_SERVER}/api/assessments/export/behavior/csv${cid}`;
    } else {
      const cid = assessmentType === 'challenge' && selectedChallengeId ? `&challengeId=${selectedChallengeId}` : '';
      url = `${API_SERVER}/api/assessments/export/skills/csv?assessmentType=${assessmentType}${cid}`;
    }
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  const currentStudent = skillsStudents[selectedStudentIndex] || null;
  const currentTotal = calculateCurrentTotal();

  // à¸à¸£à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸•à¸²à¸¡à¸„à¹‰à¸™à¸«à¸²
  const filteredBehavior = behaviorStudents.filter(s => 
    s.name.includes(searchQuery) || s.studentCode.includes(searchQuery) || String(s.orderNum).includes(searchQuery)
  );

  const filteredSkills = skillsStudents.filter(s =>
    s.name.includes(searchQuery) || s.studentCode.includes(searchQuery) || String(s.orderNum).includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* â”€â”€â”€ Top Header (Screen view) â”€â”€â”€ */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
            <ClipboardCheck size={16} /> à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸¡à¸·à¸­à¸à¸²à¸£à¸§à¸´à¸ˆà¸±à¸¢à¹à¸¥à¸°à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸œà¸¥ CBL
          </div>
          <h1 className="text-2xl font-bold text-gray-800">à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸ªà¸³à¸«à¸£à¸±à¸šà¸„à¸£à¸¹à¸œà¸¹à¹‰à¸ªà¸­à¸™</h1>
          <p className="text-xs text-gray-500 mt-1">
            à¹‚à¸„à¸£à¸‡à¸à¸²à¸£: à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š Challenge-Based Learning à¹€à¸žà¸·à¹ˆà¸­à¸ªà¹ˆà¸‡à¹€à¸ªà¸£à¸´à¸¡à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­ à¸›à¸§à¸Š.1
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
            <span>à¸œà¸¹à¹‰à¸žà¸±à¸’à¸™à¸²: <strong className="text-gray-700">à¸™à¸²à¸‡à¸ªà¸²à¸§à¸¨à¸´à¸£à¸´à¸›à¸£à¸°à¸ à¸² à¸ªà¸¡à¸šà¸±à¸•à¸´à¸„à¸³</strong></span>
            <span>â€¢</span>
            <span>à¸­à¸²à¸ˆà¸²à¸£à¸¢à¹Œà¸—à¸µà¹ˆà¸›à¸£à¸¶à¸à¸©à¸²: <strong className="text-gray-700">à¸™à¸²à¸‡à¸ªà¸²à¸§à¸ªà¸²à¸¢à¹ƒà¸ˆ à¸žà¸²à¸™à¸´à¸Šà¸à¸¸à¸¥</strong></span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap bg-slate-100 p-1.5 rounded-xl self-start md:self-auto gap-1">
          <button
            onClick={() => setActiveTab('behavior')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium text-xs transition-all ${
              activeTab === 'behavior' ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock size={15} /> 1. à¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™ (3 à¸”à¹‰à¸²à¸™)
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium text-xs transition-all ${
              activeTab === 'skills' ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award size={15} /> 2. à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸° Canva (21 à¸‚à¹‰à¸­)
          </button>
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium text-xs transition-all ${
              activeTab === 'quizzes' ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileCheck2 size={15} /> 3. à¹à¸šà¸šà¸—à¸”à¸ªà¸­à¸šà¸à¹ˆà¸­à¸™-à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™ (10 à¸‚à¹‰à¸­)
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="no-print p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-medium flex items-center justify-between animate-fade-in">
          <span className="flex items-center gap-2"><CheckCircle2 size={18} /> {saveSuccess}</span>
          <button onClick={() => setSaveSuccess('')} className="text-green-600 hover:text-green-800 text-xs">âœ•</button>
        </div>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          TAB 1: à¹à¸šà¸šà¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ (3 à¸”à¹‰à¸²à¸™)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {activeTab === 'behavior' && (
        <div className="space-y-6">
          {/* Controls & Action Bar */}
          <div className="no-print card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">à¹€à¸¥à¸·à¸­à¸à¸à¸´à¸ˆà¸à¸£à¸£à¸¡ / Challenge:</label>
                <select
                  value={selectedChallengeId}
                  onChange={(e) => setSelectedChallengeId(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:outline-none focus:border-primary"
                >
                  <option value="">-- à¸à¸´à¸ˆà¸à¸£à¸£à¸¡à¸—à¸±à¹ˆà¸§à¹„à¸› / à¸ à¸²à¸žà¸£à¸§à¸¡à¸§à¸´à¸Šà¸² --</option>
                  {challenges.map(c => (
                    <option key={c.id} value={c.id}>ðŸŽ¯ {c.title}</option>
                  ))}
                </select>
              </div>

              {/* Quick auto-sync */}
              {selectedChallengeId && (
                <button
                  onClick={handleAutoSyncBehavior}
                  disabled={syncingBehavior}
                  className="mt-4 px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-semibold border border-blue-200 flex items-center gap-1.5 transition-all shadow-xs"
                  title="à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡à¹ƒà¸™à¸£à¸°à¸šà¸š à¹à¸¥à¹‰à¸§à¸•à¸´à¹Šà¸à¹€à¸¥à¸·à¸­à¸à¹ƒà¸«à¹‰à¸­à¸±à¸•à¹‚à¸™à¸¡à¸±à¸•à¸´"
                >
                  <RefreshCw size={13} className={syncingBehavior ? 'animate-spin' : ''} />
                  {syncingBehavior ? 'à¸à¸³à¸¥à¸±à¸‡à¸‹à¸´à¸‡à¸„à¹Œ...' : 'âš¡ à¸”à¸¶à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸­à¸±à¸•à¹‚à¸™à¸¡à¸±à¸•à¸´'}
                </button>
              )}

              {/* Quick Actions */}
              <div className="mt-4 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetAllBehavior('on_time')}
                  className="px-2.5 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl text-xs font-semibold border border-green-200 transition-all"
                  title="à¸•à¸´à¹Šà¸à¸ªà¹ˆà¸‡à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²à¹ƒà¸«à¹‰à¸—à¸¸à¸à¸„à¸™"
                >
                  âœ“ à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²à¸—à¸¸à¸à¸„à¸™
                </button>
                <button
                  type="button"
                  onClick={handleClearAllBehavior}
                  className="px-2.5 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-semibold border border-rose-200 flex items-center gap-1 transition-all"
                  title="à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¸—à¸µà¹ˆà¹€à¸¥à¸·à¸­à¸à¹„à¸§à¹‰à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”"
                >
                  <RotateCcw size={12} /> à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
                </button>
              </div>
            </div>

            {/* Print & Save Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleExportCSV('behavior')}
                className="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                onClick={handlePrint}
                className="px-3.5 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Printer size={14} /> à¸žà¸´à¸¡à¸žà¹Œà¹à¸šà¸šà¸šà¸±à¸™à¸—à¸¶à¸ (A4)
              </button>
              <button
                onClick={handleSaveBehavior}
                disabled={savingBehavior}
                className="btn-primary py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Save size={14} /> {savingBehavior ? 'à¸à¸³à¸¥à¸±à¸‡à¸šà¸±à¸™à¸—à¸¶à¸...' : 'à¸šà¸±à¸™à¸—à¸¶à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥'}
              </button>
            </div>
          </div>

          {/* Research Context & Instruction Box */}
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl text-xs text-gray-700 space-y-2">
            <div className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Info size={16} className="text-primary" /> à¸„à¸³à¸Šà¸µà¹‰à¹à¸ˆà¸‡à¹€à¸à¸“à¸‘à¹Œà¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™ (3 à¸”à¹‰à¸²à¸™)
            </div>
            <p className="text-gray-600 leading-relaxed">
              à¹à¸šà¸šà¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸‰à¸šà¸±à¸šà¸™à¸µà¹‰ à¸ˆà¸±à¸”à¸—à¸³à¸‚à¸¶à¹‰à¸™à¹€à¸žà¸·à¹ˆà¸­à¹ƒà¸Šà¹‰à¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ à¸£à¸°à¸«à¸§à¹ˆà¸²à¸‡à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š Challenge-Based Learning (CBL) à¹‚à¸”à¸¢à¸œà¸¹à¹‰à¸§à¸´à¸ˆà¸±à¸¢à¸žà¸´à¸ˆà¸²à¸£à¸“à¸²à¸ˆà¸²à¸à¸§à¸±à¸™à¹à¸¥à¸°à¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ à¹à¸¥à¸°à¸—à¸³à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸«à¸¡à¸²à¸¢ âœ“ à¸¥à¸‡à¹ƒà¸™à¸Šà¹ˆà¸­à¸‡à¸—à¸µà¹ˆà¸•à¸£à¸‡à¸à¸±à¸šà¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ à¹à¸šà¹ˆà¸‡à¸­à¸­à¸à¹€à¸›à¹‡à¸™ 3 à¸”à¹‰à¸²à¸™:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-white rounded-xl border border-green-200">
                <span className="font-bold text-green-700">1. à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²</span>
                <p className="text-[11px] text-gray-500 mt-1">
                  à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸ªà¹ˆà¸‡à¸Šà¸´à¹‰à¸™à¸‡à¸²à¸™à¸«à¸£à¸·à¸­à¸ à¸²à¸£à¸à¸´à¸ˆà¸—à¸µà¹ˆà¹„à¸”à¹‰à¸£à¸±à¸šà¸¡à¸­à¸šà¸«à¸¡à¸²à¸¢ à¸à¹ˆà¸­à¸™à¸«à¸£à¸·à¸­à¸ à¸²à¸¢à¹ƒà¸™à¸§à¸±à¸™à¹à¸¥à¸°à¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸œà¸¹à¹‰à¸ªà¸­à¸™à¸à¸³à¸«à¸™à¸” à¹à¸¥à¸°à¸”à¸³à¹€à¸™à¸´à¸™à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸œà¹ˆà¸²à¸™à¸Šà¹ˆà¸­à¸‡à¸—à¸²à¸‡à¸—à¸µà¹ˆà¸à¸³à¸«à¸™à¸”à¹„à¸§à¹‰à¸­à¸¢à¹ˆà¸²à¸‡à¸–à¸¹à¸à¸•à¹‰à¸­à¸‡à¹à¸¥à¸°à¹€à¸£à¸µà¸¢à¸šà¸£à¹‰à¸­à¸¢
                </p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-amber-200">
                <span className="font-bold text-amber-700">2. à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸¥à¹ˆà¸²à¸Šà¹‰à¸²</span>
                <p className="text-[11px] text-gray-500 mt-1">
                  à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸ªà¹ˆà¸‡à¸Šà¸´à¹‰à¸™à¸‡à¸²à¸™à¸«à¸£à¸·à¸­à¸ à¸²à¸£à¸à¸´à¸ˆà¸—à¸µà¹ˆà¹„à¸”à¹‰à¸£à¸±à¸šà¸¡à¸­à¸šà¸«à¸¡à¸²à¸¢ à¸«à¸¥à¸±à¸‡à¸ˆà¸²à¸à¸§à¸±à¸™à¸«à¸£à¸·à¸­à¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸œà¸¹à¹‰à¸ªà¸­à¸™à¸à¸³à¸«à¸™à¸” à¹„à¸¡à¹ˆà¸§à¹ˆà¸²à¸ˆà¸°à¹€à¸›à¹‡à¸™à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸”à¹‰à¸§à¸¢à¸•à¸™à¹€à¸­à¸‡à¸«à¸£à¸·à¸­à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸ à¸²à¸¢à¸«à¸¥à¸±à¸‡à¸ˆà¸²à¸à¹„à¸”à¹‰à¸£à¸±à¸šà¸à¸²à¸£à¹à¸ˆà¹‰à¸‡à¹€à¸•à¸·à¸­à¸™
                </p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-red-200">
                <span className="font-bold text-red-700">3. à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡à¸‡à¸²à¸™</span>
                <p className="text-[11px] text-gray-500 mt-1">
                  à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡à¸Šà¸´à¹‰à¸™à¸‡à¸²à¸™à¸«à¸£à¸·à¸­à¸ à¸²à¸£à¸à¸´à¸ˆà¸—à¸µà¹ˆà¹„à¸”à¹‰à¸£à¸±à¸šà¸¡à¸­à¸šà¸«à¸¡à¸²à¸¢à¸ à¸²à¸¢à¹ƒà¸™à¸£à¸°à¸¢à¸°à¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸à¸³à¸«à¸™à¸” à¹à¸¥à¸°à¹„à¸¡à¹ˆà¸¡à¸µà¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸ à¸²à¸¢à¹ƒà¸™à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸²à¸—à¸µà¹ˆà¸œà¸¹à¹‰à¸§à¸´à¸ˆà¸±à¸¢à¸à¸³à¸«à¸™à¸”à¹€à¸žà¸´à¹ˆà¸¡à¹€à¸•à¸´à¸¡à¸ªà¸³à¸«à¸£à¸±à¸šà¸à¸²à¸£à¸•à¸´à¸”à¸•à¸²à¸¡à¸‡à¸²à¸™
                </p>
              </div>
            </div>
          </div>

          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
            <div className="card p-4 flex items-center justify-between border-l-4 border-slate-400">
              <div>
                <p className="text-[11px] text-gray-400 font-bold uppercase">à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”</p>
                <h3 className="text-2xl font-bold text-gray-800">{behaviorSummary.total} à¸„à¸™</h3>
              </div>
              <Users size={28} className="text-slate-300" />
            </div>
            <div className="card p-4 flex items-center justify-between border-l-4 border-green-500">
              <div>
                <p className="text-[11px] text-green-600 font-bold uppercase">à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²</p>
                <h3 className="text-2xl font-bold text-green-600">
                  {behaviorSummary.onTimeCount} <span className="text-xs font-normal text-gray-500">({Math.round((behaviorSummary.onTimeCount / (behaviorSummary.total || 1)) * 100)}%)</span>
                </h3>
              </div>
              <CheckCircle2 size={28} className="text-green-300" />
            </div>
            <div className="card p-4 flex items-center justify-between border-l-4 border-amber-500">
              <div>
                <p className="text-[11px] text-amber-600 font-bold uppercase">à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸¥à¹ˆà¸²à¸Šà¹‰à¸²</p>
                <h3 className="text-2xl font-bold text-amber-600">
                  {behaviorSummary.lateCount} <span className="text-xs font-normal text-gray-500">({Math.round((behaviorSummary.lateCount / (behaviorSummary.total || 1)) * 100)}%)</span>
                </h3>
              </div>
              <Clock size={28} className="text-amber-300" />
            </div>
            <div className="card p-4 flex items-center justify-between border-l-4 border-red-500">
              <div>
                <p className="text-[11px] text-red-600 font-bold uppercase">à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡à¸‡à¸²à¸™</p>
                <h3 className="text-2xl font-bold text-red-600">
                  {behaviorSummary.missingCount} <span className="text-xs font-normal text-gray-500">({Math.round((behaviorSummary.missingCount / (behaviorSummary.total || 1)) * 100)}%)</span>
                </h3>
              </div>
              <XCircle size={28} className="text-red-300" />
            </div>
          </div>

          {/* â”€â”€â”€ OFFICIAL PRINTABLE FORM (à¸•à¸£à¸‡à¸•à¸²à¸¡ PDF à¹€à¸›à¹Šà¸°à¹†) â”€â”€â”€ */}
          <div className="printable-area bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
            {/* Header Document */}
            <div className="text-center space-y-1.5 pb-6 border-b border-gray-200">
              <h2 className="text-base md:text-lg font-bold text-gray-900 leading-snug">
                à¹à¸šà¸šà¸šà¸±à¸™à¸—à¸¶à¸à¸žà¸¤à¸•à¸´à¸à¸£à¸£à¸¡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸‚à¸­à¸‡à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š<br />
                Challenge-Based Learning à¹€à¸žà¸·à¹ˆà¸­à¸ªà¹ˆà¸‡à¹€à¸ªà¸£à¸´à¸¡à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­<br />
                à¸ªà¸³à¸«à¸£à¸±à¸šà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸£à¸°à¸”à¸±à¸šà¸›à¸£à¸°à¸à¸²à¸¨à¸™à¸µà¸¢à¸šà¸±à¸•à¸£à¸§à¸´à¸Šà¸²à¸Šà¸µà¸žà¸Šà¸±à¹‰à¸™à¸›à¸µà¸—à¸µà¹ˆ 1
              </h2>
              <div className="text-xs text-gray-600 space-y-0.5 pt-2">
                <p><strong>à¸Šà¸·à¹ˆà¸­à¹‚à¸„à¸£à¸‡à¸à¸²à¸£:</strong> à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š Challenge-Based Learning à¹€à¸žà¸·à¹ˆà¸­à¸ªà¹ˆà¸‡à¹€à¸ªà¸£à¸´à¸¡à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­</p>
                <p><strong>à¸œà¸¹à¹‰à¸žà¸±à¸’à¸™à¸²:</strong> à¸™à¸²à¸‡à¸ªà¸²à¸§à¸¨à¸´à¸£à¸´à¸›à¸£à¸°à¸ à¸² à¸ªà¸¡à¸šà¸±à¸•à¸´à¸„à¸³ &nbsp;&nbsp;|&nbsp;&nbsp; <strong>à¸­à¸²à¸ˆà¸²à¸£à¸¢à¹Œà¸—à¸µà¹ˆà¸›à¸£à¸¶à¸à¸©à¸²:</strong> à¸™à¸²à¸‡à¸ªà¸²à¸§à¸ªà¸²à¸¢à¹ƒà¸ˆ à¸žà¸²à¸™à¸´à¸Šà¸à¸¸à¸¥</p>
                {selectedChallengeId && (
                  <p className="text-primary font-bold">
                    à¸à¸´à¸ˆà¸à¸£à¸£à¸¡à¸—à¸µà¹ˆà¸šà¸±à¸™à¸—à¸¶à¸: {challenges.find(c => String(c.id) === String(selectedChallengeId))?.title || 'Challenge'}
                  </p>
                )}
              </div>
            </div>

            {/* Filter Search inside card (Screen only) */}
            <div className="no-print my-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative w-64">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="à¸„à¹‰à¸™à¸«à¸²à¸£à¸«à¸±à¸ª à¸«à¸£à¸·à¸­ à¸Šà¸·à¹ˆà¸­à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-gray-400">ðŸ’¡ à¸„à¸¥à¸´à¸à¸‹à¹‰à¸³à¸—à¸µà¹ˆà¸•à¸±à¸§à¹€à¸¥à¸·à¸­à¸à¹€à¸”à¸´à¸¡à¹€à¸žà¸·à¹ˆà¸­à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸² (à¸¢à¸à¹€à¸¥à¸´à¸)</span>
                <span className="text-xs text-gray-400 font-medium">à¹à¸ªà¸”à¸‡ {filteredBehavior.length} à¸ˆà¸²à¸ {behaviorSummary.total || 38} à¸„à¸™</span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-xs text-left border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 text-gray-800 text-center font-bold">
                    <th className="border border-gray-300 py-2.5 px-2 w-12">à¸¥à¸³à¸”à¸±à¸š</th>
                    <th className="border border-gray-300 py-2.5 px-3 text-left w-28">à¸£à¸«à¸±à¸ªà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™</th>
                    <th className="border border-gray-300 py-2.5 px-4 text-left">à¸£à¸²à¸¢à¸Šà¸·à¹ˆà¸­</th>
                    <th className="border border-gray-300 py-2.5 px-2 w-28 bg-green-50 text-green-800">à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²</th>
                    <th className="border border-gray-300 py-2.5 px-2 w-28 bg-amber-50 text-amber-800">à¸ªà¹ˆà¸‡à¸‡à¸²à¸™à¸¥à¹ˆà¸²à¸Šà¹‰à¸²</th>
                    <th className="border border-gray-300 py-2.5 px-2 w-28 bg-red-50 text-red-800">à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡à¸‡à¸²à¸™</th>
                    <th className="border border-gray-300 py-2.5 px-3 text-left no-print w-40">à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸£à¸°à¸šà¸š / à¸«à¸¡à¸²à¸¢à¹€à¸«à¸•à¸¸</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBehavior.map((stu) => {
                    const sys = stu.systemData;
                    return (
                      <tr key={stu.studentId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="border border-gray-300 py-2 px-2 text-center text-gray-600 font-medium">
                          {stu.orderNum}
                        </td>
                        <td className="border border-gray-300 py-2 px-3 text-gray-600 font-mono text-[11px]">
                          {stu.studentCode}
                        </td>
                        <td className="border border-gray-300 py-2 px-4 font-medium text-gray-800">
                          {stu.name}
                        </td>

                        {/* à¸ªà¹ˆà¸‡à¸•à¸£à¸‡à¹€à¸§à¸¥à¸² */}
                        <td
                          onClick={() => handleStatusChange(stu.studentId, 'on_time')}
                          className={`border border-gray-300 py-2 px-2 text-center cursor-pointer transition-all ${
                            stu.status === 'on_time' ? 'bg-green-100 text-green-900 font-bold' : 'hover:bg-green-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="radio"
                              name={`beh_${stu.studentId}`}
                              checked={stu.status === 'on_time'}
                              onChange={() => handleStatusChange(stu.studentId, 'on_time')}
                              className="w-4 h-4 accent-green-600 cursor-pointer"
                            />
                            <span className="hidden print:inline font-bold">âœ“</span>
                          </div>
                        </td>

                        {/* à¸ªà¹ˆà¸‡à¸¥à¹ˆà¸²à¸Šà¹‰à¸² */}
                        <td
                          onClick={() => handleStatusChange(stu.studentId, 'late')}
                          className={`border border-gray-300 py-2 px-2 text-center cursor-pointer transition-all ${
                            stu.status === 'late' ? 'bg-amber-100 text-amber-900 font-bold' : 'hover:bg-amber-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="radio"
                              name={`beh_${stu.studentId}`}
                              checked={stu.status === 'late'}
                              onChange={() => handleStatusChange(stu.studentId, 'late')}
                              className="w-4 h-4 accent-amber-600 cursor-pointer"
                            />
                            <span className="hidden print:inline font-bold">âœ“</span>
                          </div>
                        </td>

                        {/* à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡à¸‡à¸²à¸™ */}
                        <td
                          onClick={() => handleStatusChange(stu.studentId, 'missing')}
                          className={`border border-gray-300 py-2 px-2 text-center cursor-pointer transition-all ${
                            stu.status === 'missing' ? 'bg-red-100 text-red-900 font-bold' : 'hover:bg-red-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="radio"
                              name={`beh_${stu.studentId}`}
                              checked={stu.status === 'missing'}
                              onChange={() => handleStatusChange(stu.studentId, 'missing')}
                              className="w-4 h-4 accent-red-600 cursor-pointer"
                            />
                            <span className="hidden print:inline font-bold">âœ“</span>
                          </div>
                        </td>

                        {/* Notes / System feedback / Clear single */}
                        <td className="border border-gray-300 py-2 px-3 no-print">
                          <div className="flex items-center justify-between gap-1">
                            {sys ? (
                              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
                                sys.detectedStatus === 'on_time' ? 'bg-green-50 text-green-700' : (sys.detectedStatus === 'late' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500')
                              }`}>
                                à¸£à¸°à¸šà¸š: {sys.detectedStatus === 'on_time' ? 'à¸ªà¹ˆà¸‡à¸•à¸£à¸‡à¹€à¸§à¸¥à¸²' : (sys.detectedStatus === 'late' ? 'à¸ªà¹ˆà¸‡à¸Šà¹‰à¸²' : 'à¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¸ªà¹ˆà¸‡')}
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-400">-</span>
                            )}
                            {stu.status && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleClearSingleStudent(stu.studentId);
                                }}
                                className="text-[10px] text-gray-400 hover:text-rose-600 hover:bg-rose-50 px-1.5 py-0.5 rounded transition-colors font-medium border border-transparent hover:border-rose-200"
                                title="à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²à¸„à¸™à¸™à¸µà¹‰"
                              >
                                âœ• à¸¥à¹‰à¸²à¸‡
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>


          </div>
        </div>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          TAB 2: à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ Canva (4 à¸”à¹‰à¸²à¸™ 21 à¸‚à¹‰à¸­ 5 à¸£à¸°à¸”à¸±à¸š)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          {/* Sub Header & Mode Selector */}
          <div className="no-print card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">à¸£à¸­à¸šà¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™:</label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setAssessmentType('post')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      assessmentType === 'post' ? 'bg-white text-primary shadow-xs' : 'text-gray-600'
                    }`}
                  >
                    à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸«à¸¥à¸±à¸‡à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Post-test)
                  </button>
                  <button
                    onClick={() => setAssessmentType('pre')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      assessmentType === 'pre' ? 'bg-white text-primary shadow-xs' : 'text-gray-600'
                    }`}
                  >
                    à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸à¹ˆà¸­à¸™à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Pre-test)
                  </button>
                  <button
                    onClick={() => setAssessmentType('challenge')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      assessmentType === 'challenge' ? 'bg-white text-primary shadow-xs' : 'text-gray-600'
                    }`}
                  >
                    à¸•à¸²à¸¡ Challenge
                  </button>
                </div>
              </div>

              {assessmentType === 'challenge' && (
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">à¹€à¸¥à¸·à¸­à¸ Challenge:</label>
                  <select
                    value={selectedChallengeId}
                    onChange={(e) => setSelectedChallengeId(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:outline-none focus:border-primary"
                  >
                    {challenges.map(c => (
                      <option key={c.id} value={c.id}>ðŸŽ¯ {c.title}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* View Switch */}
              <div className="mt-4 flex bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setSkillMode('form')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    skillMode === 'form' ? 'bg-white text-primary shadow-xs' : 'text-gray-600'
                  }`}
                >
                  ðŸ“ à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸£à¸²à¸¢à¸šà¸¸à¸„à¸„à¸¥
                </button>
                <button
                  onClick={() => setSkillMode('table')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    skillMode === 'table' ? 'bg-white text-primary shadow-xs' : 'text-gray-600'
                  }`}
                >
                  ðŸ“Š à¸•à¸²à¸£à¸²à¸‡à¸ªà¸£à¸¸à¸›à¸—à¸±à¹‰à¸‡à¸«à¹‰à¸­à¸‡ ({skillsStudents.length || 38} à¸„à¸™)
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleExportCSV('skills')}
                className="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Download size={14} /> Export CSV (à¸§à¸´à¸ˆà¸±à¸¢)
              </button>
              <button
                onClick={handlePrint}
                className="px-3.5 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Printer size={14} /> à¸žà¸´à¸¡à¸žà¹Œà¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™ (A4)
              </button>
            </div>
          </div>

          {/* Description & Rating Rubric Levels Box */}
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl text-xs text-gray-700 space-y-3">
            <div className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Info size={16} className="text-primary" /> à¸„à¸³à¸Šà¸µà¹‰à¹à¸ˆà¸‡à¹à¸¥à¸°à¹€à¸à¸“à¸‘à¹Œà¸£à¸°à¸”à¸±à¸šà¸„à¸°à¹à¸™à¸™ (Rating Scale 5 à¸£à¸°à¸”à¸±à¸š)
            </div>
            <p className="text-gray-600 leading-relaxed">
              à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¸‰à¸šà¸±à¸šà¸™à¸µà¹‰ à¸ˆà¸±à¸”à¸—à¸³à¸‚à¸¶à¹‰à¸™à¹€à¸žà¸·à¹ˆà¸­à¹ƒà¸Šà¹‰à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¸‚à¸­à¸‡à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¹ƒà¸™à¸à¸²à¸£à¸—à¸³à¸à¸´à¸ˆà¸à¸£à¸£à¸¡à¹à¸¥à¸°à¸ªà¸£à¹‰à¸²à¸‡à¸œà¸¥à¸‡à¸²à¸™à¹ƒà¸™à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­ à¸•à¸²à¸¡à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š Challenge-Based Learning (CBL) à¹‚à¸”à¸¢à¸œà¸¹à¹‰à¸§à¸´à¸ˆà¸±à¸¢à¸žà¸´à¸ˆà¸²à¸£à¸“à¸²à¸ˆà¸²à¸à¸„à¸§à¸²à¸¡à¸ªà¸²à¸¡à¸²à¸£à¸–à¹ƒà¸™à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ à¸à¸²à¸£à¹ƒà¸Šà¹‰à¹‚à¸›à¸£à¹à¸à¸£à¸¡ Canva à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¸•à¸²à¸¡à¸‚à¸±à¹‰à¸™à¸•à¸­à¸™ à¹à¸¥à¸°à¸„à¸¸à¸“à¸ à¸²à¸žà¸‚à¸­à¸‡à¸œà¸¥à¸‡à¸²à¸™à¸—à¸µà¹ˆà¸ªà¸£à¹‰à¸²à¸‡à¸‚à¸¶à¹‰à¸™ (à¹à¸šà¹ˆà¸‡à¹€à¸›à¹‡à¸™ 4 à¸”à¹‰à¸²à¸™ à¸£à¸§à¸¡ 21 à¸‚à¹‰à¸­ à¸„à¸°à¹à¸™à¸™à¹€à¸•à¹‡à¸¡ 105 à¸„à¸°à¹à¸™à¸™)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
              <div className="p-2.5 bg-green-50/80 border border-green-200 rounded-xl">
                <span className="font-bold text-green-800 text-xs">5 à¸„à¸°à¹à¸™à¸™ : à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡</span>
                <p className="text-[10.5px] text-green-950 mt-1">à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¸–à¸¹à¸à¸•à¹‰à¸­à¸‡ à¸„à¸£à¸šà¸–à¹‰à¸§à¸™ à¸„à¸¥à¹ˆà¸­à¸‡à¹à¸„à¸¥à¹ˆà¸§ à¹à¸¥à¸°à¸”à¸³à¹€à¸™à¸´à¸™à¸‡à¸²à¸™à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰ Canva à¹„à¸”à¹‰à¸”à¹‰à¸§à¸¢à¸•à¸™à¹€à¸­à¸‡à¸­à¸¢à¹ˆà¸²à¸‡à¸¡à¸µà¸›à¸£à¸°à¸ªà¸´à¸—à¸˜à¸´à¸ à¸²à¸ž</p>
              </div>
              <div className="p-2.5 bg-blue-50/80 border border-blue-200 rounded-xl">
                <span className="font-bold text-blue-800 text-xs">4 à¸„à¸°à¹à¸™à¸™ : à¸”à¸µà¸¡à¸²à¸</span>
                <p className="text-[10.5px] text-blue-950 mt-1">à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¸–à¸¹à¸à¸•à¹‰à¸­à¸‡à¹à¸¥à¸°à¸„à¸£à¸šà¸–à¹‰à¸§à¸™à¹€à¸›à¹‡à¸™à¸ªà¹ˆà¸§à¸™à¹ƒà¸«à¸à¹ˆ à¸¡à¸µà¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¹€à¸¥à¹‡à¸à¸™à¹‰à¸­à¸¢ à¹à¸¥à¸°à¹à¸à¹‰à¹„à¸‚à¹„à¸”à¹‰à¸”à¹‰à¸§à¸¢à¸•à¸™à¹€à¸­à¸‡</p>
              </div>
              <div className="p-2.5 bg-yellow-50/80 border border-yellow-200 rounded-xl">
                <span className="font-bold text-yellow-800 text-xs">3 à¸„à¸°à¹à¸™à¸™ : à¸›à¸²à¸™à¸à¸¥à¸²à¸‡</span>
                <p className="text-[10.5px] text-yellow-950 mt-1">à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¸•à¸²à¸¡à¸‚à¸±à¹‰à¸™à¸•à¸­à¸™à¹ƒà¸™à¸£à¸°à¸”à¸±à¸šà¸«à¸™à¸¶à¹ˆà¸‡ à¸¡à¸µà¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¸šà¸²à¸‡à¸ªà¹ˆà¸§à¸™ à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¹€à¸¡à¸·à¹ˆà¸­à¹„à¸”à¹‰à¸£à¸±à¸šà¸„à¸³à¹à¸™à¸°à¸™à¸³</p>
              </div>
              <div className="p-2.5 bg-amber-50/80 border border-amber-200 rounded-xl">
                <span className="font-bold text-amber-800 text-xs">2 à¸„à¸°à¹à¸™à¸™ : à¸žà¸­à¹ƒà¸Šà¹‰</span>
                <p className="text-[10.5px] text-amber-950 mt-1">à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¸šà¸²à¸‡à¸ªà¹ˆà¸§à¸™ à¸¡à¸µà¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¸«à¸¥à¸²à¸¢à¸›à¸£à¸°à¸à¸²à¸£ à¸•à¹‰à¸­à¸‡à¹„à¸”à¹‰à¸£à¸±à¸šà¸„à¸³à¹à¸™à¸°à¸™à¸³à¸«à¸£à¸·à¸­à¸Šà¹ˆà¸§à¸¢à¹€à¸«à¸¥à¸·à¸­à¹€à¸›à¹‡à¸™à¸£à¸°à¸¢à¸°</p>
              </div>
              <div className="p-2.5 bg-red-50/80 border border-red-200 rounded-xl">
                <span className="font-bold text-red-800 text-xs">1 à¸„à¸°à¹à¸™à¸™ : à¸›à¸£à¸±à¸šà¸›à¸£à¸¸à¸‡</span>
                <p className="text-[10.5px] text-red-950 mt-1">à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™à¹„à¸”à¹‰à¸–à¸¹à¸à¸•à¹‰à¸­à¸‡ à¸«à¸£à¸·à¸­à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–à¹ƒà¸Šà¹‰ Canva à¹„à¸”à¹‰à¸”à¹‰à¸§à¸¢à¸•à¸™à¹€à¸­à¸‡ à¸•à¹‰à¸­à¸‡à¹„à¸”à¹‰à¸£à¸±à¸šà¸Šà¹ˆà¸§à¸¢à¹€à¸«à¸¥à¸·à¸­à¸­à¸¢à¹ˆà¸²à¸‡à¹ƒà¸à¸¥à¹‰à¸Šà¸´à¸”</p>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              MODE 1: à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸£à¸²à¸¢à¸šà¸¸à¸„à¸„à¸¥ (INDIVIDUAL EVALUATION FORM)
              â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {skillMode === 'form' && currentStudent && (
            <div className="space-y-6">
              {/* Student Selector Card with Quick Navigation */}
              <div className="no-print card flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-purple-50/60 to-blue-50/60 border border-purple-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center text-lg shadow-md shadow-primary/20">
                    {currentStudent.orderNum}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-gray-800">{currentStudent.name}</h3>
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-md font-mono">
                        {currentStudent.studentCode}
                      </span>
                      {currentStudent.isEvaluated && (
                        <span className="text-[11px] bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 size={12} /> à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¹à¸¥à¹‰à¸§
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      à¸¥à¸³à¸”à¸±à¸šà¸—à¸µà¹ˆ {currentStudent.orderNum} à¸ˆà¸²à¸ {skillsStudents.length || 38} à¸„à¸™ Â· à¸«à¹‰à¸­à¸‡ {currentStudent.className || 'à¸›à¸§à¸Š.1/1'}
                    </p>
                  </div>
                </div>

                {/* Dropdown student picker & Prev/Next buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedStudentIndex(prev => Math.max(0, prev - 1))}
                    disabled={selectedStudentIndex === 0}
                    className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                    title="à¸„à¸™à¸à¹ˆà¸­à¸™à¸«à¸™à¹‰à¸²"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <select
                    value={selectedStudentIndex}
                    onChange={(e) => setSelectedStudentIndex(Number(e.target.value))}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:border-primary max-w-[200px]"
                  >
                    {skillsStudents.map((s, idx) => (
                      <option key={s.studentId} value={idx}>
                        {s.orderNum}. {s.name} {s.isEvaluated ? 'âœ“' : ''}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setSelectedStudentIndex(prev => Math.min(skillsStudents.length - 1, prev + 1))}
                    disabled={selectedStudentIndex === skillsStudents.length - 1}
                    className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                    title="à¸„à¸™à¸–à¸±à¸”à¹„à¸›"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {/* Quick Fill & Live Score Badge Bar */}
              <div className="no-print card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-4 z-10 bg-white/95 backdrop-blur-md border border-slate-200 shadow-md">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-500">âš¡ à¸à¸³à¸«à¸™à¸”à¸„à¸°à¹à¸™à¸™à¸”à¹ˆà¸§à¸™:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill(5)}
                    className="px-2.5 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-xs font-semibold border border-green-200 transition-all"
                  >
                    â­ à¹ƒà¸«à¹‰ 5 (à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡) à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickFill(4)}
                    className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold border border-blue-200 transition-all"
                  >
                    â­ à¹ƒà¸«à¹‰ 4 (à¸”à¸µà¸¡à¸²à¸) à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickFill(3)}
                    className="px-2.5 py-1.5 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 rounded-lg text-xs font-semibold border border-yellow-200 transition-all"
                  >
                    â­ à¹ƒà¸«à¹‰ 3 (à¸›à¸²à¸™à¸à¸¥à¸²à¸‡) à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentScores({})}
                    className="px-2.5 py-1.5 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-lg text-xs font-semibold border border-gray-200 transition-all"
                  >
                    à¸¥à¹‰à¸²à¸‡à¸„à¹ˆà¸²
                  </button>
                </div>

                {/* Live Calculated Score */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[11px] text-gray-400 font-bold block">à¸„à¸°à¹à¸™à¸™à¸£à¸§à¸¡</span>
                    <span className="text-xl font-extrabold text-primary">
                      {currentTotal.total} <span className="text-xs text-gray-400 font-normal">/ 105</span>
                    </span>
                  </div>
                  <div className="text-right border-l pl-4 border-gray-200">
                    <span className="text-[11px] text-gray-400 font-bold block">à¸£à¹‰à¸­à¸¢à¸¥à¸°</span>
                    <span className="text-xl font-extrabold text-gray-800">
                      {currentTotal.percent}%
                    </span>
                  </div>
                  <div className="border-l pl-4 border-gray-200">
                    <span className="text-[11px] text-gray-400 font-bold block">à¸£à¸°à¸”à¸±à¸šà¸„à¸¸à¸“à¸ à¸²à¸ž</span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      currentTotal.quality === 'à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡' ? 'bg-green-100 text-green-800' :
                      currentTotal.quality === 'à¸”à¸µà¸¡à¸²à¸' ? 'bg-blue-100 text-blue-800' :
                      currentTotal.quality === 'à¸›à¸²à¸™à¸à¸¥à¸²à¸‡' ? 'bg-yellow-100 text-yellow-800' :
                      currentTotal.quality === 'à¸žà¸­à¹ƒà¸Šà¹‰' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {currentTotal.quality}
                    </span>
                  </div>
                </div>
              </div>

              {/* â”€â”€â”€ Printable Individual Rubric Form â”€â”€â”€ */}
              <div className="printable-area bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                {/* Form Header */}
                <div className="text-center space-y-1.5 pb-4 border-b border-gray-200">
                  <h2 className="text-base md:text-lg font-bold text-gray-900 leading-snug">
                    à¹à¸šà¸šà¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­<br />
                    à¸ªà¸³à¸«à¸£à¸±à¸šà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸£à¸°à¸”à¸±à¸šà¸›à¸£à¸°à¸à¸²à¸¨à¸™à¸µà¸¢à¸šà¸±à¸•à¸£à¸§à¸´à¸Šà¸²à¸Šà¸µà¸žà¸Šà¸±à¹‰à¸™à¸›à¸µà¸—à¸µà¹ˆ 1
                  </h2>
                  <p className="text-xs text-gray-600">
                    <strong>à¸à¸²à¸£à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰à¹‚à¸”à¸¢à¹ƒà¸Šà¹‰à¸£à¸¹à¸›à¹à¸šà¸š Challenge-Based Learning (CBL)</strong> à¹€à¸žà¸·à¹ˆà¸­à¸ªà¹ˆà¸‡à¹€à¸ªà¸£à¸´à¸¡à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™
                  </p>
                  <div className="pt-2 text-xs flex justify-between items-center text-gray-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div><strong>à¸œà¸¹à¹‰à¸£à¸±à¸šà¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™:</strong> {currentStudent.name} (à¸£à¸«à¸±à¸ª {currentStudent.studentCode})</div>
                    <div><strong>à¸¥à¸³à¸”à¸±à¸šà¸—à¸µà¹ˆ:</strong> {currentStudent.orderNum}</div>
                    <div><strong>à¸£à¸­à¸šà¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™:</strong> {assessmentType === 'pre' ? 'à¸à¹ˆà¸­à¸™à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Pre-test)' : (assessmentType === 'post' ? 'à¸«à¸¥à¸±à¸‡à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Post-test)' : 'à¸•à¸²à¸¡à¸à¸´à¸ˆà¸à¸£à¸£à¸¡ Challenge')}</div>
                  </div>
                </div>

                {/* 4 Categories Table */}
                {rubricStructure?.categories.map((category) => (
                  <div key={category.id} className="space-y-2">
                    <div className="bg-slate-100 px-4 py-2 rounded-xl text-xs font-bold text-gray-800 flex items-center justify-between">
                      <span>{category.id}. {category.name}</span>
                      <span className="text-[11px] font-normal text-gray-500">({category.items.length} à¸‚à¹‰à¸­)</span>
                    </div>

                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 text-gray-700 text-center font-bold border-b border-gray-200">
                            <th className="py-2 px-3 text-left">à¸£à¸²à¸¢à¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™</th>
                            <th className="py-2 px-2 w-12 bg-green-50/50">5<br/><span className="text-[10px] font-normal text-gray-400">à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡</span></th>
                            <th className="py-2 px-2 w-12 bg-blue-50/50">4<br/><span className="text-[10px] font-normal text-gray-400">à¸”à¸µà¸¡à¸²à¸</span></th>
                            <th className="py-2 px-2 w-12 bg-yellow-50/50">3<br/><span className="text-[10px] font-normal text-gray-400">à¸›à¸²à¸™à¸à¸¥à¸²à¸‡</span></th>
                            <th className="py-2 px-2 w-12 bg-amber-50/50">2<br/><span className="text-[10px] font-normal text-gray-400">à¸žà¸­à¹ƒà¸Šà¹‰</span></th>
                            <th className="py-2 px-2 w-12 bg-red-50/50">1<br/><span className="text-[10px] font-normal text-gray-400">à¸›à¸£à¸±à¸šà¸›à¸£à¸¸à¸‡</span></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-150">
                          {category.items.map((item) => {
                            const val = currentScores[item.id] || null;
                            return (
                              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-2.5 px-3 text-gray-800">
                                  <span className="font-semibold text-gray-600 mr-2">{item.id}</span>
                                  {item.text}
                                </td>
                                {[5, 4, 3, 2, 1].map((s) => (
                                  <td
                                    key={s}
                                    onClick={() => handleScoreChange(item.id, s)}
                                    className={`py-2 px-2 text-center cursor-pointer transition-all ${
                                      val === s ? 'bg-primary/10 font-bold text-primary' : 'hover:bg-gray-100'
                                    }`}
                                  >
                                    <div className="flex items-center justify-center">
                                      <input
                                        type="radio"
                                        name={`score_${item.id}`}
                                        checked={val === s}
                                        onChange={() => handleScoreChange(item.id, s)}
                                        className="w-4 h-4 accent-primary cursor-pointer"
                                      />
                                      <span className="hidden print:inline font-bold ml-1">{val === s ? 'âœ“' : ''}</span>
                                    </div>
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}

                {/* Total Summary Footer Box */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-gray-700">à¹€à¸à¸“à¸‘à¹Œà¸à¸²à¸£à¹à¸›à¸¥à¸œà¸¥à¸„à¸°à¹à¸™à¸™à¸£à¸§à¸¡ (à¹€à¸•à¹‡à¸¡ 105 à¸„à¸°à¹à¸™à¸™):</span>
                    <p className="text-gray-500 text-[11px]">
                      à¸£à¹‰à¸­à¸¢à¸¥à¸° 80 à¸‚à¸¶à¹‰à¸™à¹„à¸› = à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡ | 70-79 = à¸”à¸µà¸¡à¸²à¸ | 60-69 = à¸›à¸²à¸™à¸à¸¥à¸²à¸‡ | 50-59 = à¸žà¸­à¹ƒà¸Šà¹‰ | à¸•à¹ˆà¸³à¸à¸§à¹ˆà¸² 50 = à¸›à¸£à¸±à¸šà¸›à¸£à¸¸à¸‡
                    </p>
                  </div>
                  <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
                    <div>à¸„à¸°à¹à¸™à¸™à¸£à¸§à¸¡: <strong className="text-primary text-sm">{currentTotal.total}</strong> / 105</div>
                    <div>à¸£à¹‰à¸­à¸¢à¸¥à¸°: <strong className="text-gray-900 text-sm">{currentTotal.percent}%</strong></div>
                    <div>à¸£à¸°à¸”à¸±à¸š: <strong className="text-green-700 text-sm">{currentTotal.quality}</strong></div>
                  </div>
                </div>

                {/* Comments & Signature */}
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-gray-700">à¸„à¸§à¸²à¸¡à¸„à¸´à¸”à¹€à¸«à¹‡à¸™à¹à¸¥à¸°à¸‚à¹‰à¸­à¹€à¸ªà¸™à¸­à¹à¸™à¸°à¸­à¸·à¹ˆà¸™à¹†:</label>
                  <textarea
                    rows={3}
                    value={currentComments}
                    onChange={(e) => setCurrentComments(e.target.value)}
                    placeholder="à¸£à¸°à¸šà¸¸à¸‚à¹‰à¸­à¹€à¸ªà¸™à¸­à¹à¸™à¸°à¹€à¸žà¸´à¹ˆà¸¡à¹€à¸•à¸´à¸¡à¹€à¸à¸µà¹ˆà¸¢à¸§à¸à¸±à¸šà¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ à¸«à¸£à¸·à¸­à¸ˆà¸¸à¸”à¸—à¸µà¹ˆà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™à¸—à¸³à¹„à¸”à¹‰à¸”à¸µà¹à¸¥à¸°à¸„à¸§à¸£à¸žà¸±à¸’à¸™à¸²..."
                    className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary resize-none"
                  />
                </div>



                {/* Save Buttons (No-print) */}
                <div className="no-print pt-4 border-t flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-gray-400">
                    à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¹à¸¥à¹‰à¸§ {skillsStudents.filter(s => s.isEvaluated).length} à¸ˆà¸²à¸ {skillsStudents.length || 38} à¸„à¸™
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveSkill(false)}
                      disabled={savingSkill}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-gray-800 rounded-xl text-xs font-bold transition-all"
                    >
                      {savingSkill ? 'à¸à¸³à¸¥à¸±à¸‡à¸šà¸±à¸™à¸—à¸¶à¸...' : 'à¸šà¸±à¸™à¸—à¸¶à¸à¸„à¸™à¸™à¸µà¹‰'}
                    </button>
                    <button
                      onClick={() => handleSaveSkill(true)}
                      disabled={savingSkill}
                      className="btn-primary py-2.5 px-5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
                    >
                      <Save size={15} /> {savingSkill ? 'à¸à¸³à¸¥à¸±à¸‡à¸šà¸±à¸™à¸—à¸¶à¸...' : 'à¸šà¸±à¸™à¸—à¸¶à¸à¹à¸¥à¸°à¹„à¸›à¸„à¸™à¸–à¸±à¸”à¹„à¸› â–¶'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              MODE 2: à¸•à¸²à¸£à¸²à¸‡à¸ªà¸£à¸¸à¸›à¸„à¸°à¹à¸™à¸™à¸—à¸±à¹‰à¸‡à¸Šà¸±à¹‰à¸™à¹€à¸£à¸µà¸¢à¸™ (CLASS SUMMARY TABLE)
              â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {skillMode === 'table' && (
            <div className="space-y-6">
              {/* Summary Overview Cards */}
              {skillsSummary && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
                  <div className="card p-4 border-l-4 border-primary">
                    <p className="text-[11px] text-gray-400 font-bold uppercase">à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¹à¸¥à¹‰à¸§</p>
                    <h3 className="text-2xl font-bold text-gray-800">
                      {skillsSummary.evaluatedCount} <span className="text-xs font-normal text-gray-500">/ {skillsSummary.totalStudents || skillsStudents.length || 38} à¸„à¸™</span>
                    </h3>
                  </div>
                  <div className="card p-4 border-l-4 border-blue-500">
                    <p className="text-[11px] text-blue-600 font-bold uppercase">à¸„à¸°à¹à¸™à¸™à¹€à¸‰à¸¥à¸µà¹ˆà¸¢à¸—à¸±à¹‰à¸‡à¸«à¹‰à¸­à¸‡ (XÌ„)</p>
                    <h3 className="text-2xl font-bold text-blue-600">
                      {skillsSummary.avgScore} <span className="text-xs font-normal text-gray-500">/ 105</span>
                    </h3>
                  </div>
                  <div className="card p-4 border-l-4 border-green-500">
                    <p className="text-[11px] text-green-600 font-bold uppercase">à¸£à¹‰à¸­à¸¢à¸¥à¸°à¹€à¸‰à¸¥à¸µà¹ˆà¸¢</p>
                    <h3 className="text-2xl font-bold text-green-600">
                      {skillsSummary.avgPercent}%
                    </h3>
                  </div>
                  <div className="card p-4 border-l-4 border-purple-500">
                    <p className="text-[11px] text-purple-600 font-bold uppercase">à¸£à¸°à¸”à¸±à¸šà¸„à¸¸à¸“à¸ à¸²à¸žà¸£à¸§à¸¡</p>
                    <h3 className="text-xl font-bold text-purple-700">
                      {skillsSummary.overallQuality}
                    </h3>
                  </div>
                </div>
              )}

              {/* Class Summary Table */}
              <div className="printable-area bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                <div className="text-center space-y-1 pb-4 border-b border-gray-200">
                  <h2 className="text-base md:text-lg font-bold text-gray-900">
                    à¸•à¸²à¸£à¸²à¸‡à¸ªà¸£à¸¸à¸›à¸œà¸¥à¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¸—à¸±à¸à¸©à¸°à¸à¸²à¸£à¸›à¸à¸´à¸šà¸±à¸•à¸´à¸‡à¸²à¸™ (à¸£à¸²à¸¢à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­ à¸›à¸§à¸Š.1)
                  </h2>
                  <p className="text-xs text-gray-600">
                    à¸£à¸­à¸šà¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™: <strong>{assessmentType === 'pre' ? 'à¸à¹ˆà¸­à¸™à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Pre-test)' : (assessmentType === 'post' ? 'à¸«à¸¥à¸±à¸‡à¸ˆà¸±à¸”à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰ (Post-test)' : 'à¸•à¸²à¸¡à¸à¸´à¸ˆà¸à¸£à¸£à¸¡ Challenge')}</strong> Â· à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ {skillsSummary?.totalStudents || skillsStudents.length || 38} à¸„à¸™
                  </p>
                </div>

                {/* Filter */}
                <div className="no-print my-4 flex items-center justify-between">
                  <div className="relative w-64">
                    <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="à¸„à¹‰à¸™à¸«à¸²à¸£à¸«à¸±à¸ª à¸«à¸£à¸·à¸­ à¸Šà¸·à¹ˆà¸­à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <span className="text-xs text-gray-400">à¹à¸ªà¸”à¸‡ {filteredSkills.length} à¸„à¸™</span>
                </div>

                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-xs text-left border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100 text-gray-800 text-center font-bold">
                        <th className="border border-gray-300 py-2.5 px-2 w-12">à¸¥à¸³à¸”à¸±à¸š</th>
                        <th className="border border-gray-300 py-2.5 px-3 text-left w-28">à¸£à¸«à¸±à¸ªà¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™</th>
                        <th className="border border-gray-300 py-2.5 px-4 text-left">à¸£à¸²à¸¢à¸Šà¸·à¹ˆà¸­</th>
                        <th className="border border-gray-300 py-2.5 px-2 w-20">à¸”à¹‰à¸²à¸™à¸—à¸µà¹ˆ 1<br/><span className="text-[10px] font-normal text-gray-500">(20)</span></th>
                        <th className="border border-gray-300 py-2.5 px-2 w-20">à¸”à¹‰à¸²à¸™à¸—à¸µà¹ˆ 2<br/><span className="text-[10px] font-normal text-gray-500">(25)</span></th>
                        <th className="border border-gray-300 py-2.5 px-2 w-20">à¸”à¹‰à¸²à¸™à¸—à¸µà¹ˆ 3<br/><span className="text-[10px] font-normal text-gray-500">(30)</span></th>
                        <th className="border border-gray-300 py-2.5 px-2 w-20">à¸”à¹‰à¸²à¸™à¸—à¸µà¹ˆ 4<br/><span className="text-[10px] font-normal text-gray-500">(30)</span></th>
                        <th className="border border-gray-300 py-2.5 px-2 w-24 bg-primary/10 text-primary">à¸„à¸°à¹à¸™à¸™à¸£à¸§à¸¡<br/><span className="text-[10px] font-normal">(105)</span></th>
                        <th className="border border-gray-300 py-2.5 px-2 w-16">à¸£à¹‰à¸­à¸¢à¸¥à¸°</th>
                        <th className="border border-gray-300 py-2.5 px-2 w-24">à¸£à¸°à¸”à¸±à¸šà¸„à¸¸à¸“à¸ à¸²à¸ž</th>
                        <th className="border border-gray-300 py-2.5 px-3 no-print w-24">à¸ˆà¸±à¸”à¸à¸²à¸£</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSkills.map((s, idx) => {
                        const scores = s.scores || {};
                        // à¸„à¸³à¸™à¸§à¸“à¸£à¸²à¸¢à¸”à¹‰à¸²à¸™
                        const cat1 = ['1.1','1.2','1.3','1.4'].reduce((a, c) => a + (Number(scores[c]) || 0), 0);
                        const cat2 = ['2.1','2.2','2.3','2.4','2.5'].reduce((a, c) => a + (Number(scores[c]) || 0), 0);
                        const cat3 = ['3.1','3.2','3.3','3.4','3.5','3.6'].reduce((a, c) => a + (Number(scores[c]) || 0), 0);
                        const cat4 = ['4.1','4.2','4.3','4.4','4.5','4.6'].reduce((a, c) => a + (Number(scores[c]) || 0), 0);

                        return (
                          <tr key={s.studentId} className="hover:bg-slate-50 transition-colors">
                            <td className="border border-gray-300 py-2 px-2 text-center text-gray-600 font-medium">{s.orderNum}</td>
                            <td className="border border-gray-300 py-2 px-3 text-gray-600 font-mono text-[11px]">{s.studentCode}</td>
                            <td className="border border-gray-300 py-2 px-4 font-medium text-gray-800">{s.name}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center">{s.isEvaluated ? cat1 : '-'}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center">{s.isEvaluated ? cat2 : '-'}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center">{s.isEvaluated ? cat3 : '-'}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center">{s.isEvaluated ? cat4 : '-'}</td>
                            <td className="border border-gray-300 py-2 px-2 text-center font-bold text-primary bg-primary/5">
                              {s.isEvaluated ? s.totalScore : '-'}
                            </td>
                            <td className="border border-gray-300 py-2 px-2 text-center font-semibold text-gray-700">
                              {s.isEvaluated ? `${s.scorePercentage}%` : '-'}
                            </td>
                            <td className="border border-gray-300 py-2 px-2 text-center">
                              {s.isEvaluated ? (
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  s.qualityLevel === 'à¸”à¸µà¹€à¸¢à¸µà¹ˆà¸¢à¸¡' ? 'text-green-700 bg-green-50' :
                                  s.qualityLevel === 'à¸”à¸µà¸¡à¸²à¸' ? 'text-blue-700 bg-blue-50' :
                                  s.qualityLevel === 'à¸›à¸²à¸™à¸à¸¥à¸²à¸‡' ? 'text-yellow-700 bg-yellow-50' :
                                  s.qualityLevel === 'à¸žà¸­à¹ƒà¸Šà¹‰' ? 'text-amber-700 bg-amber-50' : 'text-red-700 bg-red-50'
                                }`}>
                                  {s.qualityLevel}
                                </span>
                              ) : (
                                <span className="text-gray-400 text-[11px]">à¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¸›à¸£à¸°à¹€à¸¡à¸´à¸™</span>
                              )}
                            </td>
                            <td className="border border-gray-300 py-2 px-3 no-print text-center">
                              <button
                                onClick={() => {
                                  setSelectedStudentIndex(idx);
                                  setSkillMode('form');
                                }}
                                className="px-2.5 py-1 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg text-xs font-semibold"
                              >
                                {s.isEvaluated ? 'à¹à¸à¹‰à¹„à¸‚' : 'à¸›à¸£à¸°à¹€à¸¡à¸´à¸™'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>


              </div>
            </div>
          )}
        </div>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          TAB 3: à¸œà¸¥à¹à¸šà¸šà¸—à¸”à¸ªà¸­à¸šà¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™à¹à¸¥à¸°à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™ (Pre-test / Post-test)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6 animate-fade-in">
          {/* Header & Stats Cards */}
          <div className="card !p-6 space-y-4 shadow-sm border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  à¸œà¸¥à¸à¸²à¸£à¸›à¸£à¸°à¹€à¸¡à¸´à¸™à¹à¸šà¸šà¸—à¸”à¸ªà¸­à¸šà¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™à¹à¸¥à¸°à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™ (Pre-test & Post-test)
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  à¸§à¸´à¸Šà¸²à¹‚à¸›à¸£à¹à¸à¸£à¸¡à¸™à¸³à¹€à¸ªà¸™à¸­ (Microsoft PowerPoint) Â· 10 à¸‚à¹‰à¸­ 4 à¸•à¸±à¸§à¹€à¸¥à¸·à¸­à¸ Â· à¸™à¸±à¸à¹€à¸£à¸µà¸¢à¸™ {quizClassSummary?.stats?.totalStudents ?? 38} à¸„à¸™
                </p>
              </div>

              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={loadQuizClassResults}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <RefreshCw size={14} className={loadingQuiz ? 'animate-spin' : ''}/> à¸£à¸µà¹€à¸Ÿà¸£à¸Š
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                >
                  <Printer size={14}/> à¸žà¸´à¸¡à¸žà¹Œà¸£à¸²à¸¢à¸‡à¸²à¸™
                </button>
              </div>
            </div>

            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-center space-y-1">
                <span className="text-xs font-bold text-amber-800">à¸„à¸°à¹à¸™à¸™à¹€à¸‰à¸¥à¸µà¹ˆà¸¢à¸à¹ˆà¸­à¸™à¹€à¸£à¸µà¸¢à¸™ (Pre-test)</span>
                <p className="text-3xl font-black text-amber-600">
                  {quizClassSummary?.stats?.avgPre ?? '0.00'} <span className="text-sm font-normal text-gray-400">/ 10</span>
                </p>
                <p className="text-[11px] text-amber-700">
                  à¸—à¸³à¹à¸¥à¹‰à¸§ {quizClassSummary?.stats?.totalPre ?? 0} à¸ˆà¸²à¸ {quizClassSummary?.stats?.totalStudents ?? 38} à¸„à¸™
                </p>
              </div>

              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-center space-y-1">
                <span className="text-xs font-bold text-emerald-800">à¸„à¸°à¹à¸™à¸™à¹€à¸‰à¸¥à¸µà¹ˆà¸¢à¸«à¸¥à¸±à¸‡à¹€à¸£à¸µà¸¢à¸™ (Post-test)</span>
                <p className="text-3xl font-black text-emerald-600">
                  {quizClassSummary?.stats?.avgPost ?? '0.00'} <span className="text-sm font-normal text-gray-400">/ 10</span>
                </p>
                <p className="text-[11px] text-emerald-700">
                  à¸—à¸³à¹à¸¥à¹‰à¸§ {quizClassSummary?.stats?.totalPost ?? 0} à¸ˆà¸²à¸ {quizClassSummary?.stats?.totalStudents ?? 38} à¸„à¸™
                </p>
              </div>

              <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-center space-y-1">
                <span className="text-xs font-bold text-primary">à¸žà¸±à¸’à¸™à¸²à¸à¸²à¸£à¹€à¸‰à¸¥à¸µà¹ˆà¸¢ (Mean Gain)</span>
                <p className="text-3xl font-black text-primary">
                  {Number(quizClassSummary?.stats?.avgGain || 0) >= 0 ? `+${quizClassSummary?.stats?.avgGain || '0.00'}` : quizClassSummary?.stats?.avgGain || '0.00'}
                </p>
                <p className="text-[11px] text-gray-500">
                  à¸„à¸´à¸”à¹€à¸›à¹‡à¸™à¸žà¸±à¸’à¸™à¸²à¸à¸²à¸£à¸—à¸²à¸‡à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸™à¸£à¸¹à¹‰
                </p>
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div className="card overflow-x-auto !p-0 shadow-sm border-gray-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-gray-200 font-bold text-gray-600">
                <tr>
                  <th className="p-3.5 text-center w-12">ลำดับ</th>
                  <th className="p-3.5 w-28">รหัสนักเรียน</th>
                  <th className="p-3.5">ชื่อ-สกุล</th>
                  <th className="p-3.5 text-center w-24">กลุ่ม</th>
                  <th className="p-3.5 text-center w-28 text-amber-700">ก่อนเรียน (Pre-test)</th>
                  <th className="p-3.5 text-center w-28 text-emerald-700">หลังเรียน (Post-test)</th>
                  <th className="p-3.5 text-center w-24 text-primary font-bold">ผลต่าง (Gain)</th>
                  <th className="p-3.5 text-center w-28">สถานะ</th>
                  <th className="p-3.5 text-center no-print">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(!quizClassSummary?.summary || quizClassSummary.summary.length === 0) ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-gray-400">กำลังโหลดข้อมูล...</td>
                  </tr>
                ) : (
                  quizClassSummary.summary.map(s => {
                    const hasBoth = s.preScore !== null && s.postScore !== null;
                    return (
                      <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5 text-center font-bold text-gray-400">{s.orderNum}</td>
                        <td className="p-3.5 font-mono text-gray-600 font-semibold">{s.student_code}</td>
                        <td className="p-3.5 font-medium text-gray-800">{s.name}</td>
                        <td className="p-3.5 text-center text-gray-500">{s.group_name}</td>
                        <td className="p-3.5 text-center">
                          {s.preScore !== null ? (
                            <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                              {s.preScore}/10
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {s.postScore !== null ? (
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/50">
                              {s.postScore}/10
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {hasBoth ? (
                            <span className={`font-bold px-2 py-0.5 rounded-md text-[11px] ${
                              s.gain > 0 ? 'bg-green-100 text-green-700' : s.gain === 0 ? 'bg-gray-100 text-gray-600' : 'bg-rose-100 text-rose-700'
                            }`}>
                              {s.gain > 0 ? `+${s.gain}` : s.gain}
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {hasBoth ? (
                            <span className="text-[11px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                              ✓ ครบ 2 ชุด
                            </span>
                          ) : s.preScore !== null ? (
                            <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                              ทำก่อนเรียนแล้ว
                            </span>
                          ) : (
                            <span className="text-[11px] text-gray-400">ยังไม่ทำ</span>
                          )}
                        </td>
                        {/* ─── ปุ่มจัดการ (ครูแก้ไขคะแนน) ─── */}
                        <td className="p-3.5 text-center no-print">
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            <button
                              onClick={() => handleOpenEditQuiz(s, 'pre')}
                              title="แก้ไขคะแนนก่อนเรียน"
                              className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-lg text-[10px] font-semibold transition-all"
                            >
                              <Pencil size={10} /> Pre
                            </button>
                            <button
                              onClick={() => handleOpenEditQuiz(s, 'post')}
                              title="แก้ไขคะแนนหลังเรียน"
                              className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[10px] font-semibold transition-all"
                            >
                              <Pencil size={10} /> Post
                            </button>
                            {s.preScore !== null && (
                              <button
                                onClick={() => handleDeleteQuizScore(s.id, s.name, 'pre')}
                                title="ลบคะแนนก่อนเรียน (ให้ทำใหม่ได้)"
                                className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition-all"
                              >
                                <Trash2 size={11} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: แก้ไขคะแนน Pre/Post-test */}
      {editingQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm mx-4 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <Pencil size={16} className="text-primary" />
                  แก้ไขคะแนน{editingQuiz.quizType === 'pre' ? 'ก่อนเรียน' : 'หลังเรียน'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">{editingQuiz.name}</p>
              </div>
              <button
                onClick={() => setEditingQuiz(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">คะแนนใหม่ (0 – 10):</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={editScore}
                  onChange={e => setEditScore(e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-xl text-center text-xl font-bold text-primary focus:outline-none focus:border-primary"
                  autoFocus
                />
                <span className="text-gray-400 text-sm">/ 10 คะแนน</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEditScore(String(n))}
                    className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
                      Number(editScore) === n
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-slate-50 text-gray-700 border-gray-200 hover:bg-primary/10 hover:border-primary/40'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {editingQuiz.currentScore !== null && (
                <p className="text-[11px] text-gray-400">
                  คะแนนเดิม: <strong>{editingQuiz.currentScore}/10</strong>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 justify-end pt-2 border-t">
              <button
                onClick={() => setEditingQuiz(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveQuizEdit}
                disabled={savingQuizEdit || editScore === ''}
                className="btn-primary py-2 px-5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md disabled:opacity-50"
              >
                <Save size={14} />
                {savingQuizEdit ? 'กำลังบันทึก...' : 'บันทึกคะแนน'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
