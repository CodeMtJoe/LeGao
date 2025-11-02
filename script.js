// 全局变量
let currentStep = 1;
let totalSteps = 5;
let timerInterval = null;
let timerSeconds = 0;
let isEditing = false;
let materialsImage = null; // 材料清单图片对象

// DOM元素
const stepItems = document.querySelectorAll('.step-item');
const nextBtn = document.querySelector('.next-btn');
const prevBtn = document.querySelector('.prev-btn');
const progressFill = document.querySelector('.progress-fill');
const progressText = document.querySelector('.progress-text');
const checkAnswerBtn = document.querySelector('.check-answer');
const timerDisplay = document.querySelector('.timer-display');
const startTimerBtn = document.querySelector('.start-timer');
const pauseTimerBtn = document.querySelector('.pause-timer');
const resetTimerBtn = document.querySelector('.reset-timer');
const toggleEditBtn = document.getElementById('toggle-edit');
const saveContentBtn = document.getElementById('save-content');
const uploadImageBtn = document.getElementById('upload-image');
const imageUploadInput = document.getElementById('image-upload');
const materialRanges = document.querySelectorAll('.material-item input[type="range"]');
// 声明模板导入/导出按钮变量
let importTemplateBtn = null;
let exportTemplateBtn = null;

// 初始化
function init() {
    // 绑定事件监听器
    bindEventListeners();
    
    // 初始化步骤进度
    updateStepProgress();
    
    // 初始化材料数量显示
    updateMaterialCounts();
    
    // 初始化图片点击事件
    initImageClickEvents();
    
    // 初始化导出/导入功能
    initExportImportFunctions();
    
    // 页面加载时加载保存的内容
    setTimeout(() => {
        loadSavedContent();
    }, 100); // 短暂延迟确保DOM已完全加载
}

// 绑定事件监听器
function bindEventListeners() {
    // 步骤导航点击事件
    stepItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            goToStep(index + 1);
        });
    });
    
    // 下一步按钮
    nextBtn.addEventListener('click', goToNextStep);
    
    // 上一步按钮
    prevBtn.addEventListener('click', goToPrevStep);
    
    // 检查答案按钮
    checkAnswerBtn.addEventListener('click', checkAnswer);
    
    // 计时器控制
    startTimerBtn.addEventListener('click', startTimer);
    pauseTimerBtn.addEventListener('click', pauseTimer);
    resetTimerBtn.addEventListener('click', resetTimer);
    
    // 编辑模式切换
    toggleEditBtn.addEventListener('click', toggleEditMode);
    
    // 保存内容
    saveContentBtn.addEventListener('click', saveContent);
    
    // 图片上传 - 保留一个事件监听器，避免重复弹出选择框
    // uploadImageBtn.addEventListener('click', () => {
    //     imageUploadInput.click();
    // });
    
    imageUploadInput.addEventListener('change', handleImageUpload);
    
    // 材料数量调整
    materialRanges.forEach(range => {
        range.addEventListener('input', updateMaterialCount);
    });
    
    // 材料图片上传
    const uploadMaterialsBtn = document.getElementById('upload-materials-image');
    const materialsImageInput = document.getElementById('materials-image-input');
    materialsImage = document.getElementById('materials-image');
    
    if (uploadMaterialsBtn && materialsImageInput) {
        uploadMaterialsBtn.addEventListener('click', () => {
            materialsImageInput.click();
        });
        
        materialsImageInput.addEventListener('change', handleMaterialsImageUpload);
    }
}

