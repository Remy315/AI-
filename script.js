/**
 * AI自主学习规划系统 - 交互脚本
 */

// ============================================
// 全局状态
// ============================================
const appState = {
    currentUser: null,
    profile: null,
    currentPlan: null,
    todayCheckin: null,
    answers: {
        sr1: null, sr2: null, sr3: null, sr4: null, sr5: null,
        en1: null, en2: null, en3: null, en4: null
    },
    selectedDifficulties: [],
    todayTasks: [
        { id: 1, name: '阅读管理学原理3.1节（组织理论）', type: 'preview', duration: 45, desc: '重点理解古典组织理论和现代组织理论的区别', completed: true },
        { id: 2, name: '背诵六级单词List 1', type: 'memorization', duration: 30, desc: '使用艾宾浩斯记忆法', completed: true },
        { id: 3, name: '完成课后习题3.1: 1-5题', type: 'practice', duration: 40, desc: '注意理论联系实际', completed: false },
        { id: 4, name: '小组报告资料收集', type: 'preview', duration: 30, desc: '收集关于企业组织结构的案例', completed: false }
    ],
    weekPlan: [
        { day: '周一', date: '01-29', tasks: 4, completed: 2 },
        { day: '周二', date: '01-30', tasks: 3, completed: 0 },
        { day: '周三', date: '01-31', tasks: 3, completed: 0 },
        { day: '周四', date: '02-01', tasks: 3, completed: 0 },
        { day: '周五', date: '02-02', tasks: 3, completed: 0 },
        { day: '周六', date: '02-03', tasks: 2, completed: 0 },
        { day: '周日', date: '02-04', tasks: 2, completed: 0 }
    ]
};

// ============================================
// 页面导航
// ============================================
function navigateTo(page) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // 显示目标页面
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.add('active');
        window.scrollTo(0, 0);
        
        // 页面特定的初始化
        if (page === 'dashboard') {
            initDashboard();
        } else if (page === 'stats') {
            initStats();
        } else if (page === 'admin') {
            initAdmin();
        }
    }
}

// ============================================
// 首页 - 登录/注册
// ============================================
// 标签切换
document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        
        // 切换标签状态
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // 切换表单
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        document.getElementById(`${targetTab}-form`).classList.add('active');
    });
});

// 登录处理
function handleLogin() {
    const studentId = document.getElementById('login-student-id').value;
    const password = document.getElementById('login-password').value;
    
    if (!studentId || !password) {
        alert('请填写学号和密码');
        return;
    }
    
    // 模拟登录成功
    appState.currentUser = { studentId };
    
    // 检查是否已有画像
    if (appState.profile) {
        navigateTo('dashboard');
    } else {
        navigateTo('profile');
    }
}

// 注册处理
function handleRegister() {
    const studentId = document.getElementById('register-student-id').value;
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm').value;
    const consent = document.getElementById('consent-check').checked;
    
    if (!studentId || !password) {
        alert('请填写学号和密码');
        return;
    }
    
    if (password !== confirm) {
        alert('两次输入的密码不一致');
        return;
    }
    
    if (!consent) {
        alert('请阅读并同意知情同意书');
        showConsent();
        return;
    }
    
    // 模拟注册成功
    appState.currentUser = { studentId };
    navigateTo('profile');
}

// ============================================
// 知情同意书弹窗
// ============================================
function showConsent() {
    document.getElementById('consent-modal').classList.add('active');
}

function hideConsent() {
    document.getElementById('consent-modal').classList.remove('active');
}

function agreeConsent() {
    document.getElementById('consent-check').checked = true;
    hideConsent();
}

// 点击弹窗外部关闭
document.getElementById('consent-modal').addEventListener('click', (e) => {
    if (e.target.id === 'consent-modal') {
        hideConsent();
    }
});

// ============================================
// 画像页面
// ============================================
function updateHoursDisplay(value) {
    document.getElementById('hours-display').textContent = value;
}

function updateDisciplineDisplay(value) {
    const labels = {
        1: '很低 - 经常拖延',
        2: '较低 - 容易分心',
        3: '一般 - 需要督促',
        4: '较高 - 比较自觉',
        5: '很高 - 非常自律'
    };
    document.getElementById('discipline-display').textContent = labels[value];
}

