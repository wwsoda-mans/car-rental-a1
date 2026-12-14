
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const filePath = path.join(__dirname, '..', 'data', 'history.json');

let writeQueue = Promise.resolve();

async function readHistory() {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        throw error;
    }
}

function saveCalculation(input, result) {
    const operation = writeQueue.then(async () => {
        const history = await readHistory();

        history.push({
            id: crypto.randomUUID(),
            input,
            result,
            createdAt: new Date().toISOString()
        });

        await fs.writeFile(filePath, JSON.stringify(history, null, 2));
    });

    writeQueue = operation.catch(() => {});
    return operation;
}

async function getHistory(limit = 20) {
    await writeQueue;
    const history = await readHistory();
    return history.slice(-limit).reverse();
}

async function clearHistory() {
    const operation = writeQueue.then(async () => {
        await fs.writeFile(filePath, '[]');
    });

    writeQueue = operation.catch(() => {});
    await operation;
}

module.exports = { saveCalculation, getHistory, clearHistory };
