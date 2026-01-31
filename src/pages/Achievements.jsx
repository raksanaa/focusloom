import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import CircularProgress from '../components/ui/CircularProgress';

const Achievements = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Calculate user stats from localStorage
  const calculateUserStats = () => {
    const sessions = JSON.parse(localStorage.getItem('focusSessions') || '[]');
    const totalSessions = sessions.length;
    const totalMinutes = sessions.reduce((sum, session) => sum + (session.duration || 0), 0);
    const completedSessions = sessions.filter(s => s.completed).length;
    const avgFocusScore = sessions.length > 0 
      ? sessions.reduce((sum, s) => sum + (s.focusScore || 0), 0) / sessions.length 
      : 0;
    
    // Calculate streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    const sortedSessions = sessions
      .filter(s => s.completed)
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    
    // Calculate current streak
    for (let i = 0; i < sortedSessions.length; i++) {
      const sessionDate = new Date(sortedSessions[i].startTime);
      const daysDiff = Math.floor((today - sessionDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    // Calculate longest streak
    for (const session of sortedSessions) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    }
    
    const level = Math.floor(totalSessions / 5) + 1;
    const totalXP = completedSessions * 50 + Math.floor(avgFocusScore * 10);
    const nextLevelXP = level * 200;
    
    return {
      totalSessions,
      completedSessions,
      totalMinutes,
      avgFocusScore: Math.round(avgFocusScore),
      currentStreak,
      longestStreak,
      level,
      totalXP,
      nextLevelXP
    };
  };

  const userStats = calculateUserStats();

  // Calculate real achievements based on user data
  const calculateAchievements = () => {
    const sessions = JSON.parse(localStorage.getItem('focusSessions') || '[]');
    const completedSessions = sessions.filter(s => s.completed);
    const totalSessions = completedSessions.length;
    const zeroDistractionSessions = completedSessions.filter(s => (s.distractions || []).length === 0).length;
    const longSessions = completedSessions.filter(s => s.duration >= 90).length;
    const nightSessions = completedSessions.filter(s => {
      const hour = new Date(s.startTime).getHours();
      return hour >= 22;
    }).length;
    const highScoreSessions = completedSessions.filter(s => (s.focusScore || 0) >= 95).length;
    
    return [
      {
        id: 1,
        title: 'First Steps',
        description: 'Complete your first focus session',
        icon: '👶',
        category: 'milestone',
        unlocked: totalSessions >= 1,
        unlockedAt: totalSessions >= 1 ? completedSessions[0]?.startTime : null,
        rarity: 'common',
        points: 10,
        progress: Math.min(totalSessions, 1),
        total: 1
      },
      {
        id: 2,
        title: 'Focus Warrior',
        description: 'Complete 10 focus sessions',
        icon: '⚔️',
        category: 'milestone',
        unlocked: totalSessions >= 10,
        unlockedAt: totalSessions >= 10 ? completedSessions[9]?.startTime : null,
        rarity: 'common',
        points: 50,
        progress: Math.min(totalSessions, 10),
        total: 10
      },
      {
        id: 3,
        title: 'Deep Diver',
        description: 'Complete a 90-minute focus session',
        icon: '🏊♂️',
        category: 'duration',
        unlocked: longSessions >= 1,
        unlockedAt: longSessions >= 1 ? completedSessions.find(s => s.duration >= 90)?.startTime : null,
        rarity: 'rare',
        points: 100,
        progress: Math.min(longSessions, 1),
        total: 1
      },
      {
        id: 4,
        title: 'Streak Master',
        description: 'Maintain a 7-day focus streak',
        icon: '🔥',
        category: 'streak',
        unlocked: userStats.currentStreak >= 7 || userStats.longestStreak >= 7,
        unlockedAt: userStats.currentStreak >= 7 || userStats.longestStreak >= 7 ? completedSessions[6]?.startTime : null,
        rarity: 'epic',
        points: 200,
        progress: Math.min(Math.max(userStats.currentStreak, userStats.longestStreak), 7),
        total: 7
      },
      {
        id: 5,
        title: 'Distraction Slayer',
        description: 'Complete 5 sessions with zero distractions',
        icon: '🗡️',
        category: 'quality',
        unlocked: zeroDistractionSessions >= 5,
        unlockedAt: zeroDistractionSessions >= 5 ? completedSessions.filter(s => (s.distractions || []).length === 0)[4]?.startTime : null,
        rarity: 'rare',
        points: 150,
        progress: Math.min(zeroDistractionSessions, 5),
        total: 5
      },
      {
        id: 6,
        title: 'Night Owl',
        description: 'Complete a focus session after 10 PM',
        icon: '🦉',
        category: 'time',
        unlocked: nightSessions >= 1,
        unlockedAt: nightSessions >= 1 ? completedSessions.find(s => new Date(s.startTime).getHours() >= 22)?.startTime : null,
        rarity: 'uncommon',
        points: 75,
        progress: Math.min(nightSessions, 1),
        total: 1
      },
      {
        id: 7,
        title: 'Century Club',
        description: 'Complete 100 focus sessions',
        icon: '💯',
        category: 'milestone',
        unlocked: totalSessions >= 100,
        unlockedAt: totalSessions >= 100 ? completedSessions[99]?.startTime : null,
        rarity: 'legendary',
        points: 500,
        progress: Math.min(totalSessions, 100),
        total: 100
      },
      {
        id: 8,
        title: 'Zen Master',
        description: 'Achieve 95+ focus score for 5 consecutive sessions',
        icon: '🧘♂️',
        category: 'quality',
        unlocked: highScoreSessions >= 5,
        unlockedAt: highScoreSessions >= 5 ? completedSessions.filter(s => (s.focusScore || 0) >= 95)[4]?.startTime : null,
        rarity: 'epic',
        points: 300,
        progress: Math.min(highScoreSessions, 5),
        total: 5
      }
    ];
  };

  const achievements = calculateAchievements();

  const categories = [
    { id: 'all', name: 'All', icon: '🏆' },
    { id: 'milestone', name: 'Milestones', icon: '🎯' },
    { id: 'streak', name: 'Streaks', icon: '🔥' },
    { id: 'quality', name: 'Quality', icon: '⭐' },
    { id: 'duration', name: 'Duration', icon: '⏱️' },
    { id: 'time', name: 'Time-based', icon: '🕐' }
  ];

  const rarityColors = {
    common: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    uncommon: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    rare: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    epic: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    legendary: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
  };

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-calm-50 via-white to-focus-50 dark:from-calm-900 dark:via-calm-800 dark:to-focus-900">
      <div className="container mx-auto px-6 py-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold font-display text-gradient">
            🏆 Achievements & Progress
          </h1>
          <p className="text-lg text-calm-600 dark:text-calm-400 max-w-2xl mx-auto">
            Track your focus journey, unlock achievements, and celebrate your productivity milestones
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-focus-600 mb-2">{userStats?.level || 1}</div>
              <h3 className="font-semibold text-calm-900 dark:text-calm-100 mb-1">Level</h3>
              <ProgressBar 
                value={userStats?.totalXP || 0} 
                max={userStats?.nextLevelXP || 200} 
                showLabel={false}
                className="mt-2"
              />
              <p className="text-xs text-calm-500 mt-1">
                {(userStats?.nextLevelXP || 200) - (userStats?.totalXP || 0)} XP to next level
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">{userStats?.totalXP || 0}</div>
              <h3 className="font-semibold text-calm-900 dark:text-calm-100">Total XP</h3>
              <Badge variant="purple" className="mt-2">Focus Points</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {achievements.filter(a => a.unlocked).length}/{achievements.length}
              </div>
              <h3 className="font-semibold text-calm-900 dark:text-calm-100">Achievements</h3>
              <ProgressBar 
                value={achievements.filter(a => a.unlocked).length} 
                max={achievements.length} 
                showLabel={false}
                color="success"
                className="mt-2"
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-red-500 mb-2">{userStats?.currentStreak || 0}</div>
              <h3 className="font-semibold text-calm-900 dark:text-calm-100">Current Streak</h3>
              <p className="text-sm text-calm-600 dark:text-calm-400">
                Best: {userStats?.longestStreak || 0} days 🔥
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Streak Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🔥</span>
              Focus Streaks & Goals
            </CardTitle>
            <CardDescription>Keep the momentum going!</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-calm-900 dark:text-calm-100 mb-4">Weekly Goal</h4>
                <div className="flex items-center gap-4">
                  <CircularProgress value={(userStats?.currentStreak || 0) / 7 * 100} size={80}>
                    <div className="text-center">
                      <div className="text-lg font-bold text-focus-600">{userStats?.currentStreak || 0}</div>
                      <div className="text-xs text-calm-500">days</div>
                    </div>
                  </CircularProgress>
                  <div>
                    <p className="text-sm text-calm-600 dark:text-calm-400 mb-2">
                      {7 - ((userStats?.currentStreak || 0) % 7)} days until weekly milestone
                    </p>
                    <ProgressBar 
                      value={(userStats?.currentStreak || 0) % 7} 
                      max={7} 
                      color="success"
                      className="w-48"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-calm-900 dark:text-calm-100 mb-4">Monthly Challenge</h4>
                <div className="flex items-center gap-4">
                  <CircularProgress value={(userStats?.currentStreak || 0) / 30 * 100} size={80} color="purple">
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">{userStats?.currentStreak || 0}</div>
                      <div className="text-xs text-calm-500">of 30</div>
                    </div>
                  </CircularProgress>
                  <div>
                    <p className="text-sm text-calm-600 dark:text-calm-400 mb-2">
                      {30 - (userStats?.currentStreak || 0)} days to complete monthly challenge
                    </p>
                    <ProgressBar 
                      value={userStats?.currentStreak || 0} 
                      max={30} 
                      color="purple"
                      className="w-48"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedCategory === category.id
                  ? 'bg-focus-100 dark:bg-focus-900 text-focus-700 dark:text-focus-300 shadow-md'
                  : 'bg-calm-100 dark:bg-calm-800 text-calm-600 dark:text-calm-400 hover:bg-calm-200 dark:hover:bg-calm-700'
              }`}
            >
              <span>{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map(achievement => (
            <Card 
              key={achievement.id} 
              className={`relative overflow-hidden transition-all hover:scale-105 ${
                achievement.unlocked 
                  ? 'bg-gradient-to-br from-white to-green-50 dark:from-calm-800 dark:to-green-900/20 border-green-200 dark:border-green-800' 
                  : 'opacity-75'
              }`}
            >
              {achievement.unlocked && (
                <div className="absolute top-4 right-4">
                  <Badge variant="success">✓ Unlocked</Badge>
                </div>
              )}
              
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className={`text-6xl mb-3 ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                    {achievement.icon}
                  </div>
                  <h3 className="text-xl font-bold text-calm-900 dark:text-calm-100 mb-2">
                    {achievement.title}
                  </h3>
                  <p className="text-sm text-calm-600 dark:text-calm-400 mb-3">
                    {achievement.description}
                  </p>
                  
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Badge className={rarityColors[achievement.rarity]}>
                      {achievement.rarity.toUpperCase()}
                    </Badge>
                    <Badge variant="focus">
                      {achievement.points} XP
                    </Badge>
                  </div>
                </div>

                {!achievement.unlocked && achievement.progress !== undefined && (
                  <div>
                    <ProgressBar 
                      value={achievement.progress} 
                      max={achievement.total}
                      color={achievement.rarity === 'legendary' ? 'warning' : 'focus'}
                    />
                  </div>
                )}

                {achievement.unlocked && achievement.unlockedAt && (
                  <div className="text-center">
                    <p className="text-xs text-green-600 dark:text-green-400">
                      Unlocked on {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Leaderboard Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🏅</span>
              Global Leaderboard
            </CardTitle>
            <CardDescription>See how you rank among other focus champions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { rank: 1, name: 'FocusNinja', points: 2847, streak: 45, badge: '👑' },
                { rank: 2, name: 'DeepThought', points: 2634, streak: 32, badge: '🥈' },
                { rank: 3, name: 'ZenMaster', points: 2401, streak: 28, badge: '🥉' },
                { rank: 47, name: 'You', points: userStats?.totalXP || 0, streak: userStats?.currentStreak || 0, badge: '🎯', isUser: true },
              ].map((user, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    user.isUser 
                      ? 'bg-focus-50 dark:bg-focus-900/20 border-2 border-focus-200 dark:border-focus-800' 
                      : 'bg-calm-50 dark:bg-calm-800'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl">{user.badge}</div>
                    <div>
                      <div className="font-semibold text-calm-900 dark:text-calm-100">
                        #{user.rank} {user.name}
                      </div>
                      <div className="text-sm text-calm-600 dark:text-calm-400">
                        {user.streak} day streak
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-focus-600">{user.points.toLocaleString()}</div>
                    <div className="text-xs text-calm-500">XP</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Achievements;