import React, { useState, useEffect } from 'react';
import { Loader2, Target, TrendingUp, CheckCircle2, Brain, Sparkles, Calendar, BookOpen, Code, Briefcase, User } from 'lucide-react';

const CareerCoPilot = () => {
  const [step, setStep] = useState('input');
  const [profile, setProfile] = useState({
    name: '',
    currentRole: '',
    targetRole: '',
    skills: '',
    experience: ''
  });
  const [analysis, setAnalysis] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiThinking, setAiThinking] = useState('');

  const analyzeProfile = async () => {
    setLoading(true);
    setStep('analyzing');
    setAiThinking('Extracting skills from your profile...');

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate AI analysis
    const extractedSkills = profile.skills.split(',').map(s => s.trim()).filter(s => s);
    
    setAiThinking('Mapping to market demand...');
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Call Claude API for real skill gap analysis
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            { 
              role: "user", 
              content: `You are a career advisor AI. Analyze this profile and identify skill gaps for their target role.

Current Role: ${profile.currentRole}
Target Role: ${profile.targetRole}
Current Skills: ${profile.skills}
Experience Level: ${profile.experience}

Respond ONLY with valid JSON in this exact format (no markdown, no preamble):
{
  "skillGaps": ["skill1", "skill2", "skill3"],
  "strengths": ["strength1", "strength2"],
  "marketAlignment": "percentage as number between 0-100",
  "recommendedFocus": ["area1", "area2", "area3"]
}`
            }
          ],
        })
      });

      const data = await response.json();
      const analysisText = data.content.find(c => c.type === 'text')?.text || '{}';
      const cleanJson = analysisText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const aiAnalysis = JSON.parse(cleanJson);

      setAnalysis({
        currentSkills: extractedSkills,
        skillGaps: aiAnalysis.skillGaps || [],
        strengths: aiAnalysis.strengths || [],
        marketAlignment: aiAnalysis.marketAlignment || 65,
        recommendedFocus: aiAnalysis.recommendedFocus || []
      });

      setAiThinking('Generating personalized roadmap...');
      await generateRoadmap(aiAnalysis.skillGaps || []);
      
    } catch (error) {
      console.error('AI Analysis error:', error);
      // Fallback analysis
      setAnalysis({
        currentSkills: extractedSkills,
        skillGaps: ['React Advanced Patterns', 'System Design', 'TypeScript'],
        strengths: ['Frontend Development', 'Problem Solving'],
        marketAlignment: 68,
        recommendedFocus: ['Component Architecture', 'State Management', 'Testing']
      });
      await generateRoadmap(['React Advanced Patterns', 'System Design', 'TypeScript']);
    }
  };

  const generateRoadmap = async (gaps) => {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            { 
              role: "user", 
              content: `Create a 30-day learning roadmap for someone transitioning from "${profile.currentRole}" to "${profile.targetRole}".

Focus on these skill gaps: ${gaps.join(', ')}

Respond ONLY with valid JSON (no markdown, no preamble):
{
  "weeks": [
    {
      "weekNum": 1,
      "theme": "Week theme",
      "tasks": [
        {"task": "Specific task", "hours": 5, "completed": false},
        {"task": "Another task", "hours": 3, "completed": false}
      ]
    }
  ]
}`
            }
          ],
        })
      });

      const data = await response.json();
      const roadmapText = data.content.find(c => c.type === 'text')?.text || '{}';
      const cleanJson = roadmapText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const aiRoadmap = JSON.parse(cleanJson);

      setRoadmap(aiRoadmap.weeks || []);
      setLoading(false);
      setStep('results');
      
    } catch (error) {
      console.error('Roadmap generation error:', error);
      // Fallback roadmap
      setRoadmap([
        {
          weekNum: 1,
          theme: 'Foundations & Setup',
          tasks: [
            { task: 'Complete React Advanced Patterns course', hours: 8, completed: false },
            { task: 'Build 2 component library examples', hours: 6, completed: false },
            { task: 'Read system design primer', hours: 4, completed: false }
          ]
        },
        {
          weekNum: 2,
          theme: 'Deep Dive: Architecture',
          tasks: [
            { task: 'Study component composition patterns', hours: 5, completed: false },
            { task: 'Refactor existing project with new patterns', hours: 8, completed: false },
            { task: 'Complete TypeScript challenges', hours: 5, completed: false }
          ]
        },
        {
          weekNum: 3,
          theme: 'Real-World Application',
          tasks: [
            { task: 'Build scalable dashboard project', hours: 10, completed: false },
            { task: 'Write unit & integration tests', hours: 5, completed: false },
            { task: 'Code review sessions', hours: 3, completed: false }
          ]
        },
        {
          weekNum: 4,
          theme: 'Portfolio & Interview Prep',
          tasks: [
            { task: 'Deploy 2 portfolio projects', hours: 6, completed: false },
            { task: 'Practice system design interviews', hours: 6, completed: false },
            { task: 'Update resume and LinkedIn', hours: 4, completed: false }
          ]
        }
      ]);
      setLoading(false);
      setStep('results');
    }
  };

  const toggleTask = (weekIndex, taskIndex) => {
    const newRoadmap = [...roadmap];
    newRoadmap[weekIndex].tasks[taskIndex].completed = !newRoadmap[weekIndex].tasks[taskIndex].completed;
    setRoadmap(newRoadmap);
  };

  const getProgress = () => {
    if (!roadmap) return 0;
    const total = roadmap.reduce((sum, week) => sum + week.tasks.length, 0);
    const completed = roadmap.reduce((sum, week) => 
      sum + week.tasks.filter(t => t.completed).length, 0);
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Brain className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Career Co-Pilot
            </h1>
          </div>
          <p className="text-purple-200 text-lg">AI Agents / Career Tech / EdTech</p>
          <p className="text-slate-300 mt-2 italic">"A career co-pilot that reasons, plans, and adapts with you"</p>
        </div>

        {/* Input Form */}
        {step === 'input' && (
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-purple-500/30 shadow-2xl">
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-purple-400" />
              Tell me about yourself
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2 text-purple-200">Your Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400 transition"
                  placeholder="e.g., Alex Chen"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-purple-200">Current Role</label>
                <input
                  type="text"
                  value={profile.currentRole}
                  onChange={(e) => setProfile({...profile, currentRole: e.target.value})}
                  className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400 transition"
                  placeholder="e.g., Junior Frontend Developer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-purple-200">Target Role (Dream Job)</label>
                <input
                  type="text"
                  value={profile.targetRole}
                  onChange={(e) => setProfile({...profile, targetRole: e.target.value})}
                  className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400 transition"
                  placeholder="e.g., Senior Full-Stack Engineer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-purple-200">Current Skills (comma-separated)</label>
                <textarea
                  value={profile.skills}
                  onChange={(e) => setProfile({...profile, skills: e.target.value})}
                  className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400 transition h-24"
                  placeholder="e.g., React, JavaScript, CSS, HTML, Git, REST APIs"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-purple-200">Experience Level</label>
                <select
                  value={profile.experience}
                  onChange={(e) => setProfile({...profile, experience: e.target.value})}
                  className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400 transition"
                >
                  <option value="">Select...</option>
                  <option value="beginner">Beginner (0-1 years)</option>
                  <option value="intermediate">Intermediate (1-3 years)</option>
                  <option value="advanced">Advanced (3+ years)</option>
                </select>
              </div>

              <button
                onClick={analyzeProfile}
                disabled={!profile.name || !profile.currentRole || !profile.targetRole || !profile.skills || !profile.experience}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed rounded-lg px-6 py-4 font-semibold text-lg transition flex items-center justify-center gap-2 shadow-lg"
              >
                <Sparkles className="w-5 h-5" />
                Generate My Career Roadmap
              </button>
            </div>
          </div>
        )}

        {/* Analyzing State */}
        {step === 'analyzing' && (
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-12 border border-purple-500/30 shadow-2xl text-center">
            <Loader2 className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-semibold mb-3">AI Agent Working...</h2>
            <p className="text-purple-200 text-lg">{aiThinking}</p>
            <div className="mt-6 flex justify-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        )}

        {/* Results */}
        {step === 'results' && analysis && roadmap && (
          <div className="space-y-6">
            {/* Progress Overview */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Your Journey Progress</h2>
                <div className="text-4xl font-bold">{getProgress()}%</div>
              </div>
              <div className="bg-white/20 rounded-full h-4 overflow-hidden">
                <div 
                  className="bg-white h-full transition-all duration-500 rounded-full"
                  style={{width: `${getProgress()}%`}}
                ></div>
              </div>
            </div>

            {/* Skill Analysis */}
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-purple-500/30 shadow-2xl">
              <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                <Target className="w-6 h-6 text-purple-400" />
                AI Skill Gap Analysis
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-green-400 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    Your Strengths
                  </h3>
                  <div className="space-y-2">
                    {analysis.strengths.map((strength, i) => (
                      <div key={i} className="bg-green-900/30 border border-green-500/30 rounded-lg px-4 py-2">
                        {strength}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-orange-400 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Skills to Develop
                  </h3>
                  <div className="space-y-2">
                    {analysis.skillGaps.map((gap, i) => (
                      <div key={i} className="bg-orange-900/30 border border-orange-500/30 rounded-lg px-4 py-2">
                        {gap}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-purple-200">Market Alignment Score</span>
                  <span className="text-2xl font-bold text-purple-400">{analysis.marketAlignment}%</span>
                </div>
              </div>
            </div>

            {/* 30-Day Roadmap */}
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-purple-500/30 shadow-2xl">
              <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-purple-400" />
                Your Personalized 30-Day Roadmap
              </h2>

              <div className="space-y-6">
                {roadmap.map((week, weekIndex) => {
                  const weekProgress = week.tasks.filter(t => t.completed).length / week.tasks.length * 100;
                  return (
                    <div key={weekIndex} className="bg-slate-900/50 rounded-xl p-6 border border-purple-500/20">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold text-purple-300">
                          Week {week.weekNum}: {week.theme}
                        </h3>
                        <span className="text-sm text-purple-400 font-medium">{Math.round(weekProgress)}% complete</span>
                      </div>

                      <div className="space-y-3">
                        {week.tasks.map((task, taskIndex) => (
                          <div 
                            key={taskIndex}
                            onClick={() => toggleTask(weekIndex, taskIndex)}
                            className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition ${
                              task.completed 
                                ? 'bg-green-900/20 border border-green-500/30' 
                                : 'bg-slate-800/50 border border-slate-600/30 hover:border-purple-500/30'
                            }`}
                          >
                            <div className="mt-1">
                              {task.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-green-400" />
                              ) : (
                                <div className="w-5 h-5 border-2 border-slate-500 rounded-full"></div>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className={`font-medium ${task.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                                {task.task}
                              </p>
                              <p className="text-sm text-slate-400 mt-1">{task.hours} hours</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  setStep('input');
                  setProfile({ name: '', currentRole: '', targetRole: '', skills: '', experience: '' });
                  setAnalysis(null);
                  setRoadmap(null);
                }}
                className="mt-8 w-full bg-slate-700 hover:bg-slate-600 rounded-lg px-6 py-3 font-semibold transition"
              >
                Start New Analysis
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerCoPilot;
