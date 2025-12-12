const firebaseConfig = {
  apiKey: "AIzaSyCKXdM-GuXUtyB3ekkA2cd7o7FcdZTQis0",
  authDomain: "mini-challenge-dogan.firebaseapp.com",
  projectId: "mini-challenge-dogan",
  storageBucket: "mini-challenge-dogan.firebasestorage.app",
  messagingSenderId: "231028036182",
  appId: "1:231028036182:web:4b6ac5cc1d1d6fd0cb61f7",
  measurementId: "G-CDHN52R024"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

const authSection = document.getElementById('authSection');
const userInfo = document.getElementById('userInfo');
const postSection = document.getElementById('postSection');
const userEmail = document.getElementById('userEmail');
const messagesList = document.getElementById('messagesList');

document.getElementById('signupBtn').addEventListener('click', () => {
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log('User created:', userCredential.user);
            alert('Sign up successful!');
        })
        .catch((error) => {
            console.error('Sign up error:', error);
            alert('Error: ' + error.message);
        });
});

document.getElementById('loginBtn').addEventListener('click', () => {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log('Logged in:', userCredential.user);
            alert('Login successful!');
        })
        .catch((error) => {
            console.error('Login error:', error);
            alert('Error: ' + error.message);
        });
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    auth.signOut()
        .then(() => {
            console.log('Logged out');
            alert('Logout successful!');
        })
        .catch((error) => {
            console.error('Logout error:', error);
        });
});

auth.onAuthStateChanged((user) => {
    if (user) {
        authSection.classList.add('hidden');
        userInfo.classList.remove('hidden');
        postSection.classList.remove('hidden');
        userEmail.textContent = user.email;
        console.log('Active user:', user.email);
    } else {
        authSection.classList.remove('hidden');
        userInfo.classList.add('hidden');
        postSection.classList.add('hidden');
        console.log('No user session');
    }
});

document.getElementById('postBtn').addEventListener('click', () => {
    const messageText = document.getElementById('messageInput').value;
    
    if (!messageText.trim()) {
        alert('Please write a message!');
        return;
    }
    
    const user = auth.currentUser;
    
    if (user) {
        db.collection('messages').add({
            text: messageText,
            userId: user.uid,
            userEmail: user.email,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            console.log('Message saved!');
            document.getElementById('messageInput').value = '';
            alert('Message posted!');
        })
        .catch((error) => {
            console.error('Message save error:', error);
            alert('Error: ' + error.message);
        });
    }
});

db.collection('messages')
    .orderBy('timestamp', 'desc')
    .onSnapshot((snapshot) => {
        messagesList.innerHTML = '';
        
        snapshot.forEach((doc) => {
            const message = doc.data();
            
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message';
            
            let timeString = 'Just now';
            if (message.timestamp) {
                const date = message.timestamp.toDate();
                timeString = date.toLocaleString('en-US');
            }
            
            messageDiv.innerHTML = `
                <p><strong>${message.userEmail}</strong></p>
                <p>${message.text}</p>
                <small>${timeString}</small>
            `;
            
            messagesList.appendChild(messageDiv);
        });
    });