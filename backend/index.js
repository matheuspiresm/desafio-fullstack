const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

function decrypt(encryptedData, key, iv, tag) {
    try {
        const decipher = crypto.createDecipheriv(
            'aes-256-gcm',
            key,
            Buffer.from(iv, 'hex')
        );
        decipher.setAuthTag(Buffer.from(tag, 'hex'));

        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (error) {
        console.error("Decryption error:", error.message);
        throw new Error("Failed to decrypt data.");
    }
}

app.post('/execute', async (req, res) => {
    console.log('Rota Execute');

    try {
        await axios.post(process.env.N8N_CLEAR_WEBHOOK_URL);

        const secretKeyHex = process.env.SECRET_KEY;
        if (!secretKeyHex || secretKeyHex.length !== 64) {
            throw new Error("Invalid or undefined SECRET_KEY in the .env file. It must be a 64-character hexadecimal string.");
        }
        const keyBuffer = Buffer.from(secretKeyHex, 'hex');
        const response = await axios.get(process.env.ENCRYPTED_DATA_URL);

        const encryptedPayload = response.data.data.encrypted;
        const { iv, authTag, encrypted } = encryptedPayload;

        const decryptedJsonString = decrypt(encrypted, keyBuffer, iv, authTag);
        const decryptedData = JSON.parse(decryptedJsonString);

        const dataParaN8N = decryptedData.map(user => ({
            id: user.id,
            nome: user.nome,
            email: user.email,
            phone: String(user.telefone)
        }));

        await axios.post(process.env.N8N_SAVE_WEBHOOK_URL, dataParaN8N);
        res.status(200).json(dataParaN8N);

    } catch (error) {
        console.error("Execution flow error STACK:", error.stack);

        if (error.response) {
            console.error("Axios response data:", error.response.data);
        }

        res.status(500).json({ message: "An error occurred on the server during execution." });
    }
});

app.post('/clear', async (req, res) => {
    try {
        await axios.post(process.env.N8N_CLEAR_WEBHOOK_URL);
        res.status(200).json({ message: "Data successfully cleaned.!" });
    } catch (error) {
        console.error("Error when cleaning data STACK:", error.stack);

        if (error.response) {
            console.error("Axios response data:", error.response.data);
        }

        res.status(500).json({ message: "Failed to clean data." });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