// 前往指定步骤
function goToStep(stepNumber) {
    if (stepNumber < 1 || stepNumber > totalSteps) return;
    
    currentStep = stepNumber;
    
    // 更新步骤状态
    stepItems.forEach((item, index) => {
        if (index + 1 === currentStep) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // 更新进度条
    updateStepProgress();
    
    // 更新导航按钮状态
    updateNavButtons();
    
    // 切换显示对应的步骤内容
    showStepContent(currentStep);
    
    // 加载当前步骤的保存内容
    setTimeout(() => {
        loadSavedContent();
        // 确保加载当前步骤的图片
        loadStepImage(currentStep);
    }, 100); // 短暂延迟确保DOM已更新
}

// 显示指定步骤的完整内容
function showStepContent(stepNumber) {
    // 隐藏所有步骤内容
    const allStepContents = document.querySelectorAll('.step-content');
    allStepContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // 显示当前步骤内容
    const currentStepContent = document.getElementById(`step-${stepNumber}`);
    if (currentStepContent) {
        currentStepContent.classList.add('active');
        
        // 更新导航按钮状态
        const currentStepNavBtns = currentStepContent.querySelectorAll('.nav-btn');
        if (currentStepNavBtns.length > 0) {
            const prevBtn = currentStepNavBtns[0];
            const nextBtn = currentStepNavBtns[1];
            
            prevBtn.disabled = stepNumber === 1;
            nextBtn.disabled = stepNumber === totalSteps;
            
            prevBtn.onclick = goToPrevStep;
            nextBtn.onclick = goToNextStep;
        }
    }
    
    // 加载当前步骤的图片（现在在goToStep函数中统一处理）
}

// 前往下一步
function goToNextStep() {
    goToStep(currentStep + 1);
}

// 前往上一步
function goToPrevStep() {
    goToStep(currentStep - 1);
}

// 更新步骤进度
function updateStepProgress() {
    const progressPercentage = (currentStep / totalSteps) * 100;
    progressFill.style.width = progressPercentage + '%';
    
    // 更新进度文本
    if (currentStep === 1) {
        progressText.textContent = '开始';
    } else if (currentStep === totalSteps) {
        progressText.textContent = '完成';
    } else {
        progressText.textContent = `进行中`;
    }
    
    // 加载当前步骤的图片
    loadStepImage(currentStep);
}

// 更新导航按钮状态
function updateNavButtons() {
    prevBtn.disabled = currentStep === 1;
    nextBtn.disabled = currentStep === totalSteps;
    
    if (prevBtn.disabled) {
        prevBtn.classList.add('disabled');
    } else {
        prevBtn.classList.remove('disabled');
    }
}

// 加载步骤内容（保留此函数以兼容现有代码）
function loadStepContent(stepNumber) {
    // 此函数已被showStepContent替代，但保留以兼容可能的调用
    showStepContent(stepNumber);
}

// 获取步骤标题
function getStepTitle(stepNumber) {
    const titles = {
        1: '基础底座',
        2: '支架结构',
        3: '摆架安装',
        4: '秋千座椅',
        5: '完成组装'
    };
    return titles[stepNumber] || '未知步骤';
}

// 获取步骤描述
function getStepDescription(stepNumber) {
    const descriptions = {
        1: '搭建秋千的稳固底座，为整个结构提供支撑',
        2: '安装支架结构，确保秋千的高度和稳定性',
        3: '安装摆架系统，实现秋千的摆动功能',
        4: '制作舒适的秋千座椅，保证使用安全',
        5: '完成所有部件的组装，检查整体结构'
    };
    return descriptions[stepNumber] || '请按照说明进行操作';
}

// 检查答案
function checkAnswer() {
    const selectedOption = document.querySelector('input[name="question-1"]:checked');
    
    if (!selectedOption) {
        alert('请选择一个答案');
        return;
    }
    
    // 假设正确答案是B
    if (selectedOption.value === 'B') {
        alert('恭喜你，回答正确！');
        selectedOption.closest('label').style.borderColor = '#27ae60';
        selectedOption.closest('label').style.backgroundColor = '#d5f5e3';
    } else {
        alert('回答不正确，请再思考一下');
        selectedOption.closest('label').style.borderColor = '#e74c3c';
        selectedOption.closest('label').style.backgroundColor = '#fadbd8';
    }
}

// 开始计时器
function startTimer() {
    if (timerInterval) return;
    
    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
    }, 1000);
    
    startTimerBtn.disabled = true;
    pauseTimerBtn.disabled = false;
}

// 暂停计时器
function pauseTimer() {
    if (!timerInterval) return;
    
    clearInterval(timerInterval);
    timerInterval = null;
    
    startTimerBtn.disabled = false;
    pauseTimerBtn.disabled = true;
}

// 重置计时器
function resetTimer() {
    pauseTimer();
    timerSeconds = 0;
    updateTimerDisplay();
}

// 更新计时器显示
function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
    const seconds = (timerSeconds % 60).toString().padStart(2, '0');
    timerDisplay.textContent = `${minutes}:${seconds}`;
}

// 切换编辑模式
function toggleEditMode() {
    isEditing = !isEditing;
    
    // 设置所有需要可编辑的元素 - 扩展到页面上所有可能的内容区域
    const editableElements = document.querySelectorAll(
        // 页面标题和描述
        '.header h1, .header p, .tag, ' +
        // 步骤导航和材料清单
        '.steps-nav h3, .step-item, .materials-list h3, ' +
        // 步骤内容
        '.step-header h2, .step-header p, ' +
        // 关键步骤和科学原理
        '.key-points h3, .key-points li, ' +
        '.scientific-principles h3, .scientific-principles p, ' +
        // 互动练习
        '.interactive-exercise h3, .interactive-exercise p, .options label, ' +
        // 教学支持
        '.teacher-tips h3, .tips-section h4, .tips-section li, ' +
        '.extension-activities h3, .activity-item h4, .activity-item p'
    );
    
    editableElements.forEach(element => {
        element.contentEditable = isEditing;
        if (isEditing) {
            element.classList.add('editable');
        } else {
            element.classList.remove('editable');
        }
    });
    
    // 确保按钮文本正确更新
    toggleEditBtn.textContent = isEditing ? '关闭编辑模式' : '开启编辑模式';
    
    // 更新按钮样式
    if (isEditing) {
        toggleEditBtn.classList.add('edit-mode-active');
        // 进入编辑模式时隐藏编辑按钮
        toggleEditBtn.style.display = 'none';
    } else {
        toggleEditBtn.classList.remove('edit-mode-active');
        // 退出编辑模式时显示编辑按钮
        toggleEditBtn.style.display = 'inline-block';
    }
    
    // 更新按钮状态
    saveContentBtn.disabled = !isEditing;
    uploadImageBtn.disabled = !isEditing;
    
    // 只有在按钮存在时才更新其状态
    if (importTemplateBtn) importTemplateBtn.disabled = false; // 导入功能不依赖编辑模式
    if (exportTemplateBtn) exportTemplateBtn.disabled = false; // 导出功能不依赖编辑模式
    
    console.log('编辑模式已切换:', isEditing);
}

