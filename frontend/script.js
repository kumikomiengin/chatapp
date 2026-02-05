
let username = "";
let ws;

document.getElementById("startBtn").addEventListener("click", () => {
	username = document.getElementById("nameInput").value.trim();
	if (!username) return;

	document.getElementById("login").style.display = "none";
	document.getElementById("chat").style.display = "block";

	ws = new WebSocket("ws://localhost:8000");

	ws.onmessage = (event) => {
		const data = JSON.parse(event.data);

		if(data.type === "history") {
			data.messages.forEach(addMessage);
			console.log("addMessage");
		}

		if(data.type === "message") {
			addMessage(data.msg);
		}
		console.log("エラー");

	  };
	}

);

document.getElementById("sendBtn").addEventListener("click", () => {
	const text = document.getElementById("msgInput").value.trim();
	if(!text) return;

	const msg = {
		user: username,
		text,
		time: new Date().toLocaleTimeString()
	};

	ws.send(JSON.stringify(msg));
	document.getElementById("msgInput").value="";

})


function addMessage(msg) {
	const div = document.createElement("div");
	div.className = "msg"
	div.innerHTML = `<strong>${msg.user}</strong> (${msg.time})<br>${msg.text}`;
	document.getElementById("messages").appendChild(div);
}