function nextProfileStep(step) {
    // 验证当前步骤
    if (step === 2) {
        const grade = document.getElementById('profile-grade').value;
        const major = document.getElementById('profile-major').value;
        const goals = document.querySelectorAll('.goal-option input:checked');
        
        if (!grade || !major || goals.length === 0) {
            alert('请填写完整信息并选择至少一个学习目标');
            return;
        }
    }
    
    // 隐藏所有步骤
    document.querySelectorAll('.profile-step').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    
    // 显示目标步骤
    document.getElementById(`profile-step-${step}`).classList.add('active');
    
    // 更新步骤指示器
    for (let i = 1; i <= step; i++) {
        document.querySelector(`.step[data-step="${i}"]`).classList.add('active');
    }
    
    // 初始化Likert按钮
    if (step === 2 || step === 3) {
        initLikertButtons();
    }
}

function prevProfileStep(step) {
    nextProfileStep(step);
}

function initLikertButtons() {
    document.querySelectorAll('.likert-scale').forEach(scale => {
        const question = scale.dataset.question;
        const buttons = scale.querySelectorAll('.likert-btn');
        
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除同组其他按钮的选中状态
                buttons.forEach(b => b.classList.remove('selected'));
                // 添加当前按钮的选中状态
                btn.classList.add('selected');
                // 保存答案
                appState.answers[question] = parseInt(btn.dataset.value);
            });
        });
    });
}

function generateProfile() {
    // 检查是否所有问题都已回答
    const step = 3;
    const requiredAnswers = ['en1', 'en2', 'en3', 'en4'];
    const unanswered = requiredAnswers.filter(q => appState.answers[q] === null);
    
    if (unanswered.length > 0) {
        alert('请回答所有问题');
        return;
    }
    
    // 保存画像数据
    appState.profile = {
        grade: document.getElementById('profile-grade').value,
        major: document.getElementById('profile-major').value,
        gpa: document.getElementById('profile-gpa').value,
        weeklyHours: document.getElementById('profile-hours').value,
        discipline: document.getElementById('profile-discipline').value,
        answers: { ...appState.answers }
    };
    
    // 显示生成中动画
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '生成中...';
    btn.disabled = true;
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        navigateTo('dashboard');
    }, 1500);
}

// ============================================
// 仪表盘页面
// ============================================
function initDashboard() {
    renderTodayTasks();
    renderWeekPlan();
    updateStats();
    initTabs();
    initDifficultyTags();
}

function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            
            // 切换标签状态
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // 切换内容
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            document.getElementById(`tab-${tab}`).classList.add('active');
        });
    });
}

