const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");
const mediaPreview = document.getElementById("media-preview");
const messages = document.getElementById("messages");
const sendBtn = document.getElementById("send-btn");
const msgInput = document.getElementById("msg-input");

// Handle drag and drop
dropZone.addEventListener("click", () => fileInput.click());

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("hover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("hover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("hover");
  const file = e.dataTransfer.files[0];
  handleFile(file);
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  handleFile(file);
});

// Display media
function handleFile(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const type = file.type;
  mediaPreview.innerHTML = "";

  if (type.startsWith("video/")) {
    const video = document.createElement("video");
    video.src = url;
    video.controls = true;
    mediaPreview.appendChild(video);
  } else if (type.startsWith("image/")) {
    const img = document.createElement("img");
    img.src = url;
    mediaPreview.appendChild(img);
  } else if (type.startsWith("audio/")) {
    const audio = document.createElement("audio");
    audio.src = url;
    audio.controls = true;
    mediaPreview.appendChild(audio);
  } else {
    alert("❌ Unsupported file type!");
  }
}

// Chat feature (local only)
sendBtn.addEventListener("click", sendMessage);
msgInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;

  const msg = document.createElement("div");
  msg.className = "message";
  msg.textContent = text;
  messages.appendChild(msg);

  msgInput.value = "";
  messages.scrollTop = messages.scrollHeight;
}
import { ref, uploadBytesResumable, getDownloadURL } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-storage.js";

async function uploadToFirebase(file) {
  const fileRef = ref(storage, `uploads/${Date.now()}_${file.name}`);
  const uploadTask = uploadBytesResumable(fileRef, file);

  uploadTask.on("state_changed", (snapshot) => {
    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
    console.log("Upload Progress: " + progress + "%");
  });

  await uploadTask;
  const downloadURL = await getDownloadURL(fileRef);
  console.log("File URL:", downloadURL);

  return downloadURL;
}
const url = await uploadToFirebase(file);
showMedia(url, file.type);
import { collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const roomId = new URLSearchParams(window.location.search).get("room") || "global";
const chatRef = collection(db, "rooms", roomId, "messages");

// Send message
async function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;
  await addDoc(chatRef, {
    text,
    timestamp: Date.now(),
  });
  msgInput.value = "";
}

// Real-time listener
onSnapshot(query(chatRef, orderBy("timestamp")), (snapshot) => {
  messages.innerHTML = "";
  snapshot.forEach((doc) => {
    const data = doc.data();
    const msg = document.createElement("div");
    msg.className = "message";
    msg.textContent = data.text;
    messages.appendChild(msg);
  });
  messages.scrollTop = messages.scrollHeight;
});
function showMedia(url, type) {
  mediaPreview.innerHTML = "";
  const mediaElement = document.createElement(type.startsWith("video/") ? "video" : type.startsWith("audio/") ? "audio" : "img");
  mediaElement.src = url;
  mediaElement.controls = type.startsWith("video/") || type.startsWith("audio/");
  mediaPreview.appendChild(mediaElement);
}
if (!roomId) {
  const newRoom = Math.random().toString(36).substring(2, 8);
  window.location.href = `?room=${newRoom}`;
}
document.getElementById("room-id").textContent = roomId;
document.getElementById("copy-link").addEventListener("click", () => {
  navigator.clipboard.writeText(window.location.href);
  alert("✅ Link copied! Share this with friends.");
});
function openDrivePicker() {
  gapi.load("picker", { callback: createPicker });
}

function createPicker() {
  const view = new google.picker.View(google.picker.ViewId.DOCS);
  const picker = new google.picker.PickerBuilder()
    .addView(view)
    .setOAuthToken(OAUTH_TOKEN)
    .setDeveloperKey(API_KEY)
    .setCallback(pickerCallback)
    .build();
  picker.setVisible(true);
}

function pickerCallback(data) {
  if (data.action === google.picker.Action.PICKED) {
    const file = data.docs[0];
    const url = file.url;
    showMedia(url, file.mimeType);
  }
}
document.getElementById("google-drive-btn").addEventListener("click", openDrivePicker);
const toggle = document.getElementById("theme-toggle");
toggle.addEventListener("click", () => {
  document.documentElement.classList.toggle("light");
  localStorage.setItem("theme", document.documentElement.classList.contains("light") ? "light" : "dark");
});

// Load saved theme
if (localStorage.getItem("theme") === "light") {
  document.documentElement.classList.add("light");
}
else {
  document.documentElement.classList.remove("light");
}