// 切换编辑控制按钮的展开/收缩（保留但不使用，使用setupControlWheel代替）
function toggleEditControls() {
    // 此函数已被setupControlWheel替代
    console.log('使用轮盘控制按钮代替展开控制');
}

// 保存内容（保存所有页面的修改）
function saveContent() {
    // 获取所有可编辑元素，而不仅限于当前步骤
    const editableElements = document.querySelectorAll('[contenteditable="true"]');
    
    // 创建或更新保存的数据结构
    let allContentData = {};
    const existingData = localStorage.getItem('legoClassroomContent');
    if (existingData) {
        try {
            allContentData = JSON.parse(existingData);
        } catch (error) {
            console.error('解析现有数据失败:', error);
            allContentData = {};
        }
    }
    
    // 为每个步骤创建数据对象
    // 先获取所有步骤元素
    const stepElements = document.querySelectorAll('[id^="step-"]');
    
    // 确保每个步骤都有一个数据对象
    stepElements.forEach(stepElement => {
        const stepId = stepElement.id;
        const stepNumber = stepId.split('-')[1];
        
        // 如果步骤数据对象不存在，则创建
        if (!allContentData[stepId]) {
            allContentData[stepId] = {};
        }
    });
    
    // 收集所有可编辑元素的数据
    editableElements.forEach((element) => {
        // 获取元素所属的步骤
        let currentStepData;
        let parent = element.closest('[id^="step-"]');
        let stepId;
        
        // 如果元素在步骤内
        if (parent) {
            stepId = parent.id;
            if (!allContentData[stepId]) {
                allContentData[stepId] = {};
            }
            currentStepData = allContentData[stepId];
        } else {
            // 对于不在步骤内的元素（如页面标题等），将其保存在特殊的通用数据对象中
            if (!allContentData['general-content']) {
                allContentData['general-content'] = {};
            }
            currentStepData = allContentData['general-content'];
        }
        
        // 为元素创建唯一标识符
        const id = element.id || element.className || `element-${Math.random().toString(36).substr(2, 9)}`;
        currentStepData[id] = element.innerHTML;
    });
    
    // 保存回本地存储 - 移除格式化空格以减小数据大小
    try {
        localStorage.setItem('legoClassroomContent', JSON.stringify(allContentData));
        
        // 显示成功提示
        if (typeof showNotification === 'function') {
            showNotification('所有页面的修改已保存！');
        } else {
            alert('所有页面的修改已保存！');
        }
    } catch (error) {
        console.error('保存数据失败:', error);
        // 尝试清理部分旧数据后重试
        if (error.name === 'QuotaExceededError') {
            // 只保留最近的5个步骤数据
            const recentSteps = {};
            const stepKeys = Object.keys(allContentData).filter(key => key.startsWith('step-'));
            const sortedSteps = stepKeys.sort((a, b) => {
                const numA = parseInt(a.split('-')[1]);
                const numB = parseInt(b.split('-')[1]);
                return numB - numA; // 降序排列，保留最新的
            });
            
            // 只保留最新的5个步骤
            sortedSteps.slice(0, 5).forEach(key => {
                recentSteps[key] = allContentData[key];
            });
            
            // 保留通用内容
            if (allContentData['general-content']) {
                recentSteps['general-content'] = allContentData['general-content'];
            }
            
            try {
                localStorage.setItem('legoClassroomContent', JSON.stringify(recentSteps));
                if (typeof showNotification === 'function') {
                    showNotification('存储空间不足，已清理部分旧数据，成功保存所有修改！');
                } else {
                    alert('存储空间不足，已清理部分旧数据，成功保存所有修改！');
                }
            } catch (retryError) {
                // 如果清理后仍失败，显示更友好的错误提示
                if (typeof showNotification === 'function') {
                    showNotification('存储空间已满，请清理浏览器缓存后重试！', 'error');
                } else {
                    alert('存储空间已满，请清理浏览器缓存后重试！');
                }
            }
        } else {
            // 其他错误
            if (typeof showNotification === 'function') {
                showNotification('保存失败，请稍后重试！', 'error');
            } else {
                alert('保存失败，请稍后重试！');
            }
        }
    }
    
    console.log('已保存所有页面的修改到本地存储');
    
    // 保存完成后退出编辑模式
    toggleEditMode();
}

// 处理图片上传
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(event) {
        const imageUrl = event.target.result;
        const mainImage = document.querySelector('.main-image');
        
        // 创建图片元素
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = `步骤${currentStep}图片`;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '400px';
        img.style.borderRadius = '8px';
        
        // 清空现有内容并添加新图片
        mainImage.innerHTML = '';
        mainImage.appendChild(img);
        
        // 添加拖拽提示
        const dragHint = document.createElement('div');
        dragHint.textContent = '或将图片拖拽到此处上传';
        dragHint.style.fontSize = '0.9em';
        dragHint.style.color = '#999';
        dragHint.style.marginTop = '10px';
        mainImage.appendChild(dragHint);
        
        // 保存图片到本地存储（按步骤保存，确保每个步骤有独立的图片）
        localStorage.setItem(`step-${currentStep}-image`, imageUrl);
        
        console.log(`步骤${currentStep}图片已保存到本地存储`);
        alert(`步骤${currentStep}图片已上传！每个步骤可以上传不同的图片。`);
    };
    
    reader.readAsDataURL(file);
}

