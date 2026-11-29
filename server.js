
const express = require("express");
const cors = require("cors");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const app = express();
app.use(cors());

let seq = 0;
let linhas = [];

const porta = new SerialPort({
    path: "COM3",
    baudRate: 9600
});

const parser = porta.pipe(
    new ReadlineParser({ delimiter: "\r\n" })
);

parser.on("data", (texto) => {
    seq++;

    linhas.push({
        seq: seq,
        text: texto.trim()
    });

    if (linhas.length > 100) {
        linhas.shift();
    }

    console.log("Arduino:", texto.trim());
});

porta.on("open", () => {
    console.log("Arduino conectado na COM3!");
});

porta.on("error", (erro) => {
    console.log("Erro na porta serial:", erro.message);
});

app.get("/log", (req, res) => {
    const since = Number(req.query.since) || 0;

    res.json({
        lines: linhas.filter(linha => linha.seq > since)
    });
});

app.get("/health", (req, res) => {
    res.json({ ok: true });
});

app.listen(8080, () => {
    console.log("Ponte ativa em http://localhost:8080");
});
