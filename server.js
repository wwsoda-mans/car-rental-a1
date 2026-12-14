const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const calculateRental = require('./lib/calculator');
const validateRental = require('./lib/validate');

const {
    sendHtml,
    sendJson,
    readBody
} = require('./lib/http-utils');

const {
    saveCalculation,
    getHistory,
    clearHistory
} = require('./lib/storage');

const PORT = process.env.PORT || 3000;

function page(title, content) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${title}</title>
        <link rel="stylesheet" href="/style.css">
    </head>
    <body>
        <main class="container">
            ${content}
        </main>
        <footer> Kaiyr Abilmansur | Student ID: se-2524</footer>
    </body>
    </html>`;
}

function formPage(values = {}, errors = {}) {
    return page('Car Rental Calculator', `
        <h1>Car Rental Calculator</h1>
        <p>Calculate your car rental price.</p>

        <form action="/calculate" method="POST">
            <label>Daily rate (KZT)</label>
            <input type="number" name="dailyRate"
                min="1" step="1" required
                value="${values.dailyRate || ''}">
            <p class="error">${errors.dailyRate || ''}</p>

            <label>Start date</label>
            <input type="date" name="startDate" required
                value="${values.startDate || ''}">
            <p class="error">${errors.startDate || ''}</p>

            <label>End date</label>
            <input type="date" name="endDate" required
                value="${values.endDate || ''}">
            <p class="error">${errors.endDate || ''}</p>

            <label>Insurance</label>
            <select name="insurance" required>
                <option value="basic" ${values.insurance === 'basic' ? 'selected' : ''}>Basic</option>
                <option value="full" ${values.insurance === 'full' ? 'selected' : ''}>Full (+25%)</option>
            </select>
            <p class="error">${errors.insurance || ''}</p>

            <label>Driver age</label>
            <input type="number" name="driverAge"
                min="1" step="1" required
                value="${values.driverAge || ''}">
            <p class="error">${errors.driverAge || ''}</p>

            <button type="submit">Calculate price</button>
        </form>

        <p><a href="/api/history">View history</a></p>
        <p><a href="/about">About</a></p>
    `);
}

function resultPage(input, result) {
    return page('Rental Result', `
        <h1>Rental Result</h1>
        <p>Days: ${result.days}</p>
        <p>Weekend days: ${result.weekendDays}</p>
        <p>Daily rate: ${input.dailyRate} KZT</p>
        <p>Subtotal: ${result.subtotal} KZT</p>
        <p>Additional fees: ${result.fees} KZT</p>
        <h2>Total: ${result.total} KZT</h2>
        <h3>Deposit: ${result.deposit} KZT</h3>
        <a href="/">Calculate again</a>
        <br><br>
        <a href="/api/history?limit=10">Last 10 calculations</a>
    `);
}

const server = http.createServer(async (req, res) => {
    const startTime = Date.now();
    const url = new URL(req.url, 'http://localhost');

    res.on('finish', () => {
        console.log(
            new Date().toISOString(),
            req.method,
            req.url,
            res.statusCode,
            Date.now() - startTime + 'ms'
        );
    });

    const routes = {
        'GET /': async () => {
            sendHtml(res, 200, formPage());
        },

        'GET /style.css': async () => {
            const css = await fs.readFile(
                path.join(__dirname, 'public', 'style.css'),
                'utf8'
            );
            res.writeHead(200, {
                'Content-Type': 'text/css; charset=utf-8'
            });
            res.end(css);
        },

        'POST /calculate': async () => {
            const body = await readBody(req);
            const input = Object.fromEntries(body);
            const validation = validateRental(input);

            if (!validation.ok) {
                return sendHtml(
                    res,
                    400,
                    formPage(input, validation.errors)
                );
            }

            const result = calculateRental(validation.values);

            await saveCalculation(validation.values, result);

            sendHtml(res, 200, resultPage(validation.values, result));
        },

        'GET /api/calculate': async () => {
            const input = Object.fromEntries(url.searchParams);
            const validation = validateRental(input);

            if (!validation.ok) {
                return sendJson(res, 400, {
                    error: 'ValidationError',
                    details: validation.errors
                });
            }

            const result = calculateRental(validation.values);
            await saveCalculation(validation.values, result);

            sendJson(res, 200, {
                input: validation.values,
                result,
                calculatedAt: new Date().toISOString()
            });
        },

        'GET /api/history': async () => {
            const rawLimit = url.searchParams.get('limit') || '20';
            const limit = Number(rawLimit);

            if (!/^\d+$/.test(rawLimit) || limit < 1 || limit > 100) {
                return sendJson(res, 400, {
                    error: 'Limit must be between 1 and 100'
                });
            }

            const history = await getHistory(limit);
            sendJson(res, 200, history);
        },

        'DELETE /api/history': async () => {
            await clearHistory();
            res.writeHead(204);
            res.end();
        },

        'GET /about': async () => {
            sendHtml(res, 200, page('About', `
                <h1>About</h1>
                <p>Name: Kaiyr Abilmansur </p>
                <p>Student ID: se-2524</p>
                <p>Variant: 11</p>
                <p>Domain: Car Rental</p>
                <a href="/">Home</a>
            `));
        }
    };

    const key = req.method + ' ' + url.pathname;

    try {
        if (routes[key]) {
            await routes[key]();
        } else {
            const knownPaths = [
                '/', '/style.css', '/calculate',
                '/api/calculate', '/api/history', '/about'
            ];

            if (knownPaths.includes(url.pathname)) {
                res.setHeader('Allow',
                    url.pathname === '/calculate' ? 'POST' :
                    url.pathname === '/api/history' ? 'GET, DELETE' :
                    url.pathname === '/api/calculate' ? 'GET' : 'GET'
                );

                sendHtml(res, 405, page('405', '<h1>405 Method Not Allowed</h1>'));
            } else if (url.pathname.startsWith('/api/')) {
                sendJson(res, 404, { error: 'Not Found' });
            } else {
                sendHtml(res, 404, page('404', '<h1>404 Page Not Found</h1>'));
            }
        }
    } catch (error) {
        console.error(error);

        if (res.headersSent || res.writableEnded) return;

        const status = error.statusCode || 500;

        if (status === 413) {
            sendHtml(res, 413, page('413', '<h1>Request body too large</h1>'));
        } else {
            sendHtml(res, 500, page('500', '<h1>Internal Server Error</h1>'));
        }
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
