// 自定义消息提示工具，用于替换 element-plus 的 ElMessage 和 ElMessageBox

// 消息类型
const MessageType = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
}

// 创建消息元素
function createMessageElement(message, type = MessageType.INFO) {
  const messageEl = document.createElement('div')
  messageEl.className = `custom-message custom-message-${type}`
  messageEl.textContent = message

  // 添加图标
  const iconMap = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  }
  const icon = document.createElement('span')
  icon.className = 'message-icon'
  icon.textContent = iconMap[type] || iconMap.info
  messageEl.appendChild(icon)

  // 添加样式
  const style = document.createElement('style')
  style.textContent = `
    .custom-message {
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 200px;
      animation: slideDown 0.3s ease-out;
    }
    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateX(-50%) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    }
    .custom-message-success {
      background-color: #f0f9ff;
      color: #67c23a;
      border: 1px solid #b3e19d;
    }
    .custom-message-error {
      background-color: #fef0f0;
      color: #f56c6c;
      border: 1px solid #fbc4c4;
    }
    .custom-message-warning {
      background-color: #fdf6ec;
      color: #e6a23c;
      border: 1px solid #f5dab1;
    }
    .custom-message-info {
      background-color: #f4f4f5;
      color: #909399;
      border: 1px solid #d3d4d6;
    }
    .message-icon {
      font-weight: bold;
      font-size: 16px;
    }
  `
  if (!document.getElementById('custom-message-styles')) {
    style.id = 'custom-message-styles'
    document.head.appendChild(style)
  }

  return messageEl
}

// 显示消息
function showMessage(message, type = MessageType.INFO, duration = 3000) {
  const messageEl = createMessageElement(message, type)
  document.body.appendChild(messageEl)

  setTimeout(() => {
    messageEl.style.animation = 'slideUp 0.3s ease-out'
    messageEl.style.opacity = '0'
    setTimeout(() => {
      if (messageEl.parentNode) {
        messageEl.parentNode.removeChild(messageEl)
      }
    }, 300)
  }, duration)

  // 添加淡出动画
  if (!document.getElementById('custom-message-fadeout-styles')) {
    const fadeStyle = document.createElement('style')
    fadeStyle.id = 'custom-message-fadeout-styles'
    fadeStyle.textContent = `
      @keyframes slideUp {
        from {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        to {
          opacity: 0;
          transform: translateX(-50%) translateY(-20px);
        }
      }
    `
    document.head.appendChild(fadeStyle)
  }
}

