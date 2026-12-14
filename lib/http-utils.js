
function sendHtml(res, statusCode, html) {
    res.writeHead(statusCode, {
        'Content-Type': 'text/html; charset=utf-8'
    });
    res.end(html);
}

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });
    res.end(JSON.stringify(data));
}

async function readBody(req) {
    let body = '';
    let size = 0;

    for await (const chunk of req) {
        size += chunk.length;

        if (size > 10 * 1024) {
            const error = new Error('Request body too large');
            error.statusCode = 413;
            throw error;
        }

        body += chunk.toString();
    }

    return new URLSearchParams(body);
}

function parseQuery(url) {
    return url.searchParams;
}

module.exports = { sendHtml, sendJson, readBody, parseQuery };