// 更新材料数量显示
function updateMaterialCounts() {
    materialRanges.forEach(range => {
        updateMaterialCount.call(range);
    });
}

// 更新单个材料数量
function updateMaterialCount() {
    const countElement = this.nextElementSibling;
    countElement.textContent = this.value;
}

// 从本地存储加载内容（加载所有页面的内容）
function loadSavedContent() {
    const savedContent = localStorage.getItem('legoClassroomContent');
    if (!savedContent) return;
    
    try {
        const allContentData = JSON.parse(savedContent);
        
        // 兼容旧数据格式
        if (typeof allContentData === 'object') {
            // 检查是否为旧格式（没有按步骤组织的数据）
            let isOldFormat = true;
            for (const key in allContentData) {
                if (key.startsWith('step-') || key === 'general-content') {
                    isOldFormat = false;
                    break;
                }
            }
            
            if (isOldFormat) {
                // 处理旧格式数据
                for (const id in allContentData) {
                    const element = document.getElementById(id);
                    if (element) {
                        element.innerHTML = allContentData[id];
                    }
                }
                return;
            }
        }
        
        // 加载通用内容（不在任何步骤内的元素）
        if (allContentData['general-content'] && typeof allContentData['general-content'] === 'object') {
            for (const id in allContentData['general-content']) {
                // 先尝试通过ID查找元素
                let element = document.getElementById(id);
                
                // 如果找不到，尝试通过类名查找（只取第一个匹配元素）
                if (!element && !id.startsWith('step-') && !id.startsWith('element-')) {
                    element = document.querySelector('.' + id);
                }
                
                // 如果找到了元素，应用内容
                if (element) {
                    element.innerHTML = allContentData['general-content'][id];
                }
            }
        }
        
        // 加载所有步骤的数据
        for (const stepId in allContentData) {
            // 跳过非步骤数据和通用内容
            if (!stepId.startsWith('step-') || stepId === 'general-content') continue;
            
            const currentStepData = allContentData[stepId];
            const currentStepElement = document.getElementById(stepId);
            
            if (currentStepData && typeof currentStepData === 'object' && currentStepElement) {
                // 应用当前步骤的数据到页面元素
                for (const id in currentStepData) {
                    // 先尝试通过ID查找元素（限定在当前步骤内）
                    let element = currentStepElement.querySelector(`#${id}`);
                    
                    // 如果找不到，尝试通过类名查找（只取第一个匹配元素，限定在当前步骤内）
                    if (!element && !id.startsWith('step-') && !id.startsWith('element-')) {
                        element = currentStepElement.querySelector('.' + id);
                    }
                    
                    // 如果找到了元素，应用内容
                    if (element) {
                        element.innerHTML = currentStepData[id];
                    }
                }
            }
        }
        
        console.log('已加载所有保存的内容');
    } catch (error) {
        console.error('加载保存的内容失败:', error);
    }
}

// 加载保存的图片
function loadSavedImages() {
    // 加载当前步骤的图片
    loadStepImage(currentStep);
}

// 加载指定步骤的图片
function loadStepImage(stepNumber) {
    // 为当前步骤加载独立的图片
    const imageUrl = localStorage.getItem(`step-${stepNumber}-image`);
    // 首先尝试找到当前活动步骤中的.main-image元素
    let mainImage = document.querySelector(`#step-${stepNumber} .main-image`);
    
    // 如果找不到，则使用默认的.main-image元素作为回退
    if (!mainImage) {
        mainImage = document.querySelector('.main-image');
    }
    
    // 确保mainImage存在
    if (!mainImage) {
        console.error('无法找到图片容器元素');
        return;
    }
    
    if (imageUrl) {
        // 有保存的图片
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = `步骤${stepNumber}图片`;
        img.className = 'step-image'; // 添加类名以便CSS控制
        
        // 清空容器并添加新图片
        mainImage.innerHTML = '';
        mainImage.appendChild(img);
        
        // 添加拖拽提示
        const dragHint = document.createElement('div');
        dragHint.textContent = '或将图片拖拽到此处上传';
        dragHint.style.fontSize = '0.9em';
        dragHint.style.color = '#999';
        dragHint.style.marginTop = '10px';
        mainImage.appendChild(dragHint);
        
        // 添加点击放大事件
        img.addEventListener('click', function() {
            openImageModal(imageUrl);
        });
        
        console.log('已加载步骤', stepNumber, '的图片');
    } else {
        // 没有保存的图片，显示占位符
        mainImage.innerHTML = '<div class="image-placeholder">步骤' + stepNumber + '图片</div>';
        
        // 添加拖拽提示
        const dragHint = document.createElement('div');
        dragHint.textContent = '或将图片拖拽到此处上传';
        dragHint.style.fontSize = '0.9em';
        dragHint.style.color = '#999';
        dragHint.style.marginTop = '10px';
        mainImage.appendChild(dragHint);
        
        console.log('步骤', stepNumber, '暂无图片');
    }
}

// 当页面加载完成时初始化
window.addEventListener('DOMContentLoaded', () => {
    init();
    loadSavedContent();
    loadSavedImages();
    
    // 设置轮盘控制按钮功能
    setupControlWheel();
});

// 图片缩放和拖拽相关变量
let scale = 1;
let panning = false;
let pointX = 0;
let pointY = 0;
let start = { x: 0, y: 0 };

// 打开图片模态框函数
function openImageModal(imageUrl) {
    // 重置缩放和位置
    scale = 1;
    pointX = 0;
    pointY = 0;
    panning = false;
    
    // 检查模态框是否已存在
    let modal = document.getElementById('image-modal');
    if (!modal) {
        // 创建模态框
        modal = document.createElement('div');
        modal.id = 'image-modal';
        modal.className = 'image-modal';
        
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        
        const closeBtn = document.createElement('span');
        closeBtn.className = 'close-modal';
        closeBtn.textContent = '×';
        closeBtn.onclick = closeImageModal;
        
        const modalImg = document.createElement('img');
        modalImg.id = 'modal-image';
        
        // 添加缩放提示
        const zoomHint = document.createElement('div');
        zoomHint.className = 'modal-zoom-hint';
        zoomHint.textContent = '鼠标滚轮缩放，拖拽移动图片';
        
        modalContent.appendChild(closeBtn);
        modalContent.appendChild(modalImg);
        modalContent.appendChild(zoomHint);
        modal.appendChild(modalContent);
        
        // 点击模态框背景关闭
        modal.onclick = function(event) {
            if (event.target === modal) {
                closeImageModal();
            }
        };
        
        document.body.appendChild(modal);
        
        // 添加滚轮缩放事件
        modalImg.addEventListener('wheel', handleWheel);
        
        // 添加拖拽事件
        modalImg.addEventListener('mousedown', setTransform);
        modalImg.addEventListener('mousemove', moveTransform);
        modalImg.addEventListener('mouseup', unsetTransform);
        modalImg.addEventListener('mouseleave', unsetTransform);
        
        // 双击重置缩放
        modalImg.addEventListener('dblclick', resetTransform);
    }
    
    // 设置图片源并显示模态框
    const modalImg = document.getElementById('modal-image');
    modalImg.src = imageUrl;
    
    // 重置图片样式
    resetTransform();
    
    // 显示模态框
    modal.style.display = 'flex';
    
    // 禁止背景滚动
    document.body.style.overflow = 'hidden';
}

// 处理滚轮缩放
function handleWheel(e) {
    e.preventDefault();
    
    const modalImg = document.getElementById('modal-image');
    const rect = modalImg.getBoundingClientRect();
    
    // 计算鼠标在图片上的位置
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // 计算鼠标在图片上的相对位置 (0-1)
    const mouseXPercent = mouseX / rect.width;
    const mouseYPercent = mouseY / rect.height;
    
    // 缩放因子
    const wheel = e.deltaY < 0 ? 1.1 : 0.9;
    
    // 计算新的缩放值
    const newScale = scale * wheel;
    
    // 限制缩放范围
    if (newScale < 0.5 || newScale > 10) return;
    
    // 调整平移，使鼠标指向的点保持不动
    const pointXAdjust = (mouseXPercent * rect.width) * (newScale - scale);
    const pointYAdjust = (mouseYPercent * rect.height) * (newScale - scale);
    
    scale = newScale;
    pointX += pointXAdjust;
    pointY += pointYAdjust;
    
    // 应用变换
    applyTransform();
}

// 设置拖拽开始
function setTransform(e) {
    e.preventDefault();
    start = { x: e.clientX - pointX, y: e.clientY - pointY };
    panning = true;
}

// 处理拖拽移动
function moveTransform(e) {
    e.preventDefault();
    if (!panning) return;
    pointX = e.clientX - start.x;
    pointY = e.clientY - start.y;
    applyTransform();
}

// 取消拖拽
function unsetTransform() {
    panning = false;
}

// 重置变换
function resetTransform() {
    scale = 1;
    pointX = 0;
    pointY = 0;
    applyTransform();
}

// 应用变换
function applyTransform() {
    const modalImg = document.getElementById('modal-image');
    modalImg.style.transform = `translate(${pointX}px, ${pointY}px) scale(${scale})`;
}

// 处理材料清单图片上传
function handleMaterialsImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            // 更新图片显示
            materialsImage.src = e.target.result;
            
            // 保存到本地存储
            localStorage.setItem('materialsImage', e.target.result);
            
            // 显示成功提示
            showNotification('材料清单图片上传成功！');
        };
        
        reader.onerror = function() {
            showNotification('图片上传失败，请重试', 'error');
        };
        
        reader.readAsDataURL(file);
    }
}

// 显示通知提示
function showNotification(message, type = 'success') {
    // 检查是否已存在通知元素
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // 设置通知内容和样式
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    // 3秒后自动隐藏
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// 初始化所有图片的点击事件
function initImageClickEvents() {
    // 为所有步骤图片添加点击事件
    document.querySelectorAll('.step-images img, .main-image img, .image-placeholder').forEach(img => {
        img.style.cursor = 'pointer';
        img.addEventListener('click', function() {
            // 如果是占位符，使用占位符图片
            const src = this.tagName === 'IMG' ? this.src : 'https://via.placeholder.com/800x600?text=步骤图片';
            openImageModal(src);
        });
    });
    
    // 加载保存的材料清单图片
    const savedMaterialsImage = localStorage.getItem('materialsImage');
    if (savedMaterialsImage && materialsImage) {
        materialsImage.src = savedMaterialsImage;
    }
}

// 关闭图片模态框函数
function closeImageModal() {
    const modal = document.getElementById('image-modal');
    if (modal) {
        modal.style.display = 'none';
        // 恢复背景滚动
        document.body.style.overflow = '';
    }
}

// 设置轮盘控制按钮功能
function setupControlWheel() {
    const toggleControlsBtn = document.getElementById('toggle-controls');
    const controlWheel = document.querySelector('.control-wheel');
    let isOpen = false;
    
    if (toggleControlsBtn && controlWheel) {
        toggleControlsBtn.addEventListener('click', function(e) {
            e.stopPropagation(); // 防止事件冒泡触发document的点击事件
            isOpen = !isOpen;
            if (isOpen) {
                controlWheel.classList.add('open');
                // 添加动画效果，让选项按钮以圆形展开
                const optionBtns = document.querySelectorAll('.option-btn');
                const angleStep = 360 / optionBtns.length;
                
                optionBtns.forEach((btn, index) => {
                    const angle = index * angleStep;
                    const radians = angle * Math.PI / 180;
                    const radius = 100; // 展开半径
                    
                    btn.style.transform = `translate(
                        ${Math.cos(radians) * radius}px,
                        ${Math.sin(radians) * radius}px
                    )`;
                    btn.style.opacity = '1';
                });
            } else {
                // 收起时的动画
                const optionBtns = document.querySelectorAll('.option-btn');
                optionBtns.forEach(btn => {
                    btn.style.transform = 'translate(0, 0)';
                    btn.style.opacity = '0';
                });
                
                setTimeout(() => {
                    controlWheel.classList.remove('open');
                }, 300); // 等待动画完成后移除类
            }
        });
        
        // 点击其他区域关闭轮盘
        document.addEventListener('click', function(event) {
            if (!controlWheel.contains(event.target) && isOpen) {
                const optionBtns = document.querySelectorAll('.option-btn');
                optionBtns.forEach(btn => {
                    btn.style.transform = 'translate(0, 0)';
                    btn.style.opacity = '0';
                });
                
                setTimeout(() => {
                    controlWheel.classList.remove('open');
                }, 300);
                isOpen = false;
            }
        });
    }
}

// 初始化导出/导入功能
function initExportImportFunctions() {
    // 检查是否已有导出/导入按钮，如果没有则创建
    const controlWheelOptions = document.querySelector('.wheel-options');
    
    if (controlWheelOptions) {
        // 创建导出按钮
        exportTemplateBtn = document.createElement('button');
        exportTemplateBtn.id = 'export-template';
        exportTemplateBtn.className = 'control-btn option-btn export-btn';
        exportTemplateBtn.innerHTML = '<i class="fa fa-download"></i><span>导出课程</span>';
        exportTemplateBtn.title = '导出所有课程内容和图片';
        controlWheelOptions.appendChild(exportTemplateBtn);
        
        // 创建导入按钮
        importTemplateBtn = document.createElement('button');
        importTemplateBtn.id = 'import-template';
        importTemplateBtn.className = 'control-btn option-btn import-btn';
        importTemplateBtn.innerHTML = '<i class="fa fa-upload"></i><span>导入课程</span>';
        importTemplateBtn.title = '导入之前导出的课程数据文件';
        controlWheelOptions.appendChild(importTemplateBtn);
    }
    
    // 创建隐藏的导入文件输入
    let importFileInput = document.getElementById('import-file-input');
    if (!importFileInput) {
        importFileInput = document.createElement('input');
        importFileInput.id = 'import-file-input';
        importFileInput.type = 'file';
        importFileInput.accept = '.json';
        importFileInput.style.display = 'none';
        document.body.appendChild(importFileInput);
    }
    
    // 绑定事件
    if (exportTemplateBtn) {
        exportTemplateBtn.addEventListener('click', exportCourseData);
    }
    if (importTemplateBtn) {
        importTemplateBtn.addEventListener('click', () => {
            importFileInput.click();
        });
    }
    if (importFileInput) {
        importFileInput.addEventListener('change', importCourseData);
    }
}

// 导出课程数据
function exportCourseData() {
    // 收集所有数据
    const courseData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        content: {},
        images: {}
    };
    
    // 从localStorage获取所有保存的数据（优先使用本地存储的数据）
    // 1. 获取通用内容
    const generalContentData = localStorage.getItem('general-content');
    if (generalContentData) {
        try {
            const generalContent = JSON.parse(generalContentData);
            for (const key in generalContent) {
                courseData.content[key] = generalContent[key];
            }
        } catch (error) {
            console.warn('解析通用内容失败，将使用页面内容:', error);
        }
    }
    
    // 2. 获取各步骤内容
    for (let i = 1; i <= totalSteps; i++) {
        const stepData = localStorage.getItem(`step-${i}`);
        if (stepData) {
            try {
                const stepContent = JSON.parse(stepData);
                for (const key in stepContent) {
                    courseData.content[key] = stepContent[key];
                }
            } catch (error) {
                console.warn(`解析步骤${i}内容失败，将使用页面内容:`, error);
            }
        }
    }
    
    // 如果localStorage数据不完整，从页面获取当前可编辑内容
    const editableElements = document.querySelectorAll('[contenteditable="true"]');
    editableElements.forEach((element, index) => {
        const id = element.id || element.className.replace(/\s+/g, '-') || `element-${index}`;
        // 只有当localStorage没有该元素数据时才从页面获取
        if (!courseData.content[id]) {
            courseData.content[id] = element.innerHTML;
        }
    });
    
    // 获取所有步骤的图片
    for (let i = 1; i <= totalSteps; i++) {
        const imageUrl = localStorage.getItem(`step-${i}-image`);
        if (imageUrl) {
            courseData.images[`step-${i}-image`] = imageUrl;
        }
    }
    
    // 获取材料清单图片
    const materialsImageUrl = localStorage.getItem('materialsImage');
    if (materialsImageUrl) {
        courseData.images['materialsImage'] = materialsImageUrl;
    }
    
    // 将数据转换为JSON字符串（移除格式化空格以减小文件大小）
    const dataString = JSON.stringify(courseData);
    
    // 创建下载链接
    const blob = new Blob([dataString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `lego_classroom_data_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // 显示成功提示
    showNotification('课程数据导出成功！文件已下载到您的设备。');
}

// 导入课程数据
function importCourseData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            // 解析JSON数据
            const courseData = JSON.parse(e.target.result);
            
            if (!courseData.version || !courseData.content || !courseData.images) {
                throw new Error('无效的课程数据文件格式');
            }
            
            // 清空当前localStorage中的图片数据
            for (let i = 1; i <= totalSteps; i++) {
                localStorage.removeItem(`step-${i}-image`);
                // 清空步骤数据
                localStorage.removeItem(`step-${i}`);
            }
            localStorage.removeItem('materialsImage');
            // 清空通用内容
            localStorage.removeItem('general-content');
            
            // 创建通用内容对象
            const generalContent = {};
            // 创建步骤内容对象
            const stepContents = {};
            
            // 导入内容并分类存储
            for (const id in courseData.content) {
                const element = document.getElementById(id);
                if (element && element.hasAttribute('contenteditable')) {
                    // 先更新页面元素
                    element.innerHTML = courseData.content[id];
                    
                    // 判断是步骤内容还是通用内容
                    const stepMatch = id.match(/^step-(\d+)/);
                    if (stepMatch) {
                        // 是步骤相关内容
                        const stepNum = stepMatch[1];
                        if (!stepContents[stepNum]) {
                            stepContents[stepNum] = {};
                        }
                        stepContents[stepNum][id] = courseData.content[id];
                    } else {
                        // 是通用内容
                        generalContent[id] = courseData.content[id];
                    }
                } else {
                    // 尝试通过类名查找元素
                    const classElements = document.querySelectorAll(`.${id}`);
                    if (classElements.length > 0) {
                        classElements.forEach(el => {
                            if (el.hasAttribute('contenteditable')) {
                                el.innerHTML = courseData.content[id];
                                
                                // 尝试确定元素所属的步骤
                                let stepId = null;
                                let parent = el.closest('[id^="step-"]');
                                if (parent) {
                                    stepId = parent.id.split('-')[1];
                                }
                                
                                if (stepId) {
                                    if (!stepContents[stepId]) {
                                        stepContents[stepId] = {};
                                    }
                                    stepContents[stepId][id] = courseData.content[id];
                                } else {
                                    generalContent[id] = courseData.content[id];
                                }
                            }
                        });
                    }
                }
            }
            
            // 保存通用内容到localStorage
            if (Object.keys(generalContent).length > 0) {
                localStorage.setItem('general-content', JSON.stringify(generalContent));
            }
            
            // 保存各步骤内容到localStorage
            for (const stepNum in stepContents) {
                localStorage.setItem(`step-${stepNum}`, JSON.stringify(stepContents[stepNum]));
            }
            
            // 导入图片到本地存储
            for (const key in courseData.images) {
                localStorage.setItem(key, courseData.images[key]);
            }
            
            // 重新加载当前步骤的图片
            loadStepImage(currentStep);
            
            // 重新加载材料清单图片
            const materialsImageUrl = localStorage.getItem('materialsImage');
            if (materialsImageUrl && materialsImage) {
                materialsImage.src = materialsImageUrl;
            }
            
            // 更新材料数量显示
            updateMaterialCounts();
            
            // 显示成功提示
            showNotification('课程数据导入成功！页面内容已更新并保存。');
            
        } catch (error) {
            console.error('导入课程数据失败:', error);
            showNotification('导入失败：无效的文件格式或文件已损坏', 'error');
        }
    };
    
    reader.onerror = function() {
        showNotification('导入失败：读取文件时出错', 'error');
    };
    
    reader.readAsText(file);
    
    // 重置文件输入，允许再次选择相同的文件
    event.target.value = '';
}

// 添加快捷键支持
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && !e.ctrlKey && currentStep < totalSteps) {
        goToNextStep();
    } else if (e.key === 'ArrowLeft' && !e.ctrlKey && currentStep > 1) {
        goToPrevStep();
    }
});

// 导出功能，方便用户复用模板
function exportTemplate() {
    const templateData = {
        title: document.querySelector('header h1').textContent,
        subtitle: document.querySelector('header p').textContent,
        steps: []
    };
    
    // 收集步骤信息
    for (let i = 1; i <= totalSteps; i++) {
        templateData.steps.push({
            number: i,
            title: getStepTitle(i),
            description: getStepDescription(i)
        });
    }
    
    // 转换为JSON并下载
    const templateJSON = JSON.stringify(templateData, null, 2);
    const blob = new Blob([templateJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `lego_classroom_template_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 导入模板功能
function importTemplate(file) {
    const reader = new FileReader();
    
    reader.onload = function(event) {
        try {
            const templateData = JSON.parse(event.target.result);
            
            // 应用模板数据
            document.querySelector('header h1').textContent = templateData.title;
            document.querySelector('header p').textContent = templateData.subtitle;
            
            // 更新步骤信息
            if (templateData.steps && templateData.steps.length > 0) {
                totalSteps = templateData.steps.length;
                
                // 更新步骤导航
                const stepsNavUl = document.querySelector('.steps-nav ul');
                stepsNavUl.innerHTML = '';
                
                templateData.steps.forEach((step, index) => {
                    const li = document.createElement('li');
                    li.className = 'step-item' + (index === 0 ? ' active' : '');
                    li.innerHTML = `
                        <span class="step-number">${step.number}</span>
                        <span class="step-name">${step.title}</span>
                    `;
                    li.addEventListener('click', () => {
                        goToStep(step.number);
                    });
                    stepsNavUl.appendChild(li);
                });
                
                // 重置当前步骤
                currentStep = 1;
                updateStepProgress();
                updateNavButtons();
                loadStepContent(currentStep);
            }
            
            alert('模板导入成功！');
        } catch (error) {
            console.error('导入模板失败:', error);
            alert('导入模板失败，请检查文件格式');
        }
    };
    
    reader.readAsText(file);
}

// 不再添加额外的切换按钮，使用HTML中已有的轮盘控制按钮
// 如果需要额外的控制按钮，可以在这里添加

// 添加导入/导出模板功能到轮盘控制按钮中
// 在页面加载完成后，将这些功能添加到轮盘按钮中
window.addEventListener('DOMContentLoaded', () => {
    // 为上传按钮添加导入模板功能和正常图片上传功能
    uploadImageBtn.addEventListener('click', function(e) {
        // 阻止默认行为以避免潜在的冲突
        e.preventDefault();
        
        // 如果按住Shift键，触发导入模板功能
        if (e.shiftKey) {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.onchange = (e) => {
                if (e.target.files && e.target.files[0]) {
                    importTemplate(e.target.files[0]);
                }
            };
            input.click();
        } else {
            // 否则执行正常的图片上传
            imageUploadInput.click();
        }
    });
    
    // 在页面底部添加一个隐藏的导出按钮
    exportTemplateBtn = document.createElement('button');
    exportTemplateBtn.id = 'export-template-btn';
    exportTemplateBtn.textContent = '导出模板';
    exportTemplateBtn.style.display = 'none';
    exportTemplateBtn.addEventListener('click', exportTemplate);
    document.body.appendChild(exportTemplateBtn);
    
    // 为importTemplateBtn设置一个空引用（因为我们使用Shift+上传按钮替代）
    importTemplateBtn = null;
    
    // 初始化编辑按钮状态
    if (saveContentBtn) saveContentBtn.disabled = true;
    if (uploadImageBtn) uploadImageBtn.disabled = true;
});

// 为了更好的用户体验，添加图片预览和拖拽上传功能
const mainImage = document.querySelector('.main-image');

// 拖拽上传处理函数
function setupDragAndDrop() {
    const mainImage = document.querySelector('.main-image');
    
    mainImage.addEventListener('dragover', (e) => {
        e.preventDefault();
        mainImage.style.backgroundColor = '#e8f4fc';
    });
    
    mainImage.addEventListener('dragleave', () => {
        mainImage.style.backgroundColor = '#f8f9fa';
    });
    
    mainImage.addEventListener('drop', (e) => {
        e.preventDefault();
        mainImage.style.backgroundColor = '#f8f9fa';
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                
                reader.onload = function(event) {
                    const imageUrl = event.target.result;
                    const img = document.createElement('img');
                    img.src = imageUrl;
                    img.alt = `步骤${currentStep}图片`;
                    img.style.maxWidth = '100%';
                    img.style.maxHeight = '400px';
                    img.style.borderRadius = '8px';
                    
                    mainImage.innerHTML = '';
                    mainImage.appendChild(img);
                    
                    // 添加拖拽提示
                    const dragHint = document.createElement('div');
                    dragHint.textContent = '或将图片拖拽到此处上传';
                    dragHint.style.fontSize = '0.9em';
                    dragHint.style.color = '#999';
                    dragHint.style.marginTop = '10px';
                    mainImage.appendChild(dragHint);
                    
                    localStorage.setItem(`step-${currentStep}-image`, imageUrl);
                    alert(`步骤${currentStep}图片已通过拖拽上传！`);
                };
                
                reader.readAsDataURL(file);
            } else {
                alert('请上传图片文件！');
            }
        }
    });
}

// 初始化拖拽上传
setupDragAndDrop();