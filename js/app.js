// --- FIREBASE SETUP ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDGjEKrNw9YywuwcyE-RthuKRRssh1EZOg",
    authDomain: "paperlantern-cb8a0.firebaseapp.com",
    projectId: "paperlantern-cb8a0",
    storageBucket: "paperlantern-cb8a0.firebasestorage.app",
    messagingSenderId: "176866707931",
    appId: "1:176866707931:web:d5eeabc5de70327a1b7ffe",
    measurementId: "G-B855RS6YJM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- DATE HELPER ---
function formatDate(value){
    if(!value) return "";
    const d = typeof value.toDate === "function" ? value.toDate() : new Date(value);
    if(isNaN(d)) return "";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// --- DISPLAY STORIES ON INDEX ---
const storyList = document.getElementById("story-list");

async function displayStories(filter="") {
    if(!storyList) return;
    storyList.innerHTML = "";

    const storiesRef = collection(db, "stories");
    let q;

    if(filter){
        q = query(storiesRef, where("title_lowercase", ">=", filter.toLowerCase()), where("title_lowercase", "<=", filter.toLowerCase() + '\uf8ff'));
    } else {
        q = storiesRef;
    }

    const querySnapshot = await getDocs(q);
    querySnapshot.forEach(doc => {
        const story = doc.data();
        const div = document.createElement("div");
        div.classList.add("story");
        div.innerHTML = `
            <h3>${story.title}</h3>
            <p>${story.description}</p>
            <a href="story.html?title=${encodeURIComponent(story.title)}">Read</a>
        `;
        storyList.appendChild(div);
    });
}

// INITIAL LOAD
displayStories();

// --- SEARCH FUNCTIONALITY ---
const searchInput = document.getElementById("search");
if(searchInput){
    searchInput.addEventListener("input", function(){
        displayStories(this.value); // searches by title only
    });
}

// --- WRITE.HTML FUNCTIONALITY ---
const storyForm = document.getElementById("story-form");
if(storyForm){
    storyForm.addEventListener("submit", async function(e){
        e.preventDefault();
        const title = document.getElementById("title").value.trim();
        const description = document.getElementById("description").value.trim();
        const content = document.getElementById("chapter").value.trim();

        if(title && content){
            try{
                await addDoc(collection(db, "stories"), {
                    title,
                    title_lowercase: title.toLowerCase(), // for search
                    description,
                    content,
                    createdAt: serverTimestamp() // the server writes the date, so a wrong phone clock can't change it
                });
                alert("Story published!");
                storyForm.reset();
                window.location.href = "index.html";
            } catch(err){
                console.error("Error adding story:", err);
                alert("Failed to publish story. Check console.");
            }
        } else {
            alert("Please fill in the Title and Story content.");
        }
    });
}

// --- STORY.HTML FUNCTIONALITY ---
if(document.getElementById("story-title")){
    const params = new URLSearchParams(window.location.search);
    const titleParam = params.get("title");

    async function loadStory(){
        if(!titleParam) return;
        const storiesRef = collection(db, "stories");
        const q = query(storiesRef, where("title", "==", titleParam));
        const querySnapshot = await getDocs(q);

        if(!querySnapshot.empty){
            const story = querySnapshot.docs[0].data();
            document.getElementById("story-title").textContent = story.title;
            document.getElementById("story-description").textContent = story.content;

            const when = formatDate(story.createdAt);
            if(when){
                const dateEl = document.createElement("p");
                dateEl.id = "story-date";
                dateEl.textContent = "Written on " + when;
                dateEl.style.cssText = "font-style:italic;font-size:0.85em;color:#8a7757;margin-top:24px;";
                document.getElementById("story-description").insertAdjacentElement("afterend", dateEl);
            }
        } else {
            document.getElementById("story-title").textContent = "Story Not Found";
            document.getElementById("story-description").textContent = "";
        }
    }

    loadStory();
}
