document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const chatToggleBtn = document.getElementById('chat-widget-button');
    const chatWidget = document.getElementById('chat-widget-container');
    const closeChatBtn = document.getElementById('close-chat');
    const chatMessages = document.getElementById('chat-messages');
    const chatInputArea = document.getElementById('chat-input-area');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const formTemplate = document.getElementById('onboarding-form-template');

    // State
    let isWidgetOpen = false;
    let studentDetails = null; 
    let sessionId = generateSessionId();
    
    // N8N Webhook Endpoint
    const WEBHOOK_URL = 'https://n8n.edutechconnect.org/webhook/82122c8e-bf16-4538-b546-83d855d45c1f';

    // Start Logic - Inject initial form
    chatMessages.appendChild(formTemplate.content.cloneNode(true));
    const studentForm = document.getElementById('student-details-form');
    
    // Toggle Chat visibility
    chatToggleBtn.addEventListener('click', () => {
        isWidgetOpen = !isWidgetOpen;
        if (isWidgetOpen) {
            chatWidget.classList.remove('hidden');
        } else {
            chatWidget.classList.add('hidden');
        }
    });

    closeChatBtn.addEventListener('click', () => {
        isWidgetOpen = false;
        chatWidget.classList.add('hidden');
    });

    // Handle Form Submission
    studentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        studentDetails = {
            fullName: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            institution: document.getElementById('institution').value,
            enquiry: document.getElementById('enquiry').value
        };

        // Form Validation
        if (!studentDetails.fullName || !studentDetails.email || !studentDetails.phone || !studentDetails.institution || !studentDetails.enquiry) {
            alert('Please fill in all fields to proceed.');
            return;
        }

        // Hide form, show chat input
        studentForm.style.display = 'none';
        chatInputArea.classList.remove('hidden');
        
        // Add completion system message
        const instituteShort = studentDetails.institution.includes('Babcock') ? 'Babcock CODEL' : 'ABU-DLC';
        addSystemMessage(`Thank you, ${studentDetails.fullName.split(' ')[0]}. How can I help you regarding your ${studentDetails.enquiry} query at ${instituteShort} today?`);
        
        scrollToBottom();
    });

    // Handle Sending Messages
    sendBtn.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });

    function handleSendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message to UI
        addUserMessage(text);
        chatInput.value = '';
        
        // Disable input while waiting
        setLoadingState(true);

        // Send to webhook
        sendToWebhook(text);
    }

    async function sendToWebhook(message) {
        try {
            const payload = {
                sessionId: sessionId,
                userDetails: studentDetails,
                message: message
            };

            const response = await fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Network error');
            }

            const data = await response.json();
            
            // Expected response logic depending on n8n return data structure
            let botText = "I'm sorry, I couldn't understand that.";
            
            if (data && typeof data === 'object') {
                botText = data.response || data.message || data.output || data.text || JSON.stringify(data);
            } else if (typeof data === 'string') {
                botText = data;
            } else if (Array.isArray(data) && data.length > 0) {
                const firstItem = data[0];
                botText = firstItem.response || firstItem.message || firstItem.output || JSON.stringify(firstItem);
            }

            setLoadingState(false);
            addBotMessage(botText);
            
        } catch (error) {
            console.error('Webhook Error:', error);
            setLoadingState(false);
            addBotMessage("Sorry, I'm having trouble connecting to the server. Please check your connection and try again.");
        }
    }

    // UI Helpers
    function addUserMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message user-message';
        msgDiv.innerHTML = `<div class="bubble">${escapeHTML(text)}</div>`;
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    }

    function addBotMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot-message';
        
        let formattedHtml = escapeHTML(text).replace(/\n/g, '<br>');
        
        if (typeof marked !== 'undefined' && typeof DOMPurify !== 'undefined') {
            // marked.parse renders markdown to HTML (removes asterisks, turns them to <strong> etc)
            const rawHtml = marked.parse(String(text));
            formattedHtml = DOMPurify.sanitize(rawHtml);
        }
        
        msgDiv.innerHTML = `<div class="bubble">${formattedHtml}</div>`;
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    }

    function addSystemMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot-message';
        msgDiv.innerHTML = `<div class="bubble" style="background: #FFFBEB; border-color: #FDE68A; color: #92400E; font-style: italic;">${escapeHTML(text)}</div>`;
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    }

    let typingIndicatorElement = null;
    function setLoadingState(isLoading) {
        chatInput.disabled = isLoading;
        sendBtn.disabled = isLoading;
        
        if (isLoading) {
            typingIndicatorElement = document.createElement('div');
            typingIndicatorElement.className = 'message bot-message typing-indicator-container';
            typingIndicatorElement.innerHTML = `
                <div class="bubble typing-indicator">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            `;
            chatMessages.appendChild(typingIndicatorElement);
            scrollToBottom();
        } else {
            if (typingIndicatorElement && typingIndicatorElement.parentNode) {
                typingIndicatorElement.parentNode.removeChild(typingIndicatorElement);
            }
        }
    }

    function scrollToBottom() {
        chatMessages.scrollTo({
            top: chatMessages.scrollHeight,
            behavior: 'smooth'
        });
    }

    function generateSessionId() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    function escapeHTML(str) {
        return String(str).replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
