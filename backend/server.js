const express = require("express");
const { WebSocketServer } =require("ws");
const fs = require("fs");

const app = express();
const PORT = 8000;

app.use(express.static("..//frontend"));

const server = app.listen(PORT ,() => {
	console.log(`Server running on http://localhost:${PORT}`);
});

const wss = new WebSocketServer({ server });

let messages = [];
try{
	messages = JSON.parse(fs.readFileSync("messages.json", "utf8"));
	messages = messages
		.map(m => m.user ? m : m.msg)
		.filter(Boolean);
	fs.writeFileSync("messages.json", JSON.stringify(messages, null,2));


} catch {
	messages = [];
}

wss.on("connection", (ws) => {
	console.log("Client conncected");

	//接続したユーザーに履歴を送る
	ws.send(JSON.stringify({
		type: "history",
		messages: messages

	}));

	// メッセージ
	ws.on("message", (data) => {
		const msg = JSON.parse(data.toString());
        
		//新しいメッセージを保存
		messages.push(msg);
		fs.writeFileSync("messages.json", JSON.stringify(messages, null, 2));

		//全員に送信
		wss.clients.forEach((client) => {
			if(client.readyState === 1) {
				client.send(JSON.stringify({ type: "message", msg}));
			}
			
		});

	});
});