function renderTodayTasks() {
    const container = document.getElementById('today-task-list');
    if (!container) return;
    
    container.innerHTML = appState.todayTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <input type="checkbox" class="task-checkbox" 
                ${task.completed ? 'checked' : ''} 
                onchange="toggleTask(${task.id})">
            <div class="task-content">
                <div class="task-header">
                    <span class="task-name">${task.name}</span>
                    <span class="task-badge task-badge-${task.type}">${getTaskTypeLabel(task.type)}</span>
                </div>
                ${task.desc ? `<p class="task-desc">${task.desc}</p>` : ''}
                <div class="task-meta">
                    <span>⏱️ ${task.duration} 分钟</span>
                </div>
            </div>
        </div>
    `).join('');
    
    updateProgress();
}

function getTaskTypeLabel(type) {
    const labels = {
        preview: '预习',
        review: '复习',
        practice: '练习',
        memorization: '背诵',
        summary: '总结',
        other: '其他'
    };
    return labels[type] || '其他';
}

function renderWeekPlan() {
    const container = document.getElementById('week-plan-list');
    if (!container) return;
    
    container.innerHTML = appState.weekPlan.map(day => `
        <div class="day-plan">
            <div class="day-header">
                <span class="day-name">${day.day} (${day.date})</span>
                <span class="day-badge">${day.completed}/${day.tasks} 完成</span>
            </div>
            <div class="day-tasks">
                ${generateDayTasks(day)}
            </div>
        </div>
    `).join('');
}

function generateDayTasks(day) {
    // 模拟每天的任务
    const tasks = [
        { name: '阅读教材相关章节', completed: day.completed > 0 },
        { name: '完成练习题', completed: day.completed > 1 },
        { name: '背诵单词', completed: day.completed > 2 }
    ];
    
    return tasks.map(task => `
        <div class="day-task ${task.completed ? 'completed' : ''}">
            <span>${task.completed ? '✅' : '⭕'}</span>
            <span>${task.name}</span>
        </div>
    `).join('');
}

function toggleTask(taskId) {
    const task = appState.todayTasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        renderTodayTasks();
        updateStats();
    }
}

function updateProgress() {
    const completed = appState.todayTasks.filter(t => t.completed).length;
    const total = appState.todayTasks.length;
    const rate = Math.round((completed / total) * 100);
    
    document.getElementById('today-completion').textContent = rate + '%';
    document.getElementById('today-progress').style.width = rate + '%';
}

function updateStats() {
    const completed = appState.todayTasks.filter(t => t.completed).length;
    const total = appState.todayTasks.length;
    const pending = total - completed;
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-pending').textContent = pending;
}

function updateEngagementDisplay(value) {
    document.getElementById('engagement-display').textContent = value + ' 分';
}

function initDifficultyTags() {
    document.querySelectorAll('.difficulty-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            tag.classList.toggle('selected');
            const value = tag.dataset.value;
            
            if (tag.classList.contains('selected')) {
                appState.selectedDifficulties.push(value);
            } else {
                appState.selectedDifficulties = appState.selectedDifficulties.filter(d => d !== value);
            }
        });
    });
}

function saveCheckin() {
    const reflection = document.querySelector('.reflection-textarea')?.value || '';
    const engagement = document.querySelector('input[type="range"]')?.value || 3;
    
    appState.todayCheckin = {
        date: new Date().toISOString().split('T')[0],
        completed: appState.todayTasks.filter(t => t.completed).length,
        total: appState.todayTasks.length,
        difficulties: [...appState.selectedDifficulties],
        reflection,
        engagement
    };
    
    alert('打卡保存成功！');
}

function getAiSuggestion() {
    const container = document.getElementById('ai-suggestion-content');
    const completed = appState.todayTasks.filter(t => t.completed).length;
    const total = appState.todayTasks.length;
    
    let suggestion = '';
    
    if (completed === total) {
        suggestion = '🎉 太棒了！你今天完成了所有任务！\n\n建议：\n1. 保持良好的学习节奏，适当休息\n2. 可以预习明天的内容\n3. 记录下今天的高效学习方法';
    } else if (completed >= total / 2) {
        suggestion = '👍 进展不错！你已经完成了一半以上的任务。\n\n建议：\n1. 优先完成重要且紧急的任务\n2. 如果感到疲劳，可以适当休息5-10分钟\n3. 剩余任务可以拆分成更小的步骤';
    } else {
        suggestion = '💪 加油！刚开始可能会有些困难。\n\n建议：\n1. 从最简单的任务开始，建立信心\n2. 使用番茄工作法，专注25分钟休息5分钟\n3. 检查是否有干扰因素，尝试消除';
    }
    
    // 添加困难点相关建议
    if (appState.selectedDifficulties.includes('time')) {
        suggestion += '\n\n关于时间管理：建议提前规划明天的任务，为每个任务预留缓冲时间。';
    }
    if (appState.selectedDifficulties.includes('hard')) {
        suggestion += '\n\n关于任务难度：可以尝试将困难任务拆分成小步骤，或寻求同学/老师的帮助。';
    }
    
    container.innerHTML = `
        <div class="ai-suggestion-content">${suggestion}</div>
        <button class="btn btn-ghost btn-full" onclick="resetAiSuggestion()" style="margin-top: 0.5rem;">重新获取</button>
    `;
}

function resetAiSuggestion() {
    document.getElementById('ai-suggestion-content').innerHTML = `
        <p class="ai-suggestion-placeholder">基于今天的完成情况，AI可以为你提供个性化建议</p>
        <button class="btn btn-outline btn-full" onclick="getAiSuggestion()">
            <span>✨</span> 获取AI建议
        </button>
    `;
}

// ============================================
// 数据看板页面
// ============================================
function initStats() {
    // 数据看板页面初始化
    console.log('Stats page initialized');
}

// ============================================
// 研究者后台页面
// ============================================
function initAdmin() {
    // 研究者后台页面初始化
    console.log('Admin page initialized');
}

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // 默认显示首页
    navigateTo('home');
});

// 防止表单默认提交
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => e.preventDefault());
});