// 确认对话框
function confirm(message, title = '提示', options = {}) {
  return new Promise((resolve, reject) => {
    const {
      confirmButtonText = '确定',
      cancelButtonText = '取消',
      type = 'warning'
    } = options

    // 创建遮罩层
    const overlay = document.createElement('div')
    overlay.className = 'custom-dialog-overlay'
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s;
    `

    // 创建对话框
    const dialog = document.createElement('div')
    dialog.className = 'custom-dialog'
    dialog.style.cssText = `
      background: white;
      border-radius: 4px;
      padding: 20px;
      min-width: 400px;
      max-width: 90%;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
      animation: scaleIn 0.3s;
    `

    // 标题
    const titleEl = document.createElement('div')
    titleEl.className = 'dialog-title'
    titleEl.textContent = title
    titleEl.style.cssText = `
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e4e7ed;
    `

    // 内容
    const contentEl = document.createElement('div')
    contentEl.className = 'dialog-content'
    contentEl.textContent = message
    contentEl.style.cssText = `
      margin-bottom: 20px;
      color: #606266;
      line-height: 1.5;
    `

    // 按钮组
    const buttonGroup = document.createElement('div')
    buttonGroup.className = 'dialog-buttons'
    buttonGroup.style.cssText = `
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    `

    const cancelBtn = document.createElement('button')
    cancelBtn.textContent = cancelButtonText
    cancelBtn.className = 'dialog-button dialog-button-cancel'
    cancelBtn.style.cssText = `
      padding: 9px 15px;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      background: white;
      color: #606266;
      cursor: pointer;
      transition: all 0.3s;
    `
    cancelBtn.onmouseover = () => {
      cancelBtn.style.borderColor = '#409eff'
      cancelBtn.style.color = '#409eff'
    }
    cancelBtn.onmouseout = () => {
      cancelBtn.style.borderColor = '#dcdfe6'
      cancelBtn.style.color = '#606266'
    }
    cancelBtn.onclick = () => {
      closeDialog()
      reject()
    }

    const confirmBtn = document.createElement('button')
    confirmBtn.textContent = confirmButtonText
    confirmBtn.className = 'dialog-button dialog-button-confirm'
    confirmBtn.style.cssText = `
      padding: 9px 15px;
      border: none;
      border-radius: 4px;
      background: #409eff;
      color: white;
      cursor: pointer;
      transition: all 0.3s;
    `
    confirmBtn.onmouseover = () => {
      confirmBtn.style.background = '#66b1ff'
    }
    confirmBtn.onmouseout = () => {
      confirmBtn.style.background = '#409eff'
    }
    confirmBtn.onclick = () => {
      closeDialog()
      resolve()
    }

    buttonGroup.appendChild(cancelBtn)
    buttonGroup.appendChild(confirmBtn)

    dialog.appendChild(titleEl)
    dialog.appendChild(contentEl)
    dialog.appendChild(buttonGroup)
    overlay.appendChild(dialog)
    document.body.appendChild(overlay)

    function closeDialog() {
      overlay.style.animation = 'fadeOut 0.3s'
      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay)
        }
      }, 300)
    }

    // 点击遮罩层关闭
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        closeDialog()
        reject()
      }
    }

    // 添加动画样式
    if (!document.getElementById('custom-dialog-styles')) {
      const style = document.createElement('style')
      style.id = 'custom-dialog-styles'
      style.textContent = `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `
      document.head.appendChild(style)
    }
  })
}

// Alert 对话框
function alert(message, title = '提示', options = {}) {
  return new Promise((resolve) => {
    const { confirmButtonText = '我知道了' } = options

    const overlay = document.createElement('div')
    overlay.className = 'custom-dialog-overlay'
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s;
    `

    const dialog = document.createElement('div')
    dialog.className = 'custom-dialog'
    dialog.style.cssText = `
      background: white;
      border-radius: 4px;
      padding: 20px;
      min-width: 400px;
      max-width: 90%;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
      animation: scaleIn 0.3s;
    `

    const titleEl = document.createElement('div')
    titleEl.className = 'dialog-title'
    titleEl.textContent = title
    titleEl.style.cssText = `
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e4e7ed;
    `

    const contentEl = document.createElement('div')
    contentEl.className = 'dialog-content'
    contentEl.textContent = message
    contentEl.style.cssText = `
      margin-bottom: 20px;
      color: #606266;
      line-height: 1.5;
    `

    const buttonGroup = document.createElement('div')
    buttonGroup.className = 'dialog-buttons'
    buttonGroup.style.cssText = `
      display: flex;
      justify-content: flex-end;
    `

    const confirmBtn = document.createElement('button')
    confirmBtn.textContent = confirmButtonText
    confirmBtn.className = 'dialog-button dialog-button-confirm'
    confirmBtn.style.cssText = `
      padding: 9px 15px;
      border: none;
      border-radius: 4px;
      background: #409eff;
      color: white;
      cursor: pointer;
      transition: all 0.3s;
    `
    confirmBtn.onmouseover = () => {
      confirmBtn.style.background = '#66b1ff'
    }
    confirmBtn.onmouseout = () => {
      confirmBtn.style.background = '#409eff'
    }
    confirmBtn.onclick = () => {
      closeDialog()
      resolve()
    }

    buttonGroup.appendChild(confirmBtn)
    dialog.appendChild(titleEl)
    dialog.appendChild(contentEl)
    dialog.appendChild(buttonGroup)
    overlay.appendChild(dialog)
    document.body.appendChild(overlay)

    function closeDialog() {
      overlay.style.animation = 'fadeOut 0.3s'
      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay)
        }
      }, 300)
    }

    overlay.onclick = (e) => {
      if (e.target === overlay) {
        closeDialog()
        resolve()
      }
    }

    if (!document.getElementById('custom-dialog-styles')) {
      const style = document.createElement('style')
      style.id = 'custom-dialog-styles'
      style.textContent = `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `
      document.head.appendChild(style)
    }
  })
}

// 导出 ElMessage 兼容接口
export const ElMessage = {
  success: (message) => showMessage(message, MessageType.SUCCESS),
  error: (message) => showMessage(message, MessageType.ERROR),
  warning: (message) => showMessage(message, MessageType.WARNING),
  info: (message) => showMessage(message, MessageType.INFO)
}

// 导出 ElMessageBox 兼容接口
export const ElMessageBox = {
  confirm,
  alert
